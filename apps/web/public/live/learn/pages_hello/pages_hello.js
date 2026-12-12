const __rt=(()=>{
let CURRENT=null;
let OWNER=null;
const PENDING=new Set();
const PENDING_COMPUTED=new Set();
let flushing=false;
function signal(initial){
let value=initial;
const subscribers=new Set();
return{
get(){
if(CURRENT){
subscribers.add(CURRENT);
CURRENT.sources.add(subscribers);
}
return value;
},
set(next){
if(Object.is(value,next))return;
value=next;
for(const sub of subscribers)schedule(sub);
},
};
}
function effect(fn){
const node={fn,sources:new Set(),disposed:false};
if(OWNER)OWNER.push(()=>dispose(node));
run(node);
return()=>dispose(node);
}
function untrack(fn){
const previous=CURRENT;
CURRENT=null;
try{
return fn();
}finally{
CURRENT=previous;
}
}
let APP_BASE=null;
function appBase(){
if(APP_BASE===null){
const meta=document.querySelector('meta[name="spidder-base"]');
APP_BASE=(meta?.content??"").replace(/\/+$/,"");
}
return APP_BASE;
}
function appUrl(value){
if(typeof value==="string"&&value.startsWith("/")&&!value.startsWith("//")){
return appBase()+value;
}
return value;
}
let PATH=null;
let QUERY=null;
function urlSignals(){
if(!PATH){
PATH=signal(appPath());
QUERY=signal(readQuery());
startHistory();
addEventListener("popstate",(event)=>{
leaveEntry();
ENTRY=event.state?.spidder??newEntry();
readLocation();
restoreScroll(location.hash);
});
document.addEventListener("click",followLink);
}
return PATH;
}
function appPath(){
const folder=appBase();
const pathname=location.pathname;
if(!folder)return pathname;
if(pathname===folder)return"/";
return pathname.startsWith(folder+"/")?pathname.slice(folder.length):null;
}
function readQuery(){
const values={};
for(const[key,value]of new URLSearchParams(location.search)){
if(!(key in values))values[key]=value;
}
return values;
}
function readLocation(){
PATH.set(appPath());
const next=readQuery();
if(!eq(QUERY.get(),next))QUERY.set(next);
}
let ENTRY=null;
let SCROLLS=new Map();
let ENTRIES_MADE=0;
function newEntry(){
return`${Date.now().toString(36)}.${ENTRIES_MADE++}`;
}
function startHistory(){
if("scrollRestoration"in history)history.scrollRestoration="manual";
try{
SCROLLS=new Map(JSON.parse(sessionStorage.getItem("spidder-scroll")??"[]"));
}catch{
SCROLLS=new Map();
}
ENTRY=history.state?.spidder;
if(!ENTRY){
ENTRY=newEntry();
history.replaceState({...history.state,spidder:ENTRY},"");
}
addEventListener("pagehide",()=>{
leaveEntry();
try{
sessionStorage.setItem("spidder-scroll",JSON.stringify([...SCROLLS].slice(-50)));
}catch{
}
});
}
function leaveEntry(){
SCROLLS.set(ENTRY,[scrollX,scrollY]);
}
function restoreScroll(hash,saved=true){
queueMicrotask(()=>{
let target=null;
try{
target=hash&&document.getElementById(decodeURIComponent(hash.slice(1)));
}catch{
target=null;
}
const position=saved&&SCROLLS.get(ENTRY);
if(position)scrollTo(position[0],position[1]);
else if(target)target.scrollIntoView();
else scrollTo(0,0);
});
}
function followLink(event){
if(event.defaultPrevented||event.button!==0)return;
if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
const link=event.target.closest?.("a[href]");
if(!link||!(link instanceof HTMLAnchorElement))return;
if((link.target&&link.target!=="_self")||link.hasAttribute("download"))return;
if(link.relList.contains("external"))return;
const to=new URL(link.href);
if(to.origin!==location.origin)return;
if(to.pathname===location.pathname&&to.search===location.search&&to.hash)return;
const folder=appBase();
if(folder&&to.pathname!==folder&&!to.pathname.startsWith(folder+"/"))return;
event.preventDefault();
goTo(to,false);
}
function goTo(target,replace){
urlSignals();
const next=target.pathname+target.search+target.hash;
if(next===location.pathname+location.search+location.hash){
restoreScroll(target.hash,false);
return;
}
if(replace){
history.replaceState({...history.state,spidder:ENTRY},"",next);
readLocation();
return;
}
leaveEntry();
ENTRY=newEntry();
history.pushState({spidder:ENTRY},"",next);
readLocation();
restoreScroll(target.hash,false);
}
function router(routes,notFound){
const table=routes.map(([pattern,build])=>[
pattern.split("/").filter(Boolean).map((part)=>(part.startsWith("<")?{param:part.slice(1,-1)}:part)),
build,
]);
const anchor=document.createComment("");
const fragment=document.createDocumentFragment();
fragment.appendChild(anchor);
let shown;
let params={};
let nodes=[];
let disposePage=null;
const clear=()=>{
if(disposePage)disposePage();
for(const node of nodes)node.remove();
nodes=[];
disposePage=null;
};
if(OWNER){
OWNER.push(()=>{
clear();
anchor.remove();
});
}
effect(()=>{
const current=urlSignals().get();
const[index,values]=current===null?[-1,{}]:matchRoute(table,current);
if(index===shown){
for(const name in values)params[name].set(values[name]);
return;
}
shown=index;
untrack(()=>{
clear();
const build=index===-1?notFound:table[index][1];
if(!build)return;
params={};
for(const name in values)params[name]=signal(values[name]);
const[node,dispose]=scope(()=>build((name)=>params[name].get()));
nodes=node.nodeType===11?[...node.childNodes]:[node];
disposePage=dispose;
anchor.parentNode.insertBefore(node,anchor);
});
});
return fragment;
}
function matchRoute(table,path){
let parts;
try{
parts=path.split("/").filter(Boolean).map(decodeURIComponent);
}catch{
return[-1,{}];
}
let best=-1;
let bestRank="";
let bestValues={};
table.forEach(([segments],index)=>{
if(segments.length!==parts.length)return;
const values={};
let rank="";
for(let i=0;i<segments.length;i++){
const segment=segments[i];
if(typeof segment==="string"){
if(segment!==parts[i])return;
rank+="1";
}else{
values[segment.param]=parts[i];
rank+="0";
}
}
if(best===-1||rank>bestRank){
best=index;
bestRank=rank;
bestValues=values;
}
});
return[best,bestValues];
}
function mount(component,target,props={}){
const[node,dispose]=scope(()=>untrack(()=>component(props)));
const nodes=node.nodeType===11?[...node.childNodes]:[node];
target.appendChild(node);
return()=>{
dispose();
for(const child of nodes)child.remove();
};
}
function every(seconds,fn){
let id=null;
const alive=lifetime(()=>clearInterval(id));
queueMicrotask(()=>{
if(alive())id=setInterval(()=>untrack(fn),untrack(seconds)*1000);
});
}
function lifetime(stop){
let alive=true;
if(OWNER){
OWNER.push(()=>{
alive=false;
if(stop)stop();
});
}
return()=>alive;
}
function value(event){
if(event.type==="keydown"||event.type==="keyup")return event.key;
const el=event.target;
if(el.type==="checkbox"||el.type==="radio")return el.checked;
if(el.type==="number"||el.type==="range")return el.value===""?null:Number(el.value);
return el.value;
}
const isDict=(value)=>
value!==null&&typeof value==="object"&&!Array.isArray(value);
const typeName=(value)=>
value===null||value===undefined
?"NoneType"
:Array.isArray(value)
?"list"
:isDict(value)
?"dict"
:{string:"str",number:"int",boolean:"bool"}[typeof value]??typeof value;
function eq(a,b){
if(a===b)return true;
if(Array.isArray(a)){
return Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>eq(x,b[i]));
}
if(isDict(a)){
if(!isDict(b))return false;
const keys=Object.keys(a);
return keys.length===Object.keys(b).length&&
keys.every((key)=>Object.hasOwn(b,key)&&eq(a[key],b[key]));
}
return false;
}
function contains(container,item){
if(typeof container==="string")return container.includes(item);
if(Array.isArray(container))return container.some((x)=>eq(x,item));
if(isDict(container))return Object.hasOwn(container,item);
throw new TypeError(`argument of type '${typeName(container)}' is not iterable`);
}
function list(value){
return[...toList(value)];
}
function toList(value){
if(Array.isArray(value))return value;
if(typeof value==="string")return[...value];
if(isDict(value))return Object.keys(value);
throw new TypeError(`'${typeName(value)}' object is not iterable`);
}
function str(value){
if(value===true)return"True";
if(value===false)return"False";
if(value===null||value===undefined)return"None";
if(Array.isArray(value)||isDict(value))return repr(value);
return String(value);
}
function repr(value){
if(typeof value==="string"){
const quote=value.includes("'")&&!value.includes('"')?'"':"'";
let body=value
.replace(/\\/g,"\\\\")
.replace(/\n/g,"\\n")
.replace(/\r/g,"\\r")
.replace(/\t/g,"\\t");
if(quote==="'")body=body.replace(/'/g,"\\'");
return quote+body+quote;
}
if(Array.isArray(value))return"["+value.map(repr).join(", ")+"]";
if(isDict(value)){
return"{"+Object.entries(value).map(([k,v])=>`${repr(k)}: ${repr(v)}`).join(", ")+"}";
}
return str(value);
}
function pyError(name,message){
const error=new Error(message);
error.name=name;
return error;
}
const isNum=(value)=>typeof value==="number"||typeof value==="boolean";
const isInt=(value)=>typeof value==="boolean"||Number.isInteger(value);
const typeOf=(value)=>
typeof value==="number"&&!Number.isInteger(value)?"float":typeName(value);
function integer(value){
if(!isInt(value)){
throw pyError("TypeError",`'${typeOf(value)}' object cannot be interpreted as an integer`);
}
return Number(value);
}
function fixed(value,digits){
if(!Number.isFinite(value))return String(value);
if(Math.abs(value)>=1e21){
return BigInt(value).toString()+(digits>0?"."+"0".repeat(digits):"");
}
const exact=value.toFixed(Math.min(100,digits+30));
const point=exact.indexOf(".");
const rest=exact.slice(point+1+digits);
if(/^50*$/.test(rest)){
const kept=exact.slice(0,point+1+digits).replace(/\.$/,"");
const last=kept[kept.length-1];
if(Number(last)%2===0)return kept;
}
return value.toFixed(digits);
}
function group(digits){
return digits.replace(/\B(?=(\d{3})+(?!\d))/g,",");
}
function exponent(value,digits){
const[mantissa,power]=value.toExponential(digits).split("e");
const sign=power[0]==="-"?"-":"+";
return`${mantissa}e${sign}${power.replace(/^[+-]/, "").padStart(2, "0")}`;
}
function general(value,precision){
if(!Number.isFinite(value))return String(value);
const p=precision===0?1:precision;
const power=value===0?0:Number(value.toExponential(p-1).split("e")[1]);
const text=power>=-4&&power<p?fixed(value,p-1-power):exponent(value,p-1);
return text.replace(/(\.\d*?)0+(?=$|e)/,"$1").replace(/\.(?=$|e)/,"");
}
const SPEC=/^(?:(.)?([<>^=]))?([+\- ])?(0)?(\d+)?(,)?(?:\.(\d+))?([dfes%])?$/;
function pyFormat(value,spec,useRepr){
if(useRepr)value=repr(value);
if(spec==="")return str(value);
const match=SPEC.exec(spec);
if(!match)throw pyError("ValueError",`Invalid format specifier '${spec}'`);
let[,fill,align,sign,zero,width,comma,precision,type]=match;
if(zero&&!align)[fill,align]=["0","="];
fill??=" ";
width=width===undefined?0:Number(width);
precision=precision===undefined?undefined:Number(precision);
let body;
let prefix="";
if(typeof value==="string"){
if(type&&type!=="s"){
throw pyError("ValueError",`Unknown format code '${type}' for object of type 'str'`);
}
if(sign)throw pyError("ValueError","Sign not allowed in string format specifier");
if(comma)throw pyError("ValueError","Cannot specify ',' with 's'.");
if(align==="="){
throw pyError("ValueError","'=' alignment not allowed in string format specifier");
}
body=precision===undefined?value:[...value].slice(0,precision).join("");
align??="<";
}else if(isNum(value)){
const number=Number(value);
if(type==="s"){
throw pyError("ValueError",`Unknown format code 's' for object of type '${typeOf(value)}'`);
}
if(type==="d"){
if(!isInt(value)){
throw pyError("ValueError",`Unknown format code 'd' for object of type '${typeOf(value)}'`);
}
if(precision!==undefined){
throw pyError("ValueError","Precision not allowed in integer format specifier");
}
}
const negative=number<0||Object.is(number,-0);
const magnitude=Math.abs(number);
let digits;
if(type==="f")digits=fixed(magnitude,precision??6);
else if(type==="%")digits=fixed(magnitude*100,precision??6)+"%";
else if(type==="e")digits=exponent(magnitude,precision??6);
else if(type==="d"||(precision===undefined&&isInt(value))){
digits=String(magnitude);
}else if(precision!==undefined)digits=general(magnitude,precision);
else digits=str(magnitude);
if(!Number.isFinite(magnitude))digits=Number.isNaN(magnitude)?"nan":"inf";
if(comma){
const[whole,...rest]=digits.split(/(?=[.e%])/);
digits=group(whole)+rest.join("");
}
prefix=negative&&!Number.isNaN(number)?"-":sign==="+"?"+":sign===" "?" ":"";
body=digits;
align??=">";
}else{
throw pyError("TypeError",`unsupported format string passed to ${typeOf(value)}.__format__`);
}
const padding=Math.max(0,width-prefix.length-[...body].length);
if(align==="=")return prefix+fill.repeat(padding)+body;
const text=prefix+body;
if(align==="<")return text+fill.repeat(padding);
if(align===">")return fill.repeat(padding)+text;
const left=Math.floor(padding/2);
return fill.repeat(left)+text+fill.repeat(padding-left);
}
function scope(fn){
const cleanups=[];
const previous=OWNER;
OWNER=cleanups;
try{
return[fn(),()=>{
for(const cleanup of cleanups.splice(0))cleanup();
}];
}finally{
OWNER=previous;
}
}
function run(node){
if(node.disposed)return;
unsubscribe(node);
const previous=CURRENT;
CURRENT=node;
try{
node.fn();
}catch(error){
(globalThis.reportError??console.error)(error);
}finally{
CURRENT=previous;
}
}
function unsubscribe(node){
for(const subscribers of node.sources)subscribers.delete(node);
node.sources.clear();
}
function dispose(node){
node.disposed=true;
unsubscribe(node);
PENDING.delete(node);
PENDING_COMPUTED.delete(node);
}
function schedule(node){
(node.derived?PENDING_COMPUTED:PENDING).add(node);
if(flushing)return;
flushing=true;
queueMicrotask(flush);
}
function flush(){
while(PENDING_COMPUTED.size||PENDING.size){
const queue=PENDING_COMPUTED.size?PENDING_COMPUTED:PENDING;
const node=queue.values().next().value;
queue.delete(node);
run(node);
}
flushing=false;
}
return{effect,str,pyFormat,appUrl,router,mount,signal};
})();
const __m_pages_hello=(()=>{
function Home(){
const __el1=document.createElement("div");
const __el2=document.createElement("h1");
__el2.className="text-2xl font-semibold";
const __txt3=document.createTextNode("Pick a name");
__el2.appendChild(__txt3);
__el1.appendChild(__el2);
const __el4=document.createElement("p");
__el4.className="mt-2 text-zinc-400";
const __txt5=document.createTextNode("Or type one in the address: /hello/your-name");
__el4.appendChild(__txt5);
__el1.appendChild(__el4);
return __el1;
}
function Hello(__props={}){
const name=__props.name;
const __el1=document.createElement("div");
const __el2=document.createElement("h1");
__el2.className="text-2xl font-semibold";
const __txt3=document.createTextNode("");
__rt.effect(()=>{__txt3.data=("Hello, "+__rt.str(name())+"!");});
__el2.appendChild(__txt3);
__el1.appendChild(__el2);
const __el4=document.createElement("p");
__el4.className="mt-2 text-zinc-400";
const __txt5=document.createTextNode("");
__rt.effect(()=>{__txt5.data=("This page was given name="+__rt.pyFormat(name(),"",true)+" by the address.");});
__el4.appendChild(__txt5);
__el1.appendChild(__el4);
return __el1;
}
function NotFound(){
const __el1=document.createElement("div");
const __el2=document.createElement("h1");
__el2.className="text-2xl font-semibold";
const __txt3=document.createTextNode("Nothing here");
__el2.appendChild(__txt3);
__el1.appendChild(__el2);
const __el4=document.createElement("p");
__el4.className="mt-2 text-zinc-400";
const __txt5=document.createTextNode("No page has this address.");
__el4.appendChild(__txt5);
__el1.appendChild(__el4);
return __el1;
}
function App(){
const __el1=document.createElement("div");
__el1.className="min-h-screen bg-zinc-950 p-5 text-zinc-100";
const __el2=document.createElement("nav");
__el2.className="mb-6 flex gap-4 border-b border-white/10 pb-3 text-sm";
const __el3=document.createElement("a");
__el3.className="text-red-400 underline";
__el3.setAttribute("href",__rt.appUrl("/"));
const __txt4=document.createTextNode("Home");
__el3.appendChild(__txt4);
__el2.appendChild(__el3);
const __el5=document.createElement("a");
__el5.className="text-red-400 underline";
__el5.setAttribute("href",__rt.appUrl("/hello/Ada"));
const __txt6=document.createTextNode("Ada");
__el5.appendChild(__txt6);
__el2.appendChild(__el5);
const __el7=document.createElement("a");
__el7.className="text-red-400 underline";
__el7.setAttribute("href",__rt.appUrl("/hello/Grace"));
const __txt8=document.createTextNode("Grace");
__el7.appendChild(__txt8);
__el2.appendChild(__el7);
const __el9=document.createElement("a");
__el9.className="text-red-400 underline";
__el9.setAttribute("href",__rt.appUrl("/hello/Alan"));
const __txt10=document.createTextNode("Alan");
__el9.appendChild(__txt10);
__el2.appendChild(__el9);
__el1.appendChild(__el2);
const __router11=__rt.router([
["/",(__p)=>Home()],
["/hello/\u003cname>",(__p)=>Hello({name:()=>__p("name")})],
],(__p)=>NotFound());
__el1.appendChild(__router11);
return __el1;
}
return{Home,Hello,NotFound,App};
})();
export const Home=__m_pages_hello.Home;
export const Hello=__m_pages_hello.Hello;
export const NotFound=__m_pages_hello.NotFound;
export const App=__m_pages_hello.App;
export const mount=__rt.mount;
export const signal=__rt.signal;
export const effect=__rt.effect;
