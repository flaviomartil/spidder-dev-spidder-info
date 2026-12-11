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
function each(source,keyOf,buildRow){
const anchor=document.createComment("");
const fragment=document.createDocumentFragment();
fragment.appendChild(anchor);
let rows=[];
let warned=false;
const removeRow=(row)=>{
row.dispose();
row.node.remove();
};
if(OWNER){
OWNER.push(()=>{
for(const row of rows)removeRow(row);
rows=[];
anchor.remove();
});
}
const reconcile=(items)=>{
const parent=anchor.parentNode;
if(items.length===0){
for(const row of rows)removeRow(row);
return[];
}
const pool=new Map();
rows.forEach((row,position)=>{
row.position=position;
const queue=pool.get(row.key);
if(queue)queue.push(row);
else pool.set(row.key,[row]);
});
const seen=keyOf?new Set():null;
const next=items.map((item)=>{
const key=keyOf?keyOf(item):item;
if(seen){
if(seen.has(key)&&!warned){
warned=true;
console.warn(`spidder: duplicate list key ${str(key)}; keys should be unique.`);
}
seen.add(key);
}
const reused=pool.get(key)?.shift();
if(reused){
reused.item.set(item);
return reused;
}
return{key,item,node:null,dispose:null,position:-1};
});
for(const queue of pool.values())for(const row of queue)removeRow(row);
for(const row of next){
if(row.node)continue;
const item=signal(row.item);
const[node,dispose]=scope(()=>buildRow(item));
Object.assign(row,{item,node,dispose});
}
if(rows.length===0){
const batch=document.createDocumentFragment();
for(const row of next)batch.appendChild(row.node);
parent.insertBefore(batch,anchor);
return next;
}
const stays=longestIncreasing(next.map((row)=>row.position));
let successor=anchor;
for(let i=next.length-1;i>=0;i--){
const row=next[i];
if(!stays[i])parent.insertBefore(row.node,successor);
successor=row.node;
}
return next;
};
effect(()=>{
const items=toList(source());
untrack(()=>{
rows=reconcile(items);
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
function longestIncreasing(values){
const tails=[];
const previous=new Int32Array(values.length).fill(-1);
for(let i=0;i<values.length;i++){
const value=values[i];
if(value<0)continue;
let low=0;
let high=tails.length;
while(low<high){
const mid=(low+high)>>1;
if(values[tails[mid]]<value)low=mid+1;
else high=mid;
}
if(low>0)previous[i]=tails[low-1];
tails[low]=i;
}
const marks=new Uint8Array(values.length);
for(let k=tails.length?tails[tails.length-1]:-1;k>=0;k=previous[k]){
marks[k]=1;
}
return marks;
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
return{effect,attr,str,pyGet,when,value,each,eq,signal,mount};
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
function Badge(__props={}){
const label=__props.label;
const tone=__props.tone??(()=>"slate");
const dot=__props.dot??(()=>false);
const __el1=document.createElement("span");
__rt.effect(()=>__rt.attr(__el1,"class",("inline-flex w-fit items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset "+__rt.str(((tone()==="green")?"bg-emerald-50 text-emerald-700 ring-emerald-600/20":((tone()==="amber")?"bg-amber-50 text-amber-800 ring-amber-600/25":((tone()==="red")?"bg-red-50 text-red-700 ring-red-600/20":((tone()==="blue")?"bg-sky-50 text-sky-700 ring-sky-600/20":((tone()==="indigo")?"bg-indigo-50 text-indigo-700 ring-indigo-600/20":"bg-zinc-50 text-zinc-700 ring-zinc-500/20")))))))));
const __show2=__rt.when(()=>dot(),()=>{
const __el3=document.createElement("span");
__rt.effect(()=>__rt.attr(__el3,"class",("size-1.5 rounded-full "+__rt.str(((tone()==="green")?"bg-emerald-500":((tone()==="amber")?"bg-amber-500":((tone()==="red")?"bg-red-500":((tone()==="blue")?"bg-sky-500":((tone()==="indigo")?"bg-indigo-500":"bg-zinc-400")))))))));
return __el3;
},null);
__el1.appendChild(__show2);
const __el4=document.createElement("span");
const __txt5=document.createTextNode("");
__rt.effect(()=>{__txt5.data=__rt.str(label());});
__el4.appendChild(__txt5);
__el1.appendChild(__el4);
return __el1;
}
function Card(__props={}){
const title=__props.title??(()=>"");
const children=__props.children??null;
const description=__props.description??(()=>"");
const __el1=document.createElement("div");
__el1.className="flex flex-col gap-5 rounded-2xl bg-white p-6 shadow-sm shadow-zinc-950/5 ring-1 ring-zinc-950/5";
const __show2=__rt.when(()=>title(),()=>{
const __el3=document.createElement("div");
__el3.className="flex flex-col gap-1";
const __el4=document.createElement("h3");
__el4.className="text-base font-semibold tracking-tight text-zinc-950";
const __txt5=document.createTextNode("");
__rt.effect(()=>{__txt5.data=__rt.str(title());});
__el4.appendChild(__txt5);
__el3.appendChild(__el4);
const __show6=__rt.when(()=>description(),()=>{
const __el7=document.createElement("p");
__el7.className="text-sm text-zinc-500";
const __txt8=document.createTextNode("");
__rt.effect(()=>{__txt8.data=__rt.str(description());});
__el7.appendChild(__txt8);
return __el7;
},null);
__el3.appendChild(__show6);
return __el3;
},null);
__el1.appendChild(__show2);
const __slot9=children?children():document.createDocumentFragment();
__el1.appendChild(__slot9);
return __el1;
}
function Stack(__props={}){
const children=__props.children??null;
const gap=__props.gap??(()=>"md");
const horizontal=__props.horizontal??(()=>false);
const justify=__props.justify??(()=>"start");
const __el1=document.createElement("div");
__rt.effect(()=>__rt.attr(__el1,"class",("flex "+__rt.str((horizontal()?"flex-row flex-wrap items-center ":"flex-col "))+__rt.str(((gap()==="sm")?"gap-2 ":((gap()==="lg")?"gap-6 ":"gap-4 ")))+__rt.str(((justify()==="end")?"justify-end":((justify()==="center")?"justify-center":((justify()==="between")?"justify-between":"justify-start")))))));
const __slot2=children?children():document.createDocumentFragment();
__el1.appendChild(__slot2);
return __el1;
}
function TextField(__props={}){
const value=__props.value;
const on_input=__props.on_input;
const label=__props.label??(()=>"");
const placeholder=__props.placeholder??(()=>"");
const type=__props.type??(()=>"text");
const hint=__props.hint??(()=>"");
const error=__props.error??(()=>"");
const icon=__props.icon??(()=>"");
const __el1=document.createElement("label");
__el1.className="flex flex-col gap-1.5";
const __show2=__rt.when(()=>label(),()=>{
const __el3=document.createElement("span");
__el3.className="text-sm font-medium text-zinc-900";
const __txt4=document.createTextNode("");
__rt.effect(()=>{__txt4.data=__rt.str(label());});
__el3.appendChild(__txt4);
return __el3;
},null);
__el1.appendChild(__show2);
const __el5=document.createElement("div");
__el5.className="relative flex items-center";
const __show6=__rt.when(()=>icon(),()=>{
const __el7=document.createElement("span");
__el7.className="pointer-events-none absolute left-3 text-zinc-400";
const __c8=Icon({name:()=>icon()});
__el7.appendChild(__c8);
return __el7;
},null);
__el5.appendChild(__show6);
const __el9=document.createElement("input");
__rt.effect(()=>__rt.attr(__el9,"class",("h-9 w-full rounded-lg bg-white px-3 text-sm text-zinc-950 shadow-xs ring-1 ring-inset transition duration-150 placeholder:text-zinc-400 focus:outline-none focus:ring-2 "+__rt.str((icon()?"pl-9 ":""))+__rt.str((error()?"ring-red-400 focus:ring-red-500":"ring-zinc-950/10 hover:ring-zinc-950/20 focus:ring-indigo-500")))));
__rt.effect(()=>__rt.attr(__el9,"type",type()));
__rt.effect(()=>__rt.attr(__el9,"value",value()));
__rt.effect(()=>__rt.attr(__el9,"placeholder",placeholder()));
__rt.effect(()=>__rt.attr(__el9,"aria-label",label()));
__rt.effect(()=>__rt.attr(__el9,"aria-invalid",(error()?"true":null)));
__el9.addEventListener("input",(__e)=>{if(on_input)on_input(__rt.value(__e));});
__el5.appendChild(__el9);
__el1.appendChild(__el5);
const __show10=__rt.when(()=>error(),()=>{
const __el11=document.createElement("span");
__el11.className="flex items-center gap-1.5 text-xs text-red-600";
const __c12=Icon({name:()=>"error",size:()=>"sm"});
__el11.appendChild(__c12);
const __el13=document.createElement("span");
const __txt14=document.createTextNode("");
__rt.effect(()=>{__txt14.data=__rt.str(error());});
__el13.appendChild(__txt14);
__el11.appendChild(__el13);
return __el11;
},()=>{
const __show15=__rt.when(()=>hint(),()=>{
const __el16=document.createElement("span");
__el16.className="text-xs text-zinc-500";
const __txt17=document.createTextNode("");
__rt.effect(()=>{__txt17.data=__rt.str(hint());});
__el16.appendChild(__txt17);
return __el16;
},null);
return __show15;
});
__el1.appendChild(__show10);
return __el1;
}
function Checkbox(__props={}){
const checked=__props.checked;
const on_change=__props.on_change;
const label=__props.label;
const description=__props.description??(()=>"");
const __el1=document.createElement("label");
__el1.className="group flex w-fit cursor-pointer items-start gap-3 select-none";
const __el2=document.createElement("input");
__el2.className="peer sr-only";
__el2.setAttribute("type","checkbox");
__rt.effect(()=>__rt.attr(__el2,"checked",checked()));
__rt.effect(()=>__rt.attr(__el2,"aria-label",label()));
__el2.addEventListener("change",(__e)=>{if(on_change)on_change(__rt.value(__e));});
__el1.appendChild(__el2);
const __el3=document.createElement("span");
__rt.effect(()=>__rt.attr(__el3,"class",("mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-[5px] shadow-xs ring-1 transition duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-indigo-500 "+__rt.str((checked()?"bg-indigo-600 text-white ring-indigo-600":"bg-white text-transparent ring-zinc-950/20 group-hover:ring-zinc-950/35")))));
const __el4=document.createElement("span");
__rt.effect(()=>__rt.attr(__el4,"class",("transition duration-150 "+__rt.str((checked()?"scale-100 opacity-100":"scale-50 opacity-0")))));
const __c5=Icon({name:()=>"check",size:()=>"sm"});
__el4.appendChild(__c5);
__el3.appendChild(__el4);
__el1.appendChild(__el3);
const __el6=document.createElement("span");
__el6.className="flex flex-col gap-0.5";
const __el7=document.createElement("span");
__el7.className="text-sm font-medium text-zinc-900";
const __txt8=document.createTextNode("");
__rt.effect(()=>{__txt8.data=__rt.str(label());});
__el7.appendChild(__txt8);
__el6.appendChild(__el7);
const __show9=__rt.when(()=>description(),()=>{
const __el10=document.createElement("span");
__el10.className="text-sm text-zinc-500";
const __txt11=document.createTextNode("");
__rt.effect(()=>{__txt11.data=__rt.str(description());});
__el10.appendChild(__txt11);
return __el10;
},null);
__el6.appendChild(__show9);
__el1.appendChild(__el6);
return __el1;
}
function Switch(__props={}){
const checked=__props.checked;
const on_change=__props.on_change;
const label=__props.label??(()=>"");
const description=__props.description??(()=>"");
const __el1=document.createElement("div");
__el1.className="flex w-fit items-start gap-3";
const __el2=document.createElement("button");
__rt.effect(()=>__rt.attr(__el2,"class",("relative mt-0.5 inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full p-0.5 inset-ring transition-colors duration-200 ease-out "+__rt.str(ACCENT_RING)+" "+__rt.str((checked()?"bg-indigo-600 inset-ring-indigo-700/30":"bg-zinc-200 inset-ring-zinc-950/5 hover:bg-zinc-300")))));
__el2.setAttribute("type","button");
__el2.setAttribute("role","switch");
__rt.effect(()=>__rt.attr(__el2,"aria-checked",(checked()?"true":"false")));
__rt.effect(()=>__rt.attr(__el2,"aria-label",label()));
__el2.addEventListener("click",()=>on_change((!checked())));
const __el3=document.createElement("span");
__rt.effect(()=>__rt.attr(__el3,"class",("size-4 rounded-full bg-white shadow-sm ring-1 ring-zinc-950/5 transition-transform duration-200 ease-out "+__rt.str((checked()?"translate-x-4":"translate-x-0")))));
__el2.appendChild(__el3);
__el1.appendChild(__el2);
const __show4=__rt.when(()=>label(),()=>{
const __el5=document.createElement("span");
__el5.className="flex cursor-pointer flex-col gap-0.5 select-none";
__el5.addEventListener("click",()=>on_change((!checked())));
const __el6=document.createElement("span");
__el6.className="text-sm font-medium text-zinc-900";
const __txt7=document.createTextNode("");
__rt.effect(()=>{__txt7.data=__rt.str(label());});
__el6.appendChild(__txt7);
__el5.appendChild(__el6);
const __show8=__rt.when(()=>description(),()=>{
const __el9=document.createElement("span");
__el9.className="text-sm text-zinc-500";
const __txt10=document.createTextNode("");
__rt.effect(()=>{__txt10.data=__rt.str(description());});
__el9.appendChild(__txt10);
return __el9;
},null);
__el5.appendChild(__show8);
return __el5;
},null);
__el1.appendChild(__show4);
return __el1;
}
function Select(__props={}){
const value=__props.value;
const options=__props.options;
const on_change=__props.on_change;
const label=__props.label??(()=>"");
const __el1=document.createElement("label");
__el1.className="flex flex-col gap-1.5";
const __show2=__rt.when(()=>label(),()=>{
const __el3=document.createElement("span");
__el3.className="text-sm font-medium text-zinc-900";
const __txt4=document.createTextNode("");
__rt.effect(()=>{__txt4.data=__rt.str(label());});
__el3.appendChild(__txt4);
return __el3;
},null);
__el1.appendChild(__show2);
const __el5=document.createElement("div");
__el5.className="relative flex items-center";
const __el6=document.createElement("select");
__el6.className="h-9 w-full cursor-pointer appearance-none rounded-lg bg-white pr-9 pl-3 text-sm text-zinc-950 shadow-xs ring-1 ring-inset ring-zinc-950/10 transition duration-150 hover:ring-zinc-950/20 focus:outline-none focus:ring-2 focus:ring-indigo-500";
__rt.effect(()=>__rt.attr(__el6,"aria-label",label()));
__el6.addEventListener("change",(__e)=>{if(on_change)on_change(__rt.value(__e));});
const __list7=__rt.each(()=>options(),(choice)=>choice,(choice)=>{
const __el8=document.createElement("option");
__rt.effect(()=>__rt.attr(__el8,"value",choice.get()));
const __txt9=document.createTextNode("");
__rt.effect(()=>{__txt9.data=__rt.str(choice.get());});
__el8.appendChild(__txt9);
return __el8;
});
__el6.appendChild(__list7);
__rt.effect(()=>__rt.attr(__el6,"value",value()));
__el5.appendChild(__el6);
const __el10=document.createElement("span");
__el10.className="pointer-events-none absolute right-2.5 text-zinc-400";
const __c11=Icon({name:()=>"chevrons-up-down"});
__el10.appendChild(__c11);
__el5.appendChild(__el10);
__el1.appendChild(__el5);
return __el1;
}
function Tabs(__props={}){
const tabs=__props.tabs;
const selected=__props.selected;
const on_select=__props.on_select;
const variant=__props.variant??(()=>"pills");
const __el1=document.createElement("div");
__rt.effect(()=>__rt.attr(__el1,"class",((variant()==="underline")?"flex gap-6 border-b border-zinc-950/10":"inline-flex w-fit gap-1 rounded-xl bg-zinc-950/5 p-1")));
__el1.setAttribute("role","tablist");
const __list2=__rt.each(()=>tabs(),(tab)=>tab,(tab)=>{
const __el3=document.createElement("button");
__rt.effect(()=>__rt.attr(__el3,"class",("text-sm font-medium transition duration-150 "+__rt.str(ACCENT_RING)+" "+__rt.str(((variant()==="underline")?("-mb-px border-b-2 px-1 pb-3 "+__rt.str((__rt.eq(tab.get(),selected())?"border-indigo-600 text-zinc-950":"border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-800"))):("rounded-lg px-3 py-1.5 "+__rt.str((__rt.eq(tab.get(),selected())?"bg-white text-zinc-950 shadow-sm ring-1 ring-zinc-950/5":"text-zinc-600 hover:text-zinc-950"))))))));
__el3.setAttribute("type","button");
__el3.setAttribute("role","tab");
__rt.effect(()=>__rt.attr(__el3,"aria-selected",(__rt.eq(tab.get(),selected())?"true":"false")));
__el3.addEventListener("click",()=>on_select(tab.get()));
const __txt4=document.createTextNode("");
__rt.effect(()=>{__txt4.data=__rt.str(tab.get());});
__el3.appendChild(__txt4);
return __el3;
});
__el1.appendChild(__list2);
return __el1;
}
function Alert(__props={}){
const title=__props.title;
const children=__props.children??null;
const tone=__props.tone??(()=>"info");
const __el1=document.createElement("div");
__rt.effect(()=>__rt.attr(__el1,"class",("flex gap-3 rounded-xl p-4 text-sm ring-1 ring-inset "+__rt.str(((tone()==="success")?"bg-emerald-50 text-emerald-900 ring-emerald-600/15":((tone()==="warning")?"bg-amber-50 text-amber-900 ring-amber-600/20":((tone()==="error")?"bg-red-50 text-red-900 ring-red-600/15":"bg-sky-50 text-sky-900 ring-sky-600/15")))))));
__el1.setAttribute("role","alert");
const __el2=document.createElement("span");
__rt.effect(()=>__rt.attr(__el2,"class",("mt-px "+__rt.str(((tone()==="success")?"text-emerald-600":((tone()==="warning")?"text-amber-600":((tone()==="error")?"text-red-600":"text-sky-600")))))));
const __c3=Icon({name:()=>(((tone()==="success")||(tone()==="warning")||(tone()==="error"))?tone():"info"),size:()=>"lg"});
__el2.appendChild(__c3);
__el1.appendChild(__el2);
const __el4=document.createElement("div");
__el4.className="flex flex-col gap-1 pt-0.5";
const __el5=document.createElement("span");
__el5.className="font-semibold";
const __txt6=document.createTextNode("");
__rt.effect(()=>{__txt6.data=__rt.str(title());});
__el5.appendChild(__txt6);
__el4.appendChild(__el5);
const __el7=document.createElement("div");
__el7.className="opacity-85";
const __slot8=children?children():document.createDocumentFragment();
__el7.appendChild(__slot8);
__el4.appendChild(__el7);
__el1.appendChild(__el4);
return __el1;
}
return{ICONS,ACCENT_RING,Icon,Spinner,Button,Badge,Card,Stack,TextField,Checkbox,Switch,Select,Tabs,Alert};
})();
const __m_settings=(()=>{
const Alert=__m_spidder_ui.Alert;
const Badge=__m_spidder_ui.Badge;
const Button=__m_spidder_ui.Button;
const Card=__m_spidder_ui.Card;
const Checkbox=__m_spidder_ui.Checkbox;
const Select=__m_spidder_ui.Select;
const Stack=__m_spidder_ui.Stack;
const Switch=__m_spidder_ui.Switch;
const Tabs=__m_spidder_ui.Tabs;
const TextField=__m_spidder_ui.TextField;
function Settings(){
const tab=__rt.signal("Profile");
const set_tab=(v)=>tab.set(v);
const name=__rt.signal("Ada");
const set_name=(v)=>name.set(v);
const theme=__rt.signal("System");
const set_theme=(v)=>theme.set(v);
const newsletter=__rt.signal(true);
const set_newsletter=(v)=>newsletter.set(v);
const alerts=__rt.signal(false);
const set_alerts=(v)=>alerts.set(v);
const saved=__rt.signal(false);
const set_saved=(v)=>saved.set(v);
const __el1=document.createElement("div");
__el1.className="flex w-[26rem] max-w-full flex-col gap-4 text-slate-900";
const __c2=Stack({children:()=>{
const __frag3=document.createDocumentFragment();
const __c4=Tabs({tabs:()=>["Profile","Notifications"],selected:()=>tab.get(),on_select:(t)=>set_tab(t)});
__frag3.appendChild(__c4);
const __c5=Badge({label:()=>(saved.get()?"saved":"unsaved"),tone:()=>(saved.get()?"green":"amber")});
__frag3.appendChild(__c5);
return __frag3;
},horizontal:()=>true});
__el1.appendChild(__c2);
const __show6=__rt.when(()=>(tab.get()==="Profile"),()=>{
const __c7=Card({title:()=>"Profile",children:()=>{
const __c8=Stack({children:()=>{
const __frag9=document.createDocumentFragment();
const __c10=TextField({value:()=>name.get(),on_input:(v)=>(set_name(v),set_saved(false)),label:()=>"Name"});
__frag9.appendChild(__c10);
const __c11=Select({value:()=>theme.get(),options:()=>["System","Light","Dark"],on_change:(t)=>(set_theme(t),set_saved(false)),label:()=>"Theme"});
__frag9.appendChild(__c11);
return __frag9;
}});
return __c8;
},description:()=>"How others see you."});
return __c7;
},()=>{
const __c12=Card({title:()=>"Notifications",children:()=>{
const __c13=Stack({children:()=>{
const __frag14=document.createDocumentFragment();
const __c15=Checkbox({checked:()=>newsletter.get(),on_change:(c)=>(set_newsletter(c),set_saved(false)),label:()=>"Monthly newsletter"});
__frag14.appendChild(__c15);
const __c16=Stack({children:()=>{
const __frag17=document.createDocumentFragment();
const __c18=Switch({checked:()=>alerts.get(),on_change:(c)=>(set_alerts(c),set_saved(false)),label:()=>"Security alerts"});
__frag17.appendChild(__c18);
const __el19=document.createElement("p");
__el19.className="text-sm text-slate-700";
const __txt20=document.createTextNode("Security alerts");
__el19.appendChild(__txt20);
__frag17.appendChild(__el19);
return __frag17;
},horizontal:()=>true});
__frag14.appendChild(__c16);
return __frag14;
}});
return __c13;
}});
return __c12;
});
__el1.appendChild(__show6);
const __show21=__rt.when(()=>saved.get(),()=>{
const __c22=Alert({title:()=>"Saved",children:()=>{
const __el23=document.createElement("p");
const __txt24=document.createTextNode("");
__rt.effect(()=>{__txt24.data=("Thanks, "+__rt.str(name.get())+".");});
__el23.appendChild(__txt24);
return __el23;
},tone:()=>"success"});
return __c22;
},null);
__el1.appendChild(__show21);
const __c25=Stack({children:()=>{
const __frag26=document.createDocumentFragment();
const __c27=Button({label:()=>"Save",on_click:()=>set_saved(true)});
__frag26.appendChild(__c27);
const __c28=Button({label:()=>"Reset",on_click:()=>(set_name("Ada"),set_theme("System"),set_saved(false)),variant:()=>"secondary"});
__frag26.appendChild(__c28);
return __frag26;
},gap:()=>"sm",horizontal:()=>true});
__el1.appendChild(__c25);
return __el1;
}
return{Settings};
})();
export const Settings=__m_settings.Settings;
export const mount=__rt.mount;
export const signal=__rt.signal;
export const effect=__rt.effect;
