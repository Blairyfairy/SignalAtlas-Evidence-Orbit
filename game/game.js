"use strict";
(() => {
const D=window.ATLAS,M=window.OrbitModel,B=window.ORBIT_BRIEFS;
const $=id=>document.getElementById(id);
const N=new Map(D.nodes.map(n=>[n.id,n])),S=new Map(D.sources.map(s=>[s.id,s]));
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const worldBy=id=>M.worlds.find(w=>w.id===id);
// A single, dedicated action component: no generic primary/outline/text-button rules.
function worldEntry(id,related=false,initial="brief"){
 const w=worldBy(id);
 return '<div class="world-action-row">'+(related?'<div class="orbit-enter-target">'+esc(w.name)+'</div>':'')+'<button type="button" class="orbit-enter-button" data-world="'+esc(id)+'" data-open-tab="'+esc(initial)+'" aria-label="Enter world: '+esc(w.name)+'"><span class="orbit-enter-label">Enter world</span><span class="orbit-enter-arrow" aria-hidden="true">↗</span></button></div>';
}
const refList=ids=>'<div class="ref-list">'+[...new Set(ids)].map(id=>'<a href="research.html#source-'+esc(id)+'" title="'+esc(S.get(id)?.title)+'">'+esc(id)+'</a>').join("")+'</div>';
const typeClass=s=>({"Documented":"doc","Historical":"hist","Vendor-reported":"vendor","Conceptual":"concept"}[s]||"");
const tag=s=>'<span class="pill '+typeClass(s)+'">'+esc(s)+'</span>';
const entityBtn=id=>'<button type="button" data-entity="'+esc(id)+'">'+esc(N.get(id)?.label||id)+'</button>';
const dialog=$("world-dialog"),body=$("dialog-body"),tabs=$("dialog-tabs"),jump=$("world-jump");
const history=[];
jump.innerHTML=M.worlds.map(w=>'<option value="'+esc(w.id)+'">'+esc(w.name)+'</option>').join("");
let state;try{state=M.load(localStorage.getItem("signal-atlas-orbit-v1"))}catch{state=M.empty()}
let selection=M.worlds[0].id, activeWorld=null, mode="world", tab="brief", lastFocus=null, networkFocus="xks", networkFilter="all", imageIndex=0, imageFormat="png", hotspotIndex=0, feedback={}, query="";
const save=()=>{try{localStorage.setItem("signal-atlas-orbit-v1",JSON.stringify(state))}catch{}};
function setState(kind,id){state=M.record(state,kind,id);save();updateHUD();}
function updateHUD(){const p=M.progress(state);$("stat-worlds").textContent=p.visited+" / "+M.worlds.length;$("stat-quiz").textContent=p.solved+" / "+M.quiz.length;$("stat-score").textContent=String(p.points);
const pct=Math.round(100*(p.visited+p.solved)/(M.worlds.length+M.quiz.length));$("progress-fill").style.width=pct+"%";$("progress-label").textContent=pct+"% complete";
$("source-total").textContent=D.sources.length+" public sources";
$("mission-status").textContent=p.complete?"Archive mastered. All worlds and challenges completed.":p.visited?"Continue exploring • "+p.solved+" verified answers":"Start with any world. No time limit.";
$("world-list").innerHTML=M.worlds.map(w=>'<button class="world-button '+(selection===w.id?"selected":"")+'" data-world="'+w.id+'" style="--wcolor:'+w.color+'" aria-label="Explore '+esc(w.name)+'"><span class="world-icon">'+w.icon+'</span><span><b>'+esc(w.name)+'</b><small>'+esc(w.short)+'</small></span><span class="world-state '+(M.completeWorld(w.id,state)?"done":"")+'">'+(M.completeWorld(w.id,state)?"✓ Mastered":state.visited.includes(w.id)?"Visited":"Explore")+'</span></button>').join("");
const w=worldBy(selection);$("selected-name").textContent=w.name;$("selected-description").textContent=w.desc;$("enter-world").setAttribute("aria-label","Enter world: "+w.name);
if(dialog.open&&mode==="world")$("dialog-foot").textContent=M.quiz.filter(q=>q.world===activeWorld&&state.solved.includes(q.id)).length+" / "+M.quiz.filter(q=>q.world===activeWorld).length+" challenges verified";}
function selectWorld(id){if(worldBy(id)){selection=id;updateHUD();draw();}}
function showDialog(title,sub,kicker){if(!dialog.open){history.length=0;lastFocus=document.activeElement;dialog.showModal();document.body?.classList.add("explorer-open");}$("dialog-title").textContent=title;$("dialog-subtitle").textContent=sub;$("dialog-kicker").textContent=kicker;body.scrollTop=0;}
const compactTabs={brief:"Briefing",records:"Records",relationships:"Relations",sources:"Sources",images:"Images",claims:"Claims",challenges:"Challenges",worlds:"Worlds",network:"Graph",ledger:"Ledger",entity:"Record"};
function makeTabs(list){tabs.style.setProperty?.("--tab-count",list.length);tabs.style.setProperty?.("--tab-cols-small",Math.min(list.length,4));tabs.style.setProperty?.("--tab-cols-narrow",Math.min(list.length,3));tabs.innerHTML=list.map(([id,label])=>'<button type="button" class="'+(tab===id?"active":"")+'" data-tab="'+id+'" title="'+esc(label)+'" aria-label="'+esc(label)+'" aria-pressed="'+(tab===id)+'">'+esc(compactTabs[id]||label)+'</button>').join("");}
function rememberView(){if(!dialog.open)return;history.push({selection,activeWorld,mode,tab,query,networkFocus,networkFilter,imageIndex,imageFormat,hotspotIndex,selectionEntity,scroll:body.scrollTop,title:$("dialog-title").textContent,sub:$("dialog-subtitle").textContent,kicker:$("dialog-kicker").textContent});if(history.length>60)history.shift();}
function goBack(){const v=history.pop();if(!v)return;({selection,activeWorld,mode,tab,query,networkFocus,networkFilter,imageIndex,imageFormat,hotspotIndex,selectionEntity}=v);showDialog(v.title,v.sub,v.kicker);updateHUD();render();body.scrollTop=v.scroll;($("dialog-back").disabled?$("dialog-title"):$("dialog-back")).focus?.({preventScroll:true});}
function syncDock(){const w=worldBy(activeWorld||selection);dialog.dataset.mode=mode;dialog.style.setProperty?.("--world-accent",mode==="world"?w.color:"#83caff");jump.value=w.id;$("jump-world").setAttribute("aria-label","Enter world: "+w.name);$("dialog-back").disabled=history.length===0;$("dialog-worlds").disabled=mode==="directory"&&tab==="worlds";}

function openWorld(id,initial){const w=worldBy(id);if(!w)return;rememberView();selection=id;activeWorld=id;mode="world";tab=initial||(w.id==="evidence"?"images":"brief");query="";setState("visit",id);playChime(false);showDialog(w.name,w.desc,"RESEARCH WORLD · "+w.short);render();$("dialog-title").focus({preventScroll:true});}
function openDirectory(initial="worlds"){rememberView();mode="directory";activeWorld=null;tab=initial;query="";showDialog("Research directory","Search every research entity, public reference or destination in the archive.","ATLAS DIRECTORY");render();$("dialog-title").focus({preventScroll:true});}
function openNetwork(id){rememberView();mode="network";activeWorld=null;tab="network";query="";networkFocus=id&&N.has(id)?id:"xks";networkFilter="all";showDialog("Knowledge nexus","Every edge has a claim, source and evidence category. Graph paths are not live data connections.","EVIDENCE GRAPH · "+D.edges.length+" RELATIONSHIPS");render();$("dialog-title").focus({preventScroll:true});}
function openAllChallenges(){rememberView();mode="challenges";activeWorld=null;tab="challenges";query="";showDialog("Evidence challenges","Choose the answer supported by public records. Correct answers earn 25 points; retries are unlimited.","RESEARCH MASTERY");render();$("dialog-title").focus({preventScroll:true});}
function openEntity(id){const n=N.get(id);if(!n)return;rememberView();selectionEntity=id;mode="entity";activeWorld=null;tab="entity";setState("read",id);showDialog(n.label,n.kind+" · public research record","ENTITY RECORD");render();$("dialog-title").focus({preventScroll:true});}
function render(){if(mode==="world"){const w=worldBy(activeWorld);makeTabs([["brief","Briefing"],["records","Entity records"],["relationships","Relationships"],["sources","References"],...(w.id==="evidence"?[["images","Visual archive"]]:[]),["claims","Infographic claims"],["challenges","Challenges"]]);$("next-world").hidden=false;$("next-world").setAttribute("aria-label","Next world: "+M.worlds[(M.worlds.indexOf(w)+1)%M.worlds.length].name);
 if(tab==="brief"){body.innerHTML='<div class="game-brief">'+(B[w.section]||"")+'</div><p><a class="outline" href="research.html#'+w.section+'">Read full dossier section ↗</a></p>';}
 else if(tab==="records")renderRecords(w.entities);
 else if(tab==="relationships")renderEdgeList(D.edges.filter(e=>w.entities.includes(e.source)||w.entities.includes(e.target)));
 else if(tab==="sources")renderSourceList(w.sourceIds);
 else if(tab==="images")renderImages();
 else if(tab==="claims")renderClaims();
 else if(tab==="challenges")renderQuiz(w.id);
 $("dialog-foot").textContent=M.quiz.filter(q=>q.world===w.id&&state.solved.includes(q.id)).length+" / "+M.quiz.filter(q=>q.world===w.id).length+" challenges verified";
 }else if(mode==="directory"){makeTabs([["worlds","Destinations"],["records","All entities"],["sources","All sources"],["images","Visual archive"],["claims","Infographic claims"]]);$("next-world").hidden=true;$("dialog-foot").textContent=D.nodes.length+" public entities · "+D.sources.length+" cited references";
 if(tab==="worlds"){body.innerHTML='<h3 class="panel-title">Choose a destination</h3><div class="record-grid destination-grid">'+M.worlds.map(w=>'<article class="record-card world-directory-card"><span class="pill" style="color:'+w.color+'">'+esc(w.short)+'</span><h3>'+esc(w.name)+'</h3>'+worldEntry(w.id,false,w.id==="evidence"?"images":"brief")+'<p>'+esc(w.desc)+'</p></article>').join("")+'</div>'}
 else if(tab==="records")renderRecords(D.nodes.map(n=>n.id));
 else if(tab==="sources")renderSourceList(D.sources.map(s=>s.id));
 else if(tab==="claims")renderClaims();
 else renderImages();
 }else if(mode==="network"){makeTabs([["network","Interactive network"],["ledger","All relationships"]]);$("next-world").hidden=true;$("dialog-foot").textContent="No unsupported technical connectivity is inferred.";renderNetwork();}
 else if(mode==="challenges"){makeTabs([["challenges","All challenges"]]);$("next-world").hidden=true;$("dialog-foot").textContent=M.progress(state).solved+" of "+M.quiz.length+" answers verified";renderQuiz();}
 else if(mode==="entity"){makeTabs([["entity","Public record"]]);$("next-world").hidden=true;$("dialog-foot").textContent="Source-specific description, not operational attribution.";const n=N.get(selectionEntity);if(n)renderEntityDetail(n);}
 syncDock();body.scrollTop=0;}
let selectionEntity="";
function selectEntity(id){openEntity(id);}
function recordCard(n){return '<article class="record-card"><span class="pill">'+esc(n.kind)+'</span><h3>'+esc(n.label)+'</h3><div class="record-action"><button type="button" class="outline" data-entity="'+n.id+'">Inspect record ↗</button></div><p>'+esc(n.summary)+'</p><p class="limits"><strong>Evidence boundary:</strong> '+esc(n.limits)+'</p>'+refList(n.sources)+'</article>'}
function searchShell(title,desc,inputId,placeholder,opts=[],selectId="filter-type"){return '<h3 class="panel-title">'+esc(title)+'</h3><p class="panel-desc">'+esc(desc)+'</p><div class="research-search"><label>Search<input id="'+inputId+'" type="search" placeholder="'+esc(placeholder)+'" value="'+esc(query)+'"></label>'+(opts.length?'<label>Filter<select id="'+selectId+'">'+opts.map(x=>'<option value="'+esc(x[0])+'">'+esc(x[1])+'</option>').join("")+'</select></label>':"")+'</div><div id="result-count" class="search-result" role="status"></div><div id="result-area"></div>';}
function renderRecords(ids){
 const entries=ids.map(id=>N.get(id)).filter(Boolean),kinds=[...new Set(entries.map(n=>n.kind))].sort();
 body.innerHTML=searchShell("Entity records","Click a record for its direct relationships, citations and evidence boundary.","record-search","Company, agency, product, technology…",[["all","All categories"],...kinds.map(k=>[k,k])],"record-kind");
 function fill(){query=$("record-search").value;const q=query.toLowerCase().trim(),k=$("record-kind").value;const list=entries.filter(n=>(k==="all"||k===n.kind)&&[n.label,n.summary,n.limits,n.kind].join(" ").toLowerCase().includes(q));$("result-count").textContent=list.length+" of "+entries.length+" records";$("result-area").innerHTML='<div class="record-grid">'+list.map(recordCard).join("")+'</div>'+(!list.length?'<p>No matching records.</p>':"");}
 $("record-search").addEventListener("input",fill);$("record-kind").addEventListener("change",fill);fill();
}
function sourceRow(s){return '<article class="source-record"><span class="source-id">'+esc(s.id)+'</span><div><span class="pill">'+esc(s.kind)+'</span><h3>'+esc(s.title)+'</h3><p>'+esc(s.publisher)+' · '+esc(s.scope)+'</p></div><a class="outline" href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">Open source ↗</a></article>'}
function renderSourceList(ids){const entries=ids.map(id=>S.get(id)).filter(Boolean),kinds=[...new Set(entries.map(s=>s.kind))].sort();body.innerHTML=searchShell("Public reference library","Select a primary record, vendor disclosure or historical report to verify its scope.","ref-search","Publisher, claim, program…",[["all","All source types"],...kinds.map(k=>[k,k])],"ref-kind");function fill(){query=$("ref-search").value;let q=query.toLowerCase().trim(),kind=$("ref-kind").value;const list=entries.filter(s=>(kind==="all"||s.kind===kind)&&Object.values(s).join(" ").toLowerCase().includes(q));$("result-count").textContent=list.length+" of "+entries.length+" references";$("result-area").innerHTML=list.map(sourceRow).join("")||"<p>No matching references.</p>";}$("ref-search").addEventListener("input",fill);$("ref-kind").addEventListener("change",fill);fill();}
function edgeCard(e){return '<article class="edge-card"><div class="edge-title">'+entityBtn(e.source)+' <span>→ '+esc(e.relation)+' →</span> '+entityBtn(e.target)+' '+tag(e.status)+'</div><p>'+esc(e.description)+'</p>'+refList(e.sources)+'</article>';}
function renderEdgeList(edges){
 body.innerHTML=searchShell("Relationship ledger","Each relationship is independently scoped and cited. Conceptual links are not confirmed integrations.","edge-search","Company, program, claim…",[["all","All evidence types"],...["Documented","Historical","Vendor-reported","Conceptual"].map(k=>[k,k])],"edge-kind");
 function fill(){query=$("edge-search").value;const q=query.trim().toLowerCase(),k=$("edge-kind").value;const list=edges.filter(e=>(k==="all"||e.status===k)&&[N.get(e.source).label,N.get(e.target).label,e.description,e.relation].join(" ").toLowerCase().includes(q));$("result-count").textContent=list.length+" of "+edges.length+" relationships";$("result-area").innerHTML='<div class="ledger">'+list.map(edgeCard).join("")+'</div>'+(!list.length?"<p>No matching relationships.</p>":"");}
 $("edge-search").addEventListener("input",fill);$("edge-kind").addEventListener("change",fill);fill();
}
function renderEntityDetail(n){const es=D.edges.filter(e=>e.source===n.id||e.target===n.id);body.innerHTML=recordCard(n)+'<p><button class="primary" data-network="'+n.id+'">See in interactive graph ↗</button> <button class="outline" data-go="records">All entities</button></p><h3 class="panel-title">Direct relationships ('+es.length+')</h3><div class="ledger">'+es.map(edgeCard).join("")+'</div><h3 class="panel-title" style="margin-top:20px">Supporting references</h3>'+n.sources.map(id=>sourceRow(S.get(id))).join("");}
function renderNetwork(){
 if(tab==="ledger"){renderEdgeList(D.edges);return;}
 const options=D.nodes.slice().sort((a,b)=>a.label.localeCompare(b.label)).map(n=>'<option value="'+n.id+'" '+(networkFocus===n.id?"selected":"")+'>'+esc(n.label)+'</option>').join("");
 body.innerHTML='<h3 class="panel-title">Direct-evidence network</h3><p class="panel-desc">Choose any entity. Its one-hop neighbors and the precise cited relationships appear in the interactive network. A connected path is evidence context, not a system topology.</p><div class="research-search"><label>Center entity<select id="network-picker">'+options+'</select></label><label>Evidence type<select id="network-type">'+["all","Documented","Historical","Vendor-reported","Conceptual"].map(k=>'<option '+(k===networkFilter?"selected":"")+' value="'+k+'">'+(k==="all"?"All evidence":k)+'</option>').join("")+'</select></label></div><div id="network-view"></div><div id="network-edges"></div><p><a class="outline" href="research.html#graph">Full 47-node graph and ledger ↗</a></p>';
 function fill(){
  networkFocus=$("network-picker").value;networkFilter=$("network-type").value;
  const es=D.edges.filter(e=>(e.source===networkFocus||e.target===networkFocus)&&(networkFilter==="all"||networkFilter===e.status));
  const ids=[...new Set(es.map(e=>e.source===networkFocus?e.target:e.source))];
  const W=820,H=Math.max(310,ids.length>8?420:340),cx=W/2,cy=H/2,rx=280,ry=H*.34;
  const pos=new Map([[networkFocus,[cx,cy]]]);ids.forEach((id,i)=>{const angle=i*2*Math.PI/ids.length-Math.PI/2;pos.set(id,[cx+rx*Math.cos(angle),cy+ry*Math.sin(angle)]);});
  function graphNode(id,p,isFocus){const n=N.get(id),label=n.label.length>26?n.label.slice(0,23)+"…":n.label;return '<g class="network-node" data-network-node="'+id+'" tabindex="0" role="button" aria-label="Focus on '+esc(n.label)+'" transform="translate('+p[0]+' '+p[1]+')"><title>'+esc(n.label)+'</title><rect x="-82" y="-16" width="164" height="32" rx="7" fill="'+(isFocus?"#23516c":"#13283f")+'" stroke="'+(isFocus?"#a2f4ff":"#6c9bbf")+'"/><text x="0" y="4" text-anchor="middle">'+esc(label)+'</text></g>';}
  const lines=es.map(e=>{const a=pos.get(e.source),b=pos.get(e.target);return '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+(e.status==="Conceptual"?"#efbb80":e.status==="Historical"?"#c4a6ff":"#7eaccf")+'" stroke-width="2" '+(e.status==="Conceptual"?'stroke-dasharray="6 5"':"")+'><title>'+esc(e.relation+' · '+e.status)+'</title></line>'}).join("");
  $("network-view").innerHTML='<svg role="group" aria-label="Direct evidence neighbors for '+esc(N.get(networkFocus).label)+'" class="network-micro" viewBox="0 0 '+W+' '+H+'">'+lines+ids.map(id=>graphNode(id,pos.get(id),false)).join("")+graphNode(networkFocus,pos.get(networkFocus),true)+'</svg><p class="panel-desc">'+ids.length+' neighbors · '+es.length+' attributed edges. Dashed = conceptual.</p>';
  $("network-edges").innerHTML=recordCard(N.get(networkFocus))+'<h3 class="panel-title" style="margin-top:15px">Direct relationships</h3><div class="ledger">'+es.map(edgeCard).join("")+'</div>';
 }
 $("network-picker").value=networkFocus;$("network-type").value=networkFilter;$("network-picker").addEventListener("change",fill);$("network-type").addEventListener("change",fill);fill();
}
function renderClaims(){
 const claims=window.ORBIT_CLAIMS||[],topics=[...new Set(claims.map(c=>c.topic))];
 body.innerHTML=searchShell("Infographic claim index","Review every major panel in both graphics, with source-specific explanations, vendor specifications and clear qualifications for unverified estimates or attribution.","claim-search","BLACKTHROAT, 32 GHz, contractor, dates…",[["all","All infographic topics"],...topics.map(t=>[t,t])],"claim-topic");
 function fill(){
  query=$("claim-search").value;const q=query.trim().toLowerCase(),topic=$("claim-topic").value;
  const list=claims.filter(c=>(topic==="all"||c.topic===topic)&&[c.id,c.title,c.body,c.status,c.topic].join(" ").toLowerCase().includes(q));
  $("result-count").textContent=list.length+" of "+claims.length+" reviewed claims";
  $("result-area").innerHTML='<div class="record-grid claim-grid">'+list.map(c=>'<article class="record-card claim-card"><div class="claim-kicker"><span>'+esc(c.id)+' · '+esc(c.topic)+'</span><span class="pill '+(c.status.startsWith("Unverified")||c.status.startsWith("Unsupported")||c.status==="Not established"||c.status==="Conceptual"?"concept":c.status==="Vendor-reported"?"vendor":"doc")+'">'+esc(c.status)+'</span></div><h3>'+esc(c.title)+'</h3>'+worldEntry(c.world,true)+'<p>'+esc(c.body)+'</p>'+refList(c.refs)+(c.entities?'<div class="claim-entities">'+c.entities.map(id=>'<button class="outline" data-entity="'+id+'">'+esc(N.get(id).label)+'</button>').join("")+'</div>':"")+'</article>').join("")+'</div>'+(!list.length?"<p>No matching claims.</p>":"");
 }
 $("claim-search").addEventListener("input",fill);$("claim-topic").addEventListener("change",fill);fill();
}
function renderQuiz(world){const items=world?M.quiz.filter(q=>q.world===world):M.quiz;body.innerHTML='<h3 class="panel-title">Test the evidence</h3><p class="panel-desc">Select a supported answer. Earn 25 points on the first correct response to each question. Incorrect choices do not reduce points.</p>'+items.map(q=>{const isSolved=state.solved.includes(q.id),f=feedback[q.id];return '<article class="quiz-card '+(isSolved?"solved":"")+'" id="quiz-'+q.id+'"><span class="pill '+(isSolved?"doc":"")+'">'+(isSolved?"VERIFIED · +25 POINTS":esc(worldBy(q.world).short))+'</span><h3>'+esc(q.q)+'</h3><div class="quiz-options">'+q.opts.map((o,i)=>'<button data-question="'+q.id+'" data-answer="'+i+'" '+(isSolved?"disabled":"")+' class="'+(isSolved&&q.answer===i?"correct":f===i&&f!==q.answer?"wrong":"")+'">'+esc(o)+'</button>').join("")+'</div><div class="quiz-feedback" role="status">'+(isSolved?"Correct. "+esc(q.why)+refList(q.refs):f!==undefined?"Not supported by this record. Review the source, then retry."+refList(q.refs):"")+'</div></article>';}).join("");}
const art=[
{file:"Sigint1.webp",png:"overview.png",name:"Technology comparison",alt:"Original comparison of satellite SIGINT, Direct RF and directed energy. Includes conceptual and unverified claims.",areas:[
["SIGINT",.8,19,26.4,10.5,"signals","Supported concept","SIGINT is intelligence derived from electronic signals, a passive collection mission in this comparison.",["S01","S12"]],
["Direct RF",28,19,24,10.5,"radio","Supported concept","Direct RF is a receiver/transceiver architecture, not a directed-energy weapon.",["S08"]],
["Directed energy",52.5,19,24.7,10.5,"energy","Supported concept","GAO distinguishes active high-energy laser and high-power microwave technologies from passive collection.",["S05"]],
["Contractors",78,15,21,68,"industry","Scope varies","Separate vendor disclosures and named records support individual capability claims, not a shared system or hidden deployment.",["S09","S10","S11","S12","S13","S17","S21","S22"]],
["BLACKTHROAT",.7,59,32,23.5,"radio","Qualification required","The December 7 manufacturer announcement and December 17 sponsored article describe a product, not orbital launch or qualification. Advertised specifications include Agilex 9, up to four 64 GSps converters, 10-bit A/D and D/A, 100 MHz–40 GHz coverage, and up to 32 GHz instantaneous bandwidth in single-channel mode. The multichannel configuration is separately described as 6.4 GHz per channel.",["S08","S33","S34"]],
["Cost and timeline",33,59,22,23.5,"evidence","Unverified estimate","The displayed estimates (12–18 satellites, 4–7 years, $300 million–$1.5 billion and a 2–3 satellite demonstrator in approximately 24 months) are not verified program-specific figures in the reviewed evidence.",["S06"]],
["Concept illustration",42,30,35,29,"evidence","Concept only","The artwork illustrates separate functional categories, not an established operational data or weapon connection.",["S01","S05"]],
["Engineering constraints",55.7,59,21.5,23.5,"energy","General distinction","Power, thermal management and platform integration matter to active systems. No particular combined satellite is established.",["S05","S06"]]
]},
{file:"Sigint2.webp",png:"infographic.png",name:"Extended reference graphic",alt:"Original extended infographic; speculative individual-targeting and location claims are unsupported.",areas:[
["SIGINT",.7,14.2,26,8.9,"signals","Supported concept","Passive signals intelligence is distinct from emitting energy.",["S01","S12"]],
["Direct RF",27.5,14.2,25.5,8.9,"radio","Supported concept","This is a receiver/transceiver architecture, not a weapon classification.",["S08"]],
["Directed energy",53.5,14.2,24,8.9,"energy","Supported concept","Directed energy describes active energy systems, including HEL and HPM.",["S05"]],
["Contractor claims",78,10,21.6,53.7,"industry","Scope varies","Refer to individual public product or mission records; the artwork does not prove a combined deployment by these vendors.",["S09","S10","S13","S14","S20"]],
["BLACKTHROAT",.7,43.9,32.2,20.3,"radio","Qualification required","A product announcement is not an orbital launch. The manufacturer reports the Agilex 9 platform, 64 GSps converters at 10 bits, 100 MHz–40 GHz frequency coverage and 32 GHz instantaneous bandwidth in single-channel mode. Other configurations have different bandwidth; see the detailed claim index. No personal exposure or orbital operation is established.",["S08","S33","S34"]],
["Cost and timeline",33,43.9,21.8,20.3,"evidence","Unverified estimate","The displayed 12–18 satellites, 4–7 years, $300 million–$1.5 billion and approximately 24-month demonstrator estimates are unverified artwork values, not a named contract or program schedule.",["S06"]],
["Generic connection diagram",42,23.7,34.8,19.7,"evidence","Concept only","A functional illustration is not proof of a particular spacecraft, data feed, or system interface.",["S01","S05"]],
["Speculative location & targeting section",.5,64.8,99,24,"evidence","Unsupported attribution","This section is retained as supplied artwork, not a factual finding. No reviewed public record establishes personal directed-energy exposure from these locations or contractors. Geographic proximity, equipment capability and graph links cannot establish what caused an individual's experience.",["S29"]]
]}];
function renderImages(){
 const a=art[imageIndex],file=imageFormat==="png"?a.png:a.file;
 body.innerHTML='<h3 class="panel-title">Interactive visual archive</h3><p class="panel-desc">Both full-resolution original PNGs and both submitted WebP copies are bundled. PNG is the default. Select an outlined panel to see its evidence status, sources and related world, or browse the complete claim index.</p><div class="image-switch">'+art.map((x,i)=>'<button class="outline '+(i===imageIndex?"active":"")+'" data-image="'+i+'">'+esc(x.name)+'</button>').join("")+'</div><div class="format-row"><span>Image format</span><button class="outline '+(imageFormat==="png"?"active":"")+'" data-format="png" aria-pressed="'+(imageFormat==="png")+'">Original PNG</button><button class="outline '+(imageFormat==="webp"?"active":"")+'" data-format="webp" aria-pressed="'+(imageFormat==="webp")+'">Submitted WebP</button><button class="outline" data-tab="claims">View 23 reviewed claims ↗</button></div><div class="image-warning">'+(imageIndex===1?"This graphic includes unsupported location-based individual-targeting claims. The relevant hotspot opens the evidence correction, not a targeting map.":"Original artwork: cost, schedule, integration and specific equipment claims must be checked against cited sources.")+'</div><div class="visual-workspace"><div class="visual-art"><div class="hotspot-image"><img src="assets/'+file+'" alt="'+esc(a.alt)+'" width="1536" height="1024">'+a.areas.map((h,i)=>'<button class="hotspot '+(h[6].includes("Unverified")||h[6].includes("Unsupported")||h[6].includes("Qualification")?"suspect":"")+'" data-hotspot="'+i+'" style="left:'+h[1]+'%;top:'+h[2]+'%;width:'+h[3]+'%;height:'+h[4]+'%" aria-label="Inspect '+esc(h[0])+'"><span>'+(i+1)+'</span></button>').join("")+'</div><div class="hotspot-list">'+a.areas.map((h,i)=>'<button data-hotspot="'+i+'">'+(i+1)+'. '+esc(h[0])+'</button>').join("")+'</div></div><div id="hotspot-detail" class="hotspot-detail" tabindex="-1" aria-live="polite"></div></div><div class="image-downloads"><a class="outline" href="assets/'+a.png+'" target="_blank" rel="noopener">Open full-size PNG ↗</a><a class="outline" href="assets/'+a.png+'" download>Download original PNG ↓</a><a class="outline" href="assets/'+a.file+'" download>Download submitted WebP ↓</a><a class="outline" href="research.html#evidence">Full claim audit ↗</a></div>';renderHotspot(hotspotIndex);
}
function renderHotspot(i){let a=art[imageIndex],h=a.areas[i];if(!h)return;hotspotIndex=i;body.querySelectorAll("[data-hotspot]").forEach(b=>b.classList.toggle("active",Number(b.dataset.hotspot)===i));$("hotspot-detail").innerHTML='<span class="pill '+(h[6].includes("Supported")?"doc":"concept")+'">'+esc(h[6])+'</span><h3>'+esc(h[0])+'</h3>'+worldEntry(h[5],true)+'<p>'+esc(h[7])+'</p>'+refList(h[8]);}
function navigateTab(t){if(t===tab)return;rememberView();tab=t;query="";render();tabs.querySelector?.("[data-tab=\""+t+"\"]")?.focus({preventScroll:true});}
$("close-dialog").addEventListener("click",()=>dialog.close());
dialog.addEventListener("close",()=>{history.length=0;document.body?.classList.remove("explorer-open");try{(lastFocus?.isConnected===false?$("enter-world"):lastFocus)?.focus({preventScroll:true})}catch{}});
$("dialog-back").addEventListener("click",goBack);
$("dialog-worlds").addEventListener("click",()=>openDirectory());
jump.addEventListener("change",()=>$("jump-world").setAttribute("aria-label","Enter world: "+worldBy(jump.value).name));
$("jump-world").addEventListener("click",()=>openWorld(jump.value));
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
$("next-world").addEventListener("click",()=>{const index=M.worlds.findIndex(w=>w.id===activeWorld);openWorld(M.worlds[(index+1)%M.worlds.length].id)});
$("enter-world").addEventListener("click",()=>openWorld(selection));
$("open-directory").addEventListener("click",()=>openDirectory());
$("open-entities").addEventListener("click",()=>openDirectory("records"));
$("open-sources").addEventListener("click",()=>openDirectory("sources"));
$("open-network").addEventListener("click",()=>openNetwork());
$("open-images").addEventListener("click",()=>openWorld("evidence","images"));
$("challenge-view").addEventListener("click",openAllChallenges);
$("reset-progress").addEventListener("click",()=>{if(confirm("Reset your local exploration and challenge progress?")){state=M.empty();feedback={};save();updateHUD();if(dialog.open)render();}});
document.addEventListener("click",e=>{
 const t=e.target.closest("[data-world],[data-tab],[data-entity],[data-network],[data-network-node],[data-go],[data-question],[data-image],[data-hotspot],[data-format]");if(!t)return;
 if(t.dataset.world){openWorld(t.dataset.world,t.dataset.openTab);return;}
 if(t.dataset.tab){navigateTab(t.dataset.tab);return;}
 if(t.dataset.entity){selectEntity(t.dataset.entity);return;}
 if(t.dataset.network){openNetwork(t.dataset.network);return;}
 if(t.dataset.networkNode){networkFocus=t.dataset.networkNode;renderNetwork();return;}
 if(t.dataset.go){openDirectory(t.dataset.go);return;}
 if(t.dataset.question){const q=M.quiz.find(q=>q.id===t.dataset.question);if(!q)return;const i=Number(t.dataset.answer);feedback[q.id]=i;const scroll=body.scrollTop;if(i===q.answer){setState("solve",q.id);playChime(true)}renderQuiz(mode==="world"?activeWorld:undefined);body.scrollTop=scroll;if(mode==="challenges")$("dialog-foot").textContent=M.progress(state).solved+" of "+M.quiz.length+" answers verified";return;}
 if(t.dataset.image!==undefined){imageIndex=Number(t.dataset.image);hotspotIndex=0;renderImages();body.querySelector?.('[data-image="'+imageIndex+'"]')?.focus({preventScroll:true});return;}
 if(t.dataset.format!==undefined){imageFormat=t.dataset.format==="webp"?"webp":"png";renderImages();body.querySelector?.('[data-format="'+imageFormat+'"]')?.focus({preventScroll:true});return;}
 if(t.dataset.hotspot!==undefined){renderHotspot(Number(t.dataset.hotspot));const detail=$("hotspot-detail"),action=detail?.querySelector?.(".orbit-enter-button")||detail;action?.focus({preventScroll:true});action?.scrollIntoView?.({block:"nearest",inline:"nearest",behavior:"auto"});}
});
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.closest("[data-network-node]")){e.preventDefault();networkFocus=e.target.closest("[data-network-node]").dataset.networkNode;renderNetwork();}});

/* Native Canvas simulated orbital environment. All positions are fictional UI coordinates. */
const canvas=$("cosmos"),screen=$("map-screen"),ctx=canvas.getContext("2d"),tip=$("canvas-label");
let w=800,h=500,dpr=1,angle=0,tilt=.67,zoom=1,phase=0,drag=null,hover=null,lastFrame=0,positions=[],raf=0;
const motionPref=window.matchMedia("(prefers-reduced-motion: reduce)");
let paused=motionPref.matches;
let seed=22439;const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
const stars=Array.from({length:360},()=>({x:random(),y:random(),r:.25+random()*1.2,a:.12+random()*.65,p:random()*7}));
function draw(){
 if(!ctx)return;
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 const cx=w/2,cy=h*.52,base=Math.min(w*.48,h*.54)*zoom;
 let g=ctx.createRadialGradient(cx,cy,10,cx,cy,Math.max(w,h)*.67);g.addColorStop(0,"#173452");g.addColorStop(.38,"#0a1d36");g.addColorStop(.82,"#06101f");g.addColorStop(1,"#030913");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 // Layered open-space starfield.
 stars.forEach(s=>{const alpha=Math.max(.08,s.a*(.86+.14*Math.sin(phase*1.3+s.p)));ctx.fillStyle="rgba(185,221,255,"+alpha+")";ctx.beginPath();ctx.arc(s.x*w,s.y*h,s.r,0,Math.PI*2);ctx.fill();});
 // Circular coordinate guidance, not real astronomical data.
 ctx.save();ctx.translate(cx,cy);ctx.rotate(-.12);
 for(let orbit=1;orbit<=3;orbit++){const r=base*[0,.39,.67,.94][orbit];ctx.strokeStyle=orbit===3?"#6392ba65":"#527da169";ctx.lineWidth=1;ctx.setLineDash(orbit===1?[3,5]:[]);ctx.beginPath();ctx.ellipse(0,0,r,r*tilt,0,0,Math.PI*2);ctx.stroke();}ctx.setLineDash([]);
 ctx.strokeStyle="#7ca8ce3b";ctx.beginPath();ctx.moveTo(-base,0);ctx.lineTo(base,0);ctx.moveTo(0,-base*tilt);ctx.lineTo(0,base*tilt);ctx.stroke();ctx.restore();
 const core=Math.max(22,Math.min(57,base*.20));g=ctx.createRadialGradient(cx-core*.27,cy-core*.32,1,cx,cy,core*1.7);g.addColorStop(0,"#e1fbff");g.addColorStop(.13,"#77dfff");g.addColorStop(.38,"#347ab8");g.addColorStop(.65,"#122c53");g.addColorStop(.83,"#0d213d");g.addColorStop(1,"#5e99ce00");ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,core*1.7,0,Math.PI*2);ctx.fill();
 ctx.save();ctx.fillStyle="#c0ebff";ctx.font="700 10px system-ui";ctx.textAlign="center";ctx.shadowColor="#060a14";ctx.shadowBlur=5;ctx.fillText("EVIDENCE CORE",cx,cy+core+19);ctx.restore();
 const points=M.worlds.map((world,i)=>{const r=base*[0,.39,.67,.94][world.orbit],a=world.phase+angle+phase*(.017+(4-world.orbit)*.007);const xx=r*Math.cos(a),yy=r*Math.sin(a)*tilt;const x=cx+xx*Math.cos(-.12)-yy*Math.sin(-.12),y=cy+xx*Math.sin(-.12)+yy*Math.cos(-.12);const depth=(Math.sin(a)+1)/2;return {world,x,y,depth,r:Math.max(10,Math.min(37,world.size*base/260*(.77+depth*.28)))}});
 positions=points;points.sort((a,b)=>a.depth-b.depth);
 for(const p of points){const {world,x,y,r}=p,focus=world.id===selection||world.id===hover,c=world.color;ctx.save();ctx.shadowColor=c;ctx.shadowBlur=focus?24:11;
 let planet=ctx.createRadialGradient(x-r*.35,y-r*.38,r*.03,x,y,r);planet.addColorStop(0,"#f4fbff");planet.addColorStop(.16,c);planet.addColorStop(.55,c+"a9");planet.addColorStop(.83,"#203650");planet.addColorStop(1,"#0a1428");ctx.fillStyle=planet;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
 ctx.strokeStyle=c+(focus?"ff":"b0");ctx.lineWidth=focus?1.8:1;ctx.beginPath();ctx.arc(x,y,r+.5,0,Math.PI*2);ctx.stroke();
 // Geological / optical banding is decorative and unique to each UI sector.
 ctx.save();ctx.beginPath();ctx.arc(x,y,r-.5,0,Math.PI*2);ctx.clip();ctx.strokeStyle=c+"48";ctx.lineWidth=1.2;for(let j=-2;j<=2;j++){ctx.beginPath();ctx.ellipse(x,y+j*r*.25,r*1.08,r*.35,-.45,0,Math.PI*2);ctx.stroke();}ctx.restore();
 if(world.id==="energy"||world.id==="graph"){ctx.strokeStyle=c+"9a";ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(x,y,r*1.55,r*.45,-.38,0,Math.PI*2);ctx.stroke();}
 if(focus){ctx.strokeStyle=c;ctx.lineWidth=1;ctx.setLineDash([3,4]);ctx.beginPath();ctx.arc(x,y,r+8,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);}
 if(M.completeWorld(world.id,state)){ctx.fillStyle="#8ef4cc";ctx.beginPath();ctx.arc(x+r*.65,y-r*.65,4.5,0,Math.PI*2);ctx.fill();}
 ctx.restore();}
 // Labels are prioritized and overlap-tested, with selected/hover worlds always labeled.
 const occupied=[];const priority=points.slice().sort((a,b)=>Number(b.world.id===selection||b.world.id===hover)-Number(a.world.id===selection||a.world.id===hover)||b.depth-a.depth);
 ctx.font="700 "+(w<560?9:11)+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
 for(const p of priority){const focus=p.world.id===selection||p.world.id===hover;if(w<480&&!focus)continue;const text=p.world.short,tw=ctx.measureText(text).width+14,lx=p.x-tw/2,ly=p.y+p.r+9,rect={x:lx,y:ly,w:tw,h:18};
 if(lx<4||lx+tw>w-4||ly+18>h-25)continue;if(!focus&&occupied.some(b=>!(rect.x+rect.w<b.x||rect.x>b.x+b.w||rect.y+rect.h<b.y||rect.y>b.y+b.h)))continue;
 occupied.push(rect);ctx.fillStyle="#081728dc";ctx.fillRect(lx,ly,tw,18);ctx.strokeStyle=p.world.color+"85";ctx.strokeRect(lx,ly,tw,18);ctx.fillStyle=focus?"#f6fdff":"#c7dded";ctx.fillText(text,p.x,ly+9);}
}
function resize(){const r=screen.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);draw()}
function frame(now){if(!paused){let dt=lastFrame?Math.min(.05,(now-lastFrame)/1000):0;phase+=dt;draw()}lastFrame=now;raf=requestAnimationFrame(frame)}
function hit(x,y){return positions.slice().sort((a,b)=>b.depth-a.depth).find(p=>Math.hypot(x-p.x,y-p.y)<=p.r+10);}
function local(e){const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}
canvas.addEventListener("pointerdown",e=>{const p=local(e);drag={x:p.x,y:p.y,lastX:p.x,lastY:p.y,moved:false};canvas.setPointerCapture(e.pointerId);canvas.classList.add("dragging");});
canvas.addEventListener("pointermove",e=>{const p=local(e);if(drag){const dx=p.x-drag.lastX,dy=p.y-drag.lastY;if(Math.hypot(p.x-drag.x,p.y-drag.y)>5)drag.moved=true;if(drag.moved){angle+=dx*.007;tilt=Math.min(.95,Math.max(.34,tilt+dy*.002));drag.lastX=p.x;drag.lastY=p.y;draw();}return;}const q=hit(p.x,p.y);hover=q?.world.id||null;canvas.style.cursor=q?"pointer":"grab";draw();});
canvas.addEventListener("pointerup",e=>{const p=local(e);if(drag&&!drag.moved){const q=hit(p.x,p.y);if(q)openWorld(q.world.id);}drag=null;canvas.classList.remove("dragging");});
canvas.addEventListener("pointercancel",()=>{drag=null;canvas.classList.remove("dragging")});
canvas.addEventListener("pointerleave",()=>{hover=null;draw()});
canvas.addEventListener("wheel",e=>{e.preventDefault();zoom=Math.min(1.55,Math.max(.62,zoom*Math.exp(-e.deltaY*.001)));draw()},{passive:false});
$("rotate-left").addEventListener("click",()=>{angle-=.3;draw()});$("rotate-right").addEventListener("click",()=>{angle+=.3;draw()});$("zoom-in").addEventListener("click",()=>{zoom=Math.min(1.55,zoom+.12);draw()});$("zoom-out").addEventListener("click",()=>{zoom=Math.max(.62,zoom-.12);draw()});$("reset-camera").addEventListener("click",()=>{angle=0;tilt=.67;zoom=1;phase=0;draw()});
function motionLabel(){$("motion-toggle").setAttribute("aria-pressed",String(paused));$("motion-toggle").innerHTML=paused?'▶ <span>Resume</span>':'Ⅱ <span>Pause</span>';}
$("motion-toggle").addEventListener("click",()=>{paused=!paused;motionLabel();draw()});motionLabel();
function playChime(success){window.OrbitAudio?.playEffect(success);}
if(window.ResizeObserver)new ResizeObserver(resize).observe(screen);else window.addEventListener("resize",resize);
updateHUD();resize();raf=requestAnimationFrame(frame);
})();
