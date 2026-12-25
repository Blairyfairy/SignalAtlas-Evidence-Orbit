"use strict";
(() => {
 const D=window.ATLAS, $=id=>document.getElementById(id);
 const byId=new Map(D.nodes.map(n=>[n.id,n])), bySource=new Map(D.sources.map(s=>[s.id,s]));
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const color={Technology:"#80dff7",Agency:"#8fb3ff",Program:"#c8afff",Product:"#c8afff",Contractor:"#8bf0cd",Research:"#a9d8a4",Software:"#ffce81",Oversight:"#ff9e9e"};
 const topic={
 lockheed:["Space","Directed energy","Graph data"],northrop:["Space"],rtx:["Directed energy"],l3:["Electronic warfare","SIGINT / RF"],bae:["SIGINT / RF"],boeing:["Space","Directed energy"],ga:["Directed energy"],leidos:["Directed energy"],epirus:["Directed energy"],annapolis:["SIGINT / RF","Electronic warfare"],hawkeye:["Space","SIGINT / RF"],gd:["SIGINT / RF"],gdl:["Directed energy"],kodiak:["Directed energy"],booz:["SIGINT / RF"],aero:["Space","Research"]
 };
 const refs=s=>'<div class="refs">'+s.map(id=>'<a href="#source-'+esc(id)+'" title="'+esc(bySource.get(id)?.title)+'">'+esc(id)+'</a>').join("")+'</div>';
 const statusTag=s=>'<span class="tag '+({"Documented":"cyan","Historical":"violet","Vendor-reported":"blue","Conceptual":"amber"}[s]||"blue")+'">'+esc(s)+'</span>';
 const entityButton=id=>'<button type="button" class="linklike" data-entity="'+esc(id)+'">'+esc(byId.get(id).label)+'</button>';
 const entityCard=(n,topics=[])=>'<article class="card"><span class="tag '+(n.kind==="Agency"?"blue":n.kind==="Oversight"?"violet":"cyan")+'">'+esc(n.kind)+'</span><h3>'+entityButton(n.id)+'</h3>'+ (topics.length?'<div class="topics">'+topics.map(t=>'<span>'+esc(t)+'</span>').join("")+'</div>':"")+'<p>'+esc(n.summary)+'</p><p class="limits"><strong>Evidence boundary:</strong> '+esc(n.limits)+'</p>'+refs(n.sources)+'</article>';
 $("stat-nodes").textContent=D.nodes.length;$("stat-edges").textContent=D.edges.length;$("stat-sources").textContent=D.sources.length;
 $("agency-cards").innerHTML=D.nodes.filter(n => (n.kind==="Agency" || n.kind==="Oversight") && !["nasa","army"].includes(n.id)).map(n=>entityCard(n)).join("");
 const companies=D.nodes.filter(n=>n.kind==="Contractor"||n.id==="aero");
 function renderCompanies(){const q=$("company-search").value.trim().toLowerCase(),f=$("company-filter").value; const list=companies.filter(n=> (f==="all"||(topic[n.id]||[]).includes(f))&&[n.label,n.summary,n.limits,...topic[n.id]||[]].join(" ").toLowerCase().includes(q));$("company-count").textContent=list.length+" of "+companies.length+" organizations";$("companies").innerHTML=list.length?list.map(n=>entityCard(n,topic[n.id])).join(""):'<p class="muted">No matching organizations. Try another search or topic.</p>';}
 $("company-search").addEventListener("input",renderCompanies);$("company-filter").addEventListener("change",renderCompanies);renderCompanies();
 function option(value,label=value){const e=document.createElement("option");e.value=value;e.textContent=label;return e;}
 [...new Set(D.sources.map(s=>s.kind))].sort().forEach(k=>$("source-filter").append(option(k)));
 function renderSources(){const q=$("source-search").value.trim().toLowerCase(),f=$("source-filter").value;const filtered=D.sources.filter(s=>(f==="all"||f===s.kind)&&Object.values(s).join(" ").toLowerCase().includes(q));$("source-count").textContent=filtered.length+" of "+D.sources.length+" references";$("source-list").innerHTML=filtered.map(s=>'<article class="source-row" id="source-'+esc(s.id)+'"><span class="sid">'+esc(s.id)+'</span><div><span class="publisher">'+esc(s.publisher)+' · '+esc(s.kind)+'</span><h3>'+esc(s.title)+'</h3><p>'+esc(s.scope)+'</p></div><a class="btn secondary" href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">Open source ↗</a></article>').join("")||'<p class="muted">No matching references.</p>';}
 $("source-search").addEventListener("input",renderSources);$("source-filter").addEventListener("change",renderSources);renderSources();
 if(typeof location!=="undefined" && location.hash.startsWith("#source-")){requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());}
 const kinds=[...new Set(D.nodes.map(n=>n.kind))].sort();
 kinds.forEach(k=>$("graph-kind").append(option(k)));
 D.nodes.slice().sort((a,b)=>a.label.localeCompare(b.label)).forEach(n=>$("entity-picker").append(option(n.id,n.label)));
 $("legend").innerHTML=kinds.map(k=>'<span><i style="background:'+color[k]+'"></i>'+esc(k)+'</span>').join("")+'<span><i style="border-radius:0;background:#e2ad67;height:2px;width:14px"></i>Dashed: conceptual</span>';
 let selected="",zoom=1; const svg=$("network"), ns="http://www.w3.org/2000/svg";
 const columns=[["Technology"],["Agency","Oversight"],["Program","Product","Software","Research"],["Contractor"]];
 let positions=new Map();
 function svgEl(tag,attrs={},txt){const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,String(v)));if(txt!==undefined)e.textContent=txt;return e;}
 function wrap(s,max=22){const words=s.split(" "),lines=[""];for(const w of words){let last=lines.length-1;if(lines[last]&&(lines[last]+" "+w).length>max){lines.push(w)}else{lines[last]+=(lines[last]?" ":"")+w}}return lines;}
 function layout(nsList){positions=new Map();let maxRows=0;columns.forEach((ks,i)=>{const list=nsList.filter(n=>ks.includes(n.kind));maxRows=Math.max(maxRows,list.length);list.forEach((n,j)=>positions.set(n.id,{x:155+i*290,y:70+j*56}));});return Math.max(350,70+maxRows*56);}
 function graphData(){
  const query=$("graph-search").value.trim().toLowerCase(),kind=$("graph-kind").value,status=$("graph-status").value;
  let es=D.edges.filter(e=>status==="all"||e.status===status), matching=D.nodes.filter(n=>(kind==="all"||kind===n.kind)&&(!query||[n.label,n.kind,n.summary].join(" ").toLowerCase().includes(query)));
  let ids=new Set(matching.map(n=>n.id));
  // Search shows matching entities and immediate evidence-linked context.
  if(query||kind!=="all"){es.forEach(e=>{if(matching.some(n=>n.id===e.source||n.id===e.target)){ids.add(e.source);ids.add(e.target)}})}
  if(status!=="all"){let connected=new Set(es.flatMap(e=>[e.source,e.target]));ids=new Set([...ids].filter(n=>connected.has(n)));}
  if(selected&&$("neighbors").checked){const focus=new Set([selected]);es.forEach(e=>{if(e.source===selected)focus.add(e.target);if(e.target===selected)focus.add(e.source)});ids=new Set([...ids].filter(n=>focus.has(n)));}
  es=es.filter(e=>ids.has(e.source)&&ids.has(e.target));
  return {nodes:D.nodes.filter(n=>ids.has(n.id)),edges:es};
 }
 function renderGraph(){
  const g=graphData(),h=layout(g.nodes);svg.replaceChildren();svg.setAttribute("viewBox","0 0 1180 "+h);svg.style.width=(zoom*100)+"%";
  const names=["TECHNOLOGY","GOVERNMENT / OVERSIGHT","PROGRAMS / SOFTWARE / RESEARCH","CONTRACTORS"];
  columns.forEach((ks,i)=>{const x=155+i*290;svg.append(svgEl("text",{x,y:30,"text-anchor":"middle",class:"graph-col-label"},names[i]))});
  g.edges.forEach(e=>{const a=positions.get(e.source),b=positions.get(e.target);let d;if(a.x===b.x){const offset=46;d="M "+(a.x+105)+" "+a.y+" C "+(a.x+105+offset)+" "+a.y+", "+(b.x+105+offset)+" "+b.y+", "+(b.x+105)+" "+b.y;}else{const direction=b.x>a.x?1:-1,x1=a.x+direction*105,x2=b.x-direction*105;d="M "+x1+" "+a.y+" C "+((x1+x2)/2)+" "+a.y+", "+((x1+x2)/2)+" "+b.y+", "+x2+" "+b.y;}
   const p=svgEl("path",{d,fill:"none",class:"edge "+e.status.toLowerCase().replaceAll(" ","-")+((selected===e.source||selected===e.target)?" highlight":"")});p.append(svgEl("title",{},byId.get(e.source).label+" → "+e.relation+" → "+byId.get(e.target).label+" ("+e.status+")"));svg.append(p);
  });
  g.nodes.forEach(n=>{let p=positions.get(n.id);const group=svgEl("g",{class:"node"+(n.id===selected?" selected":""),tabindex:"0",role:"button","aria-label":"Inspect "+n.label,"aria-pressed":n.id===selected,transform:"translate("+p.x+" "+p.y+")"});group.append(svgEl("rect",{x:-105,y:-22,width:210,height:44,rx:8,stroke:color[n.kind]||"#88aaff"}));group.append(svgEl("circle",{cx:-88,cy:0,r:4,fill:color[n.kind]}));const lines=wrap(n.label,24).slice(0,2);const txt=svgEl("text",{x:-76,y:lines.length===1?4:-3});lines.forEach((l,i)=>txt.append(svgEl("tspan",{x:-76,dy:i?15:0},l)));group.append(txt);group.append(svgEl("title",{},n.summary));group.addEventListener("click",()=>selectEntity(n.id,false));group.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();selectEntity(n.id,false);}});svg.append(group);});
  if(!g.nodes.length)svg.append(svgEl("text",{x:590,y:160,"text-anchor":"middle",fill:"#bdd5ea","font-size":"22"},"No matching entities. Reset or broaden filters."));
  $("graph-count").textContent=g.nodes.length+" entities · "+g.edges.length+" relationships";
  $("relationship-rows").innerHTML=g.edges.map(e=>'<tr><td>'+entityButton(e.source)+'</td><td>'+esc(e.relation)+'<br><small class="muted">'+esc(e.description)+'</small></td><td>'+entityButton(e.target)+'</td><td>'+statusTag(e.status)+'</td><td>'+refs(e.sources)+'</td></tr>').join("")||'<tr><td colspan="5">No matching edges.</td></tr>';
 }
 function inspect(){
  const n=byId.get(selected);if(!n){$("inspector").innerHTML='<h3>Entity inspector</h3><p>Select a graph node or an item in the directory. Direct relationships and citations will appear here.</p><p>Start with '+entityButton("xks")+', '+entityButton("neo")+' or '+entityButton("sigint")+'.</p>';return;}
  const links=D.edges.filter(e=>e.source===n.id||e.target===n.id);
  $("inspector").innerHTML='<span class="tag blue">'+esc(n.kind)+'</span><h3>'+esc(n.label)+'</h3><p>'+esc(n.summary)+'</p><p><strong>Evidence boundary:</strong> '+esc(n.limits)+'</p>'+refs(n.sources)+'<h4>Direct relationships ('+links.length+')</h4>'+links.map(e=>{const forward=e.source===n.id,other=forward?e.target:e.source;return '<div class="connection">'+(forward?esc(e.relation)+' → ':'← '+esc(e.relation)+' ')+entityButton(other)+'<small>'+esc(e.description)+'</small>'+statusTag(e.status)+refs(e.sources)+'</div>'}).join("");
 }
 function selectEntity(id,scroll){if(!byId.has(id))return;selected=id;$("entity-picker").value=id;$("graph-search").value="";$("graph-kind").value="all";$("graph-status").value="all";renderGraph();inspect();if(scroll)document.getElementById("graph").scrollIntoView({behavior:"smooth"});}
 ["graph-search","graph-kind","graph-status","neighbors"].forEach(id=>$(id).addEventListener(id==="graph-search"?"input":"change",()=>{if(id==="graph-search"||id==="graph-kind"||id==="graph-status") {selected="";$("entity-picker").value="";inspect()}renderGraph()}));
 $("entity-picker").addEventListener("change",ev=>{if(ev.target.value)selectEntity(ev.target.value,false);else{selected="";renderGraph();inspect()}});
 $("graph-reset").addEventListener("click",()=>{selected="";zoom=1;$("graph-search").value="";$("graph-kind").value="all";$("graph-status").value="all";$("entity-picker").value="";$("neighbors").checked=true;renderGraph();inspect()});
 $("zoom-in").addEventListener("click",()=>{zoom=Math.min(2.5,zoom+.25);svg.style.width=(zoom*100)+"%"});
 $("zoom-out").addEventListener("click",()=>{zoom=Math.max(.65,zoom-.25);svg.style.width=(zoom*100)+"%"});
 $("zoom-fit").addEventListener("click",()=>{zoom=1;svg.style.width="100%"});
 document.addEventListener("click",ev=>{const b=ev.target.closest("[data-entity]");if(b){selectEntity(b.dataset.entity,!b.closest("#graph"));return;}const a=ev.target.closest('a[href^="#source-"]');if(a){const dest=a.getAttribute("href").slice(1);if(!document.getElementById(dest)){$("source-search").value="";$("source-filter").value="all";renderSources();}}});
 renderGraph();inspect();
})();
