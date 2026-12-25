// Dependency-free interface logic smoke test with a minimal DOM double.
// Not a real browser/visual rendering test.
const assert=require("node:assert/strict"), fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
class Element {
 constructor(tag="div"){this.tagName=tag;this.children=[];this.listeners={};this.attrs={};this.style={};this.value="";this.checked=false;this.innerHTML="";this.textContent="";}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(key,value){this.attrs[key]=String(value)}
 addEventListener(event,fn){(this.listeners[event]??=[]).push(fn)}
 fire(event){for(const fn of this.listeners[event]||[])fn({target:this,preventDefault(){}})}
 scrollIntoView(){}
}
const root=path.join(__dirname,"..");
const ids=new Map([...fs.readFileSync(path.join(root,"research.html"),"utf8").matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new Element()]));
for(const id of ["company-filter","source-filter","graph-kind","graph-status"])ids.get(id).value="all";
ids.get("neighbors").checked=true;
const doc={getElementById:id=>ids.get(id)||null,createElement:tag=>new Element(tag),createElementNS:(_,tag)=>new Element(tag),addEventListener(){}};
const ctx=vm.createContext({window:{},document:doc,console});
for(const name of ["dataset.js","app.js"])vm.runInContext(fs.readFileSync(path.join(root,"js",name),"utf8"),ctx);
const get=id=>ids.get(id);
assert.equal(get("stat-nodes").textContent,47);
assert.equal(get("stat-edges").textContent,51);
assert.equal(get("stat-sources").textContent,34);
assert.equal(get("graph-count").textContent,"47 entities · 51 relationships");
get("entity-picker").value="xks";get("entity-picker").fire("change");
assert.match(get("inspector").innerHTML,/XKEYSCORE/);
assert.equal(get("graph-count").textContent,"3 entities · 3 relationships");
get("graph-reset").fire("click");
assert.equal(get("graph-count").textContent,"47 entities · 51 relationships");
get("company-search").value="Lockheed";get("company-search").fire("input");
assert.match(get("company-count").textContent,/^1 of/);
get("company-search").value="";get("company-filter").value="Graph data";get("company-filter").fire("change");
assert.match(get("company-count").textContent,/^1 of/);
get("source-search").value="Lockheed";get("source-search").fire("input");
assert.match(get("source-count").textContent,/^2 of/);
get("graph-status").value="Historical";get("graph-status").fire("change");
assert.equal(get("graph-count").textContent,"3 entities · 2 relationships");
get("graph-reset").fire("click");
get("graph-search").value="not a real research record";get("graph-search").fire("input");
assert.equal(get("graph-count").textContent,"0 entities · 0 relationships");
console.log("PASS: DOM-double initialization, entity focus, status filtering, reset, contractor filters, source filters and no-result state.");
