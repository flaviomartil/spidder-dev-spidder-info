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
function when(test,buildThen,buildElse){
const anchor=document.createComment("");
const fragment=document.createDocumentFragment();
fragment.appendChild(anchor);
let shown;
let nodes=[];
let disposeBranch=null;
const clear=()=>{
if(disposeBranch)disposeBranch();
for(const node of nodes)node.remove();
nodes=[];
disposeBranch=null;
};
if(OWNER){
OWNER.push(()=>{
clear();
anchor.remove();
});
}
effect(()=>{
const next=Boolean(test());
if(next===shown)return;
shown=next;
untrack(()=>{
clear();
const build=next?buildThen:buildElse;
if(!build)return;
const[node,dispose]=scope(build);
nodes=node.nodeType===11?[...node.childNodes]:[node];
disposeBranch=dispose;
anchor.parentNode.insertBefore(node,anchor);
});
});
return fragment;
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
function attr(el,name,value){
if(name==="checked"){
const next=truthy(value);
if(el.checked!==next)el.checked=next;
return;
}
if(name==="value"){
const next=value===null||value===undefined?"":str(value);
if(el.value!==next)el.value=next;
return;
}
if(value===null||value===undefined||value===false){
if(el.hasAttribute(name))el.removeAttribute(name);
return;
}
const next=value===true?"":str(value);
if(el.getAttribute(name)!==next)el.setAttribute(name,next);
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
function truthy(value){
if(Array.isArray(value)||typeof value==="string")return value.length>0;
if(isDict(value))return Object.keys(value).length>0;
return Boolean(value);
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
const typeOf=(value)=>
typeof value==="number"&&!Number.isInteger(value)?"float":typeName(value);
function receiver(value,kind,method){
const ok=kind==="str"?typeof value==="string":isDict(value);
if(!ok){
throw pyError("AttributeError",`'${typeOf(value)}' object has no attribute '${method}'`);
}
return value;
}
function pyGet(dict,key,fallback=null){
receiver(dict,"dict","get");
return Object.hasOwn(dict,key)?dict[key]:fallback;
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
return{effect,attr,str,pyGet,when,signal,mount};
})();
const __m_spidder_ui=(()=>{
const ICONS=({"check":"M5 12.5l4.5 4.5L19 7.5","x":"M6 6l12 12M18 6L6 18","plus":"M12 5v14M5 12h14","minus":"M5 12h14","chevron-down":"M6 9l6 6 6-6","chevron-up":"M6 15l6-6 6 6","chevron-right":"M9 6l6 6-6 6","chevron-left":"M15 6l-6 6 6 6","chevrons-up-down":"M8 9l4-4 4 4M8 15l4 4 4-4","arrow-right":"M5 12h14M13 6l6 6-6 6","info":"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 7.5v.01","success":"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 12.5l2.5 2.5 4.5-5","warning":"M10.3 4.2L2.6 17.5a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0zM12 9.5v4M12 17v.01","error":"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5l5 5M14.5 9.5l-5 5","search":"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4","mail":"M4 6h16v12H4zM4 7l8 6 8-6","user":"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0","settings":"M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8","edit":"M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4","copy":"M9 9h11v11H9zM5 15H4V4h11v1","trash":"M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3","download":"M12 4v11M7 10l5 5 5-5M5 20h14","more":"M5 12h.01M12 12h.01M19 12h.01","calendar":"M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"});
const ACCENT_RING="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500";
function Icon(__props={}){
const name=__props.name;
const size=__props.size??(()=>"md");
const __el1=document.createElementNS("http://www.w3.org/2000/svg","svg");
__rt.effect(()=>__rt.attr(__el1,"class",("shrink-0 "+__rt.str(((size()==="sm")?"size-3.5":((size()==="lg")?"size-5":"size-4"))))));
__el1.setAttribute("viewBox","0 0 24 24");
__el1.setAttribute("fill","none");
__el1.setAttribute("stroke","currentColor");
__el1.setAttribute("stroke-width","2");
__el1.setAttribute("stroke-linecap","round");
__el1.setAttribute("stroke-linejoin","round");
__el1.setAttribute("aria-hidden","true");
const __el2=document.createElementNS("http://www.w3.org/2000/svg","path");
__rt.effect(()=>__rt.attr(__el2,"d",__rt.pyGet(ICONS,name(),"")));
__el1.appendChild(__el2);
return __el1;
}
function Spinner(__props={}){
const label=__props.label??(()=>"Loading");
const size=__props.size??(()=>"md");
const __el1=document.createElement("div");
__el1.className="inline-flex items-center gap-2.5 text-sm text-zinc-500";
__el1.setAttribute("role","status");
__rt.effect(()=>__rt.attr(__el1,"aria-label",(label()?label():"Loading")));
const __el2=document.createElementNS("http://www.w3.org/2000/svg","svg");
__rt.effect(()=>__rt.attr(__el2,"class",("animate-spin text-indigo-600 "+__rt.str(((size()==="sm")?"size-3.5":((size()==="lg")?"size-6":"size-4"))))));
__el2.setAttribute("viewBox","0 0 24 24");
__el2.setAttribute("fill","none");
__el2.setAttribute("aria-hidden","true");
const __el3=document.createElementNS("http://www.w3.org/2000/svg","circle");
__el3.setAttribute("class","opacity-20");
__el3.setAttribute("cx","12");
__el3.setAttribute("cy","12");
__el3.setAttribute("r","9");
__el3.setAttribute("stroke","currentColor");
__el3.setAttribute("stroke-width","3");
__el2.appendChild(__el3);
const __el4=document.createElementNS("http://www.w3.org/2000/svg","path");
__el4.setAttribute("d","M21 12a9 9 0 0 0-9-9");
__el4.setAttribute("stroke","currentColor");
__el4.setAttribute("stroke-width","3");
__el4.setAttribute("stroke-linecap","round");
__el2.appendChild(__el4);
__el1.appendChild(__el2);
const __show5=__rt.when(()=>label(),()=>{
const __el6=document.createElement("span");
const __txt7=document.createTextNode("");
__rt.effect(()=>{__txt7.data=__rt.str(label());});
__el6.appendChild(__txt7);
return __el6;
},null);
__el1.appendChild(__show5);
return __el1;
}
function Button(__props={}){
const label=__props.label;
const on_click=__props.on_click??null;
const variant=__props.variant??(()=>"primary");
const size=__props.size??(()=>"md");
const disabled=__props.disabled??(()=>false);
const type=__props.type??(()=>"button");
const icon=__props.icon??(()=>"");
const loading=__props.loading??(()=>false);
const end_icon=__props.end_icon??(()=>"");
const __el1=document.createElement("button");
__rt.effect(()=>__rt.attr(__el1,"class",("relative inline-flex w-fit shrink-0 items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition duration-150 ease-out select-none active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 "+__rt.str(ACCENT_RING)+" "+__rt.str(((size()==="sm")?"h-8 px-3 text-xs ":((size()==="lg")?"h-11 px-5 text-base ":"h-9 px-4 text-sm ")))+__rt.str(((variant()==="secondary")?"bg-white text-zinc-900 shadow-xs ring-1 ring-zinc-950/10 hover:bg-zinc-50 hover:ring-zinc-950/15":((variant()==="soft")?"bg-indigo-50 text-indigo-700 hover:bg-indigo-100":((variant()==="ghost")?"text-zinc-700 hover:bg-zinc-950/5 hover:text-zinc-950":((variant()==="danger")?"bg-linear-to-b from-red-500 to-red-600 text-white shadow-sm shadow-red-950/20 inset-ring inset-ring-white/15 hover:from-red-500 hover:to-red-500":"bg-linear-to-b from-indigo-500 to-indigo-600 text-white shadow-sm shadow-indigo-950/25 inset-ring inset-ring-white/15 hover:from-indigo-500 hover:to-indigo-500"))))))));
__rt.effect(()=>__rt.attr(__el1,"type",type()));
__rt.effect(()=>__rt.attr(__el1,"disabled",(disabled()||loading())));
__rt.effect(()=>__rt.attr(__el1,"aria-busy",(loading()?"true":null)));
__el1.addEventListener("click",()=>{if(on_click)on_click();});
const __show2=__rt.when(()=>loading(),()=>{
const __c3=Spinner({label:()=>"",size:()=>"sm"});
return __c3;
},()=>{
const __show4=__rt.when(()=>icon(),()=>{
const __c5=Icon({name:()=>icon(),size:()=>((size()==="sm")?"sm":"md")});
return __c5;
},null);
return __show4;
});
__el1.appendChild(__show2);
const __el6=document.createElement("span");
const __txt7=document.createTextNode("");
__rt.effect(()=>{__txt7.data=__rt.str(label());});
__el6.appendChild(__txt7);
__el1.appendChild(__el6);
const __show8=__rt.when(()=>end_icon(),()=>{
const __el9=document.createElement("span");
__el9.className="-mr-1 opacity-60";
const __c10=Icon({name:()=>end_icon(),size:()=>"sm"});
__el9.appendChild(__c10);
return __el9;
},null);
__el1.appendChild(__show8);
return __el1;
}
return{ICONS,ACCENT_RING,Icon,Spinner,Button};
})();
const __m_one_button=(()=>{
const Button=__m_spidder_ui.Button;
function Clicks(){
const count=__rt.signal(0);
const set_count=(v)=>count.set(v);
const __el1=document.createElement("div");
__el1.className="flex flex-col items-center gap-3";
const __el2=document.createElement("p");
const __txt3=document.createTextNode("");
__rt.effect(()=>{__txt3.data=("Clicks: "+__rt.str(count.get()));});
__el2.appendChild(__txt3);
__el1.appendChild(__el2);
const __c4=Button({label:()=>"Click me",on_click:()=>set_count((count.get()+1))});
__el1.appendChild(__c4);
return __el1;
}
return{Clicks};
})();
export const Clicks=__m_one_button.Clicks;
export const mount=__rt.mount;
export const signal=__rt.signal;
export const effect=__rt.effect;
