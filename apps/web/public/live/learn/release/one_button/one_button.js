const __rt=(()=>{
let CURRENT=null;
let OWNER=null;
const PENDING=new Set();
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
function truthy(value){
if(Array.isArray(value)||typeof value==="string")return value.length>0;
if(isDict(value))return Object.keys(value).length>0;
return Boolean(value);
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
}
function schedule(node){
PENDING.add(node);
if(flushing)return;
flushing=true;
queueMicrotask(()=>{
const queue=[...PENDING];
PENDING.clear();
flushing=false;
for(const node of queue)run(node);
});
}
return{effect,attr,str,signal,mount};
})();
const __m_spidder_ui=(()=>{
function Button(__props={}){
const label=__props.label;
const on_click=__props.on_click??null;
const variant=__props.variant??(()=>"primary");
const size=__props.size??(()=>"md");
const disabled=__props.disabled??(()=>false);
const type=__props.type??(()=>"button");
const __el1=document.createElement("button");
__rt.effect(()=>__rt.attr(__el1,"class",("inline-flex w-fit items-center justify-center gap-2 rounded-lg font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 "+__rt.str(((size()==="sm")?"px-2.5 py-1 text-sm ":((size()==="lg")?"px-5 py-2.5 text-base ":"px-4 py-2 text-sm ")))+__rt.str(((variant()==="secondary")?"border border-slate-300 bg-white text-slate-900 hover:bg-slate-50":((variant()==="danger")?"bg-red-600 text-white hover:bg-red-700":((variant()==="ghost")?"text-slate-700 hover:bg-slate-100":"bg-slate-900 text-white hover:bg-slate-700")))))));
__rt.effect(()=>__rt.attr(__el1,"type",type()));
__rt.effect(()=>__rt.attr(__el1,"disabled",disabled()));
__el1.addEventListener("click",()=>{if(on_click)on_click();});
const __txt2=document.createTextNode("");
__rt.effect(()=>{__txt2.data=__rt.str(label());});
__el1.appendChild(__txt2);
return __el1;
}
return{Button};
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
