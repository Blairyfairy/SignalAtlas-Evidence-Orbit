// Dependency-free model and interface logic test. DOM & Canvas doubles, not a rendering engine.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.join(__dirname,".."),M=require("../game/model.js"),D=require("../data/atlas.json");
const entityIds=new Set(D.nodes.map(n=>n.id)),sourceIds=new Set(D.sources.map(s=>s.id));
assert.equal(M.worlds.length,8);assert.equal(M.quiz.length,16);
assert.deepEqual(new Set(M.worlds.flatMap(w=>w.entities)),entityIds);
assert.deepEqual(new Set(M.worlds.flatMap(w=>w.sourceIds)),sourceIds);
for(const q of M.quiz){assert(M.worlds.some(w=>w.id===q.world));assert(q.opts[q.answer]);assert(q.refs.every(r=>sourceIds.has(r)));}
let state=M.empty();for(const w of M.worlds)state=M.record(state,"visit",w.id);for(const q of M.quiz)state=M.record(state,"solve",q.id);
assert.deepEqual(M.progress(state),{visited:8,solved:16,read:0,points:480,complete:true});
assert.equal(M.progress(M.record(state,"solve",M.quiz[0].id)).points,480);
assert.equal(M.progress(M.load(JSON.stringify(state))).complete,true);
assert.equal(M.progress(M.load("broken json")).points,0);

const gradient={addColorStop(){}},ctx2=new Proxy({createRadialGradient:()=>gradient,measureText:s=>({width:s.length*6})},{get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const ids=new Map(),events={},storage=new Map();
class Element {
 constructor(id=""){this.id=id;this._html="";this.value="";this.textContent="";this.listeners={};this.style={};this.dataset={};this.open=false;this.scrollTop=0;this.classList={add(){},remove(){},toggle(){}};}
 set innerHTML(v){this._html=v;for(const m of v.matchAll(/<([\w-]+)[^>]*?\bid="([^"]+)"[^>]*>/g)){const e=new Element(m[2]),v0=m[0].match(/\bvalue="([^"]*)"/);if(v0)e.value=v0[1];if(m[1]==="select"){const start=m.index,section=v.slice(start,v.indexOf("</select>",start));const selected=section.match(/<option[^>]*selected[^>]*value="([^"]+)"/)||section.match(/<option[^>]*value="([^"]+)"/);e.value=selected?.[1]||"";}ids.set(m[2],e);}}
 get innerHTML(){return this._html;}
 addEventListener(name,fn){(this.listeners[name]??=[]).push(fn)}
 fire(name,extra={}){for(const f of this.listeners[name]||[])f({target:this,preventDefault(){},...extra})}
 setAttribute(name,value){this[name]=String(value)}
 showModal(){this.open=true} close(){this.open=false;this.fire("close")}
 focus(){} getBoundingClientRect(){return {width:1000,height:600,left:0,top:0}}
 getContext(){return ctx2} setPointerCapture(){} querySelectorAll(){return []}
}
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
for(const m of html.matchAll(/\bid="([^"]+)"/g))ids.set(m[1],new Element(m[1]));
const get=id=>ids.get(id);
const doc={getElementById:get,activeElement:get("enter-world"),addEventListener:(name,fn)=>(events[name]??=[]).push(fn)};
const window={ATLAS:D,OrbitModel:M,matchMedia:()=>({matches:false}),devicePixelRatio:1,addEventListener(){},ResizeObserver:undefined};
const sandbox=vm.createContext({window,document:doc,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},requestAnimationFrame:()=>1,confirm:()=>true,console});
for(const name of ["briefs.js","claims.js","game.js"])vm.runInContext(fs.readFileSync(path.join(root,"game",name),"utf8"),sandbox,{filename:name});
const click=data=>{const t={dataset:data,closest:()=>t};for(const f of events.click||[])f({target:t});};
assert.equal(get("stat-worlds").textContent,"0 / 8");assert.equal(get("stat-score").textContent,"0");
get("enter-world").fire("click");assert.equal(get("dialog-title").textContent,"Signal Observatory");assert.equal(get("stat-worlds").textContent,"1 / 8");assert.match(get("dialog-body").innerHTML,/Direct RF/);
click({tab:"challenges"});assert.match(get("dialog-body").innerHTML,/Which is a passive/);
click({question:"sig1",answer:"0"});assert.match(get("dialog-body").innerHTML,/Not supported/);assert.equal(get("stat-score").textContent,"10");
click({question:"sig1",answer:"1"});assert.match(get("dialog-body").innerHTML,/Correct/);assert.equal(get("stat-score").textContent,"35");
click({question:"sig1",answer:"1"});assert.equal(get("stat-score").textContent,"35");
get("open-images").fire("click");assert.match(get("dialog-body").innerHTML,/<img src="assets\/overview.png"/);
click({format:"webp"});assert.match(get("dialog-body").innerHTML,/<img src="assets\/Sigint1.webp"/);
click({image:"1"});assert.match(get("dialog-body").innerHTML,/<img src="assets\/Sigint2.webp"/);
click({format:"png"});assert.match(get("dialog-body").innerHTML,/<img src="assets\/infographic.png"/);
click({hotspot:"7"});assert.match(get("hotspot-detail").innerHTML,/Unsupported attribution/);
click({tab:"claims"});assert.match(get("result-count").textContent,/23 of 23/);get("claim-search").value="BLACKTHROAT";get("claim-search").fire("input");assert.match(get("result-area").innerHTML,/64 GSps/);
get("open-directory").fire("click");assert.match(get("dialog-body").innerHTML,/world-directory-card/);assert.match(get("dialog-body").innerHTML,/class="orbit-enter-button"/);assert.equal((get("dialog-body").innerHTML.match(/class="orbit-enter-button"/g)||[]).length,8);assert.equal((get("dialog-body").innerHTML.match(/class="orbit-enter-label">Enter world/g)||[]).length,8);
get("open-entities").fire("click");assert.match(get("result-count").textContent,/47 of 47/);
get("record-search").value="XKEYSCORE";get("record-search").fire("input");assert.match(get("result-area").innerHTML,/XKEYSCORE/);
click({entity:"xks"});assert.equal(get("dialog-title").textContent,"XKEYSCORE");assert.match(get("dialog-body").innerHTML,/Direct relationships/);
get("open-network").fire("click");assert.match(get("network-view").innerHTML,/Direct evidence neighbors for XKEYSCORE/);
click({tab:"ledger"});assert.match(get("result-count").textContent,/51 of 51/);
get("open-sources").fire("click");assert.match(get("result-count").textContent,/34 of 34/);
get("challenge-view").fire("click");assert.equal((get("dialog-body").innerHTML.match(/class="quiz-card /g)||[]).length,16);
// Every world exposes the same CTA component in its claim directory and footer.
for(const w of M.worlds){click({world:w.id});assert.equal(get("dialog-title").textContent,w.name);assert.equal(get("next-world").hidden,false);click({tab:"claims"});assert.equal((get("result-area").innerHTML.match(/class="orbit-enter-button"/g)||[]).length,23);assert.equal((get("result-area").innerHTML.match(/class="orbit-enter-label">Enter world/g)||[]).length,23);assert(!get("result-area").innerHTML.includes("primary world-entry"));}
click({world:"evidence",openTab:"images"});
for(const image of ["0","1"]){click({image});for(let i=0;i<8;i++){click({hotspot:String(i)});assert.match(get("hotspot-detail").innerHTML,/class="orbit-enter-button"/);assert.match(get("hotspot-detail").innerHTML,/class="orbit-enter-label">Enter world/);}}
// Command dock is available from every mode; jump and back preserve context.
get("open-directory").fire("click");assert.equal(get("dialog-worlds").disabled,true);
for(const w of M.worlds){get("world-jump").value=w.id;get("world-jump").fire("change");assert.match(get("jump-world")["aria-label"],new RegExp(w.name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")));get("jump-world").fire("click");assert.equal(get("dialog-title").textContent,w.name);assert.equal(get("dialog-worlds").disabled,false);assert.equal(get("dialog-back").disabled,false);}
click({tab:"claims"});assert.equal(get("result-count").textContent,"23 of 23 reviewed claims");get("dialog-back").fire("click");assert.match(get("dialog-body").innerHTML,/Interactive visual archive/);
get("dialog-worlds").fire("click");assert.match(get("dialog-body").innerHTML,/Choose a destination/);get("dialog-back").fire("click");assert.equal(get("dialog-title").textContent,"Visual Evidence Vault");
get("next-world").fire("click");assert.equal(get("dialog-title").textContent,"Signal Observatory");
get("close-dialog").fire("click");assert.equal(get("world-dialog").open,false);get("enter-world").fire("click");assert.equal(get("dialog-back").disabled,true);
get("reset-progress").fire("click");assert.equal(get("stat-score").textContent,"0");
console.log("PASS: eight-world full data coverage, 16 evidence challenges, scoring, retry, persistence format, DOM-double canvas initialization, interactive image evidence, entity and source directories, graph, progress reset.");
