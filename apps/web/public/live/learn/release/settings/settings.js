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
return{effect,attr,str,when,value,each,eq,signal,mount};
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
function Badge(__props={}){
const label=__props.label;
const tone=__props.tone??(()=>"slate");
const __el1=document.createElement("span");
__rt.effect(()=>__rt.attr(__el1,"class",("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium "+__rt.str(((tone()==="green")?"bg-green-100 text-green-800":((tone()==="amber")?"bg-amber-100 text-amber-800":((tone()==="red")?"bg-red-100 text-red-800":((tone()==="blue")?"bg-blue-100 text-blue-800":"bg-slate-100 text-slate-700"))))))));
const __txt2=document.createTextNode("");
__rt.effect(()=>{__txt2.data=__rt.str(label());});
__el1.appendChild(__txt2);
return __el1;
}
function Card(__props={}){
const title=__props.title??(()=>"");
const children=__props.children??null;
const description=__props.description??(()=>"");
const __el1=document.createElement("div");
__el1.className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm";
const __show2=__rt.when(()=>title(),()=>{
const __el3=document.createElement("div");
__el3.className="flex flex-col gap-1";
const __el4=document.createElement("h3");
__el4.className="text-base font-semibold text-slate-900";
const __txt5=document.createTextNode("");
__rt.effect(()=>{__txt5.data=__rt.str(title());});
__el4.appendChild(__txt5);
__el3.appendChild(__el4);
const __show6=__rt.when(()=>description(),()=>{
const __el7=document.createElement("p");
__el7.className="text-sm text-slate-500";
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
const __el1=document.createElement("div");
__rt.effect(()=>__rt.attr(__el1,"class",("flex "+__rt.str((horizontal()?"flex-row flex-wrap items-center ":"flex-col "))+__rt.str(((gap()==="sm")?"gap-2":((gap()==="lg")?"gap-6":"gap-4"))))));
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
const __el1=document.createElement("div");
__el1.className="flex flex-col gap-1.5";
const __show2=__rt.when(()=>label(),()=>{
const __el3=document.createElement("span");
__el3.className="text-sm font-medium text-slate-700";
const __txt4=document.createTextNode("");
__rt.effect(()=>{__txt4.data=__rt.str(label());});
__el3.appendChild(__txt4);
return __el3;
},null);
__el1.appendChild(__show2);
const __el5=document.createElement("input");
__el5.className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200";
__rt.effect(()=>__rt.attr(__el5,"type",type()));
__rt.effect(()=>__rt.attr(__el5,"value",value()));
__rt.effect(()=>__rt.attr(__el5,"placeholder",placeholder()));
__rt.effect(()=>__rt.attr(__el5,"aria-label",label()));
__el5.addEventListener("input",(__e)=>{if(on_input)on_input(__rt.value(__e));});
__el1.appendChild(__el5);
const __show6=__rt.when(()=>hint(),()=>{
const __el7=document.createElement("span");
__el7.className="text-xs text-slate-500";
const __txt8=document.createTextNode("");
__rt.effect(()=>{__txt8.data=__rt.str(hint());});
__el7.appendChild(__txt8);
return __el7;
},null);
__el1.appendChild(__show6);
return __el1;
}
function Checkbox(__props={}){
const checked=__props.checked;
const on_change=__props.on_change;
const label=__props.label;
const __el1=document.createElement("div");
__el1.className="flex items-center gap-2";
const __el2=document.createElement("input");
__el2.className="h-4 w-4 rounded border-slate-300 accent-slate-900";
__el2.setAttribute("type","checkbox");
__rt.effect(()=>__rt.attr(__el2,"checked",checked()));
__rt.effect(()=>__rt.attr(__el2,"aria-label",label()));
__el2.addEventListener("change",(__e)=>{if(on_change)on_change(__rt.value(__e));});
__el1.appendChild(__el2);
const __el3=document.createElement("span");
__el3.className="cursor-pointer select-none text-sm text-slate-700";
__el3.addEventListener("click",()=>on_change((!checked())));
const __txt4=document.createTextNode("");
__rt.effect(()=>{__txt4.data=__rt.str(label());});
__el3.appendChild(__txt4);
__el1.appendChild(__el3);
return __el1;
}
function Switch(__props={}){
const checked=__props.checked;
const on_change=__props.on_change;
const label=__props.label??(()=>"");
const __el1=document.createElement("button");
__rt.effect(()=>__rt.attr(__el1,"class",("relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 "+__rt.str((checked()?"bg-slate-900":"bg-slate-300")))));
__el1.setAttribute("type","button");
__el1.setAttribute("role","switch");
__rt.effect(()=>__rt.attr(__el1,"aria-checked",(checked()?"true":"false")));
__rt.effect(()=>__rt.attr(__el1,"aria-label",label()));
__el1.addEventListener("click",()=>on_change((!checked())));
const __el2=document.createElement("span");
__rt.effect(()=>__rt.attr(__el2,"class",("inline-block h-5 w-5 rounded-full bg-white shadow transition "+__rt.str((checked()?"translate-x-5":"translate-x-0.5")))));
__el1.appendChild(__el2);
return __el1;
}
function Select(__props={}){
const value=__props.value;
const options=__props.options;
const on_change=__props.on_change;
const label=__props.label??(()=>"");
const __el1=document.createElement("div");
__el1.className="flex flex-col gap-1.5";
const __show2=__rt.when(()=>label(),()=>{
const __el3=document.createElement("span");
__el3.className="text-sm font-medium text-slate-700";
const __txt4=document.createTextNode("");
__rt.effect(()=>{__txt4.data=__rt.str(label());});
__el3.appendChild(__txt4);
return __el3;
},null);
__el1.appendChild(__show2);
const __el5=document.createElement("select");
__el5.className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200";
__rt.effect(()=>__rt.attr(__el5,"aria-label",label()));
__el5.addEventListener("change",(__e)=>{if(on_change)on_change(__rt.value(__e));});
const __list6=__rt.each(()=>options(),(choice)=>choice,(choice)=>{
const __el7=document.createElement("option");
__rt.effect(()=>__rt.attr(__el7,"value",choice.get()));
const __txt8=document.createTextNode("");
__rt.effect(()=>{__txt8.data=__rt.str(choice.get());});
__el7.appendChild(__txt8);
return __el7;
});
__el5.appendChild(__list6);
__rt.effect(()=>__rt.attr(__el5,"value",value()));
__el1.appendChild(__el5);
return __el1;
}
function Tabs(__props={}){
const tabs=__props.tabs;
const selected=__props.selected;
const on_select=__props.on_select;
const __el1=document.createElement("div");
__el1.className="inline-flex gap-1 self-start rounded-lg bg-slate-100 p-1";
__el1.setAttribute("role","tablist");
const __list2=__rt.each(()=>tabs(),(tab)=>tab,(tab)=>{
const __el3=document.createElement("button");
__rt.effect(()=>__rt.attr(__el3,"class",("rounded-md px-3 py-1.5 text-sm font-medium transition "+__rt.str((__rt.eq(tab.get(),selected())?"bg-white text-slate-900 shadow-sm":"text-slate-600 hover:text-slate-900")))));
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
__rt.effect(()=>__rt.attr(__el1,"class",("flex flex-col gap-1 rounded-lg border px-4 py-3 text-sm "+__rt.str(((tone()==="success")?"border-green-200 bg-green-50 text-green-900":((tone()==="warning")?"border-amber-200 bg-amber-50 text-amber-900":((tone()==="error")?"border-red-200 bg-red-50 text-red-900":"border-blue-200 bg-blue-50 text-blue-900")))))));
__el1.setAttribute("role","alert");
const __el2=document.createElement("strong");
__el2.className="font-semibold";
const __txt3=document.createTextNode("");
__rt.effect(()=>{__txt3.data=__rt.str(title());});
__el2.appendChild(__txt3);
__el1.appendChild(__el2);
const __el4=document.createElement("div");
const __slot5=children?children():document.createDocumentFragment();
__el4.appendChild(__slot5);
__el1.appendChild(__el4);
return __el1;
}
return{Button,Badge,Card,Stack,TextField,Checkbox,Switch,Select,Tabs,Alert};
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
