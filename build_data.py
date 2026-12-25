from pathlib import Path
import json,csv
root=Path(__file__).resolve().parent
sources=[
("S01","NSA","Signals Intelligence Overview","https://www.nsa.gov/Signals-Intelligence/Overview/","Government mission","NSA describes foreign intelligence derived from electronic signals."),
("S02","CIA","Mission and Vision","https://www.cia.gov/about/mission-vision","Government mission","CIA explains its collection, all-source analysis and other authorized responsibilities."),
("S03","NRO","About NRO","https://www.nro.gov/About-NRO/","Government mission","Describes acquisition, launch and operation of national reconnaissance systems."),
("S04","NRO","Declassifying JUMPSEAT","https://www.nro.gov/news-media-featured-stories/news-media-archive/News-Article/Article/4392223/declassifying-jumpseat-an-american-pioneer-in-space/","Declassified program","January 2026 historical disclosure of a signals-collection satellite program."),
("S05","GAO","Science & Tech Spotlight: Directed Energy Weapons","https://www.gao.gov/products/gao-23-106717","Government oversight","May 2023 overview of technology and limitations."),
("S06","GAO","Directed Energy Weapons: DOD Should Focus on Transition Planning","https://www.gao.gov/products/gao-23-105868","Government oversight","2023 report on obstacles to moving prototypes into acquisition."),
("S07","The Guardian","XKEYSCORE reporting (July 31, 2013)","https://www.theguardian.com/world/2013/jul/31/nsa-top-secret-program-online-data","Historical journalism","Reporting based on leaked historical NSA materials; not a current system specification."),
("S08","Military Embedded Systems","BLACKTHROAT Mod Payload announced","https://militaryembedded.com/radar-ew/sigint/blackthroat-mod-payload-launched-by-annapolis-micro-systems","Sponsored vendor report","December 17, 2026 product announcement; not an orbital launch record."),
("S09","Lockheed Martin","Directed Energy","https://www.lockheedmartin.com/en-us/capabilities/directed-energy.html","Vendor disclosure","Describes laser programs and multi-domain integration ambitions."),
("S10","RTX / Raytheon","Phaser High-Power Microwave System","https://www.rtx.com/raytheon/what-we-do/integrated-air-and-missile-defense/phaser-high-power-microwave","Vendor disclosure","Public counter-drone system description."),
("S11","L3Harris","What is Electronic Warfare?","https://www.l3harris.com/what-electronic-warfare","Vendor disclosure","Electronic support, protection and attack terminology; examples of ESM."),
("S12","BAE Systems","What is Signals Intelligence?","https://www.baesystems.com/en-us/definition/what-is-signals-intelligence","Vendor disclosure","Company explainer on COMINT, ELINT and FISINT."),
("S13","Northrop Grumman","Hypersonic and Ballistic Tracking Space Sensor Satellites","https://www.northropgrumman.com/what-we-do/missile-defense/hypersonic-and-ballistic-tracking-space-sensor-satellites","Vendor disclosure","Public space-based missile tracking example; distinct from SIGINT."),
("S14","Epirus","Leonidas HPM","https://www.epirusinc.com/platforms/hpm-leonidas","Vendor disclosure","Public counter-electronics and counter-drone platform."),
("S15","HawkEye 360","Satellite RF technology","https://www.he360.com/technology/","Vendor disclosure","Commercial space-based RF detection and characterization."),
("S16","NGA","Commercial RF emitter data contract","https://www.nga.mil/news/NGA_looks_to_commercial_RF_emitter_data_for_non-tr.html","Government contract disclosure","NGA describes award for HawkEye 360 RF data services, up to $10 million."),
("S17","Boeing","WGS-12 production contract","https://investors.boeing.com/investors/news/press-release-details/2024/U.S.-Space-Force-Awards-Boeing-WGS-12-Communications-Satellite-Production-Contract/default.aspx","Vendor contract announcement","Public military satellite communications production award."),
("S18","General Atomics","Laser Weapon Systems","https://www.ga.com/advanced-weapons-technology/laser-weapon-systems","Vendor disclosure","Public solid-state laser research and systems."),
("S19","General Atomics","General Atomics and Boeing laser partnership","https://www.ga.com/general-atomics-boeing-partner-on-high-energy-laser-weapon-system","Vendor partnership announcement","2020 announcement to pursue laser system opportunities; not proof of fielding."),
("S20","Leidos","Directed Energy","https://www.leidos.com/markets/defense/directed-energy","Vendor disclosure","Public directed-energy engineering and integration capabilities."),
("S21","General Dynamics Mission Systems","Signals Intelligence","https://gdmissionsystems.com/intelligence-systems/signals-intelligence","Vendor disclosure","SIGINT products and engineering, including a ground-based example."),
("S22","Booz Allen Hamilton","Intelligence","https://www.boozallen.com/markets/intelligence.html","Vendor disclosure","Public intelligence analytics, RF and modernization services."),
("S23","The Aerospace Corporation","Focus Areas","https://aerospace.org/focus-areas","FFRDC disclosure","Public space research, testing and assessment responsibilities."),
("S24","Neo4j","Lockheed Martin Space customer story","https://neo4j.com/customer-stories/lockheed-martin-space/","Vendor case study","Product 360 and integration of engineering lifecycle data."),
("S25","Neo4j","U.S. Army customer story","https://neo4j.com/customer-stories/u-s-army/","Vendor case study","Graph database for equipment maintenance and logistics."),
("S26","Neo4j","Graph database use cases","https://neo4j.com/blog/graph-database/graph-database-use-cases/","Vendor case study","Describes NASA mission knowledge and master data management."),
("S27","Neo4j","GraphAware acquisition announcement","https://neo4j.com/press-releases/neo4j-acquires-graphaware/","Vendor announcement","June 2026 agreement announcement concerning intelligence analysis platform."),
("S28","ODNI","13th annual intelligence transparency report announcement","https://www.odni.gov/12842/pr-05-26/","Government transparency","Published aggregate reporting-period statistics and oversight context; not individualized records."),
("S29","ODNI","Updated Assessment of Anomalous Health Incidents","https://www.odni.gov/files/ODNI/documents/assessments/Updated_Assessment_of_Anomalous_Health_Incidents.pdf","Government assessment (2023)","Historical government assessment of reported official health incidents; not proof about civilians."),
("S30","Neo4j","Cypher constraint documentation","https://neo4j.com/docs/cypher-manual/5/constraints/create-constraints/","Technical documentation","Uniqueness constraints for the optional local graph."),
("S31","Neo4j","ICIJ customer story","https://neo4j.com/customer-stories/icij/","Vendor case study","Investigative journalism and document analysis; not government surveillance."),
("S32","Epirus","Epirus, General Dynamics Land Systems and Kodiak AI announcement","https://www.epirusinc.com/press-releases/epirus-general-dynamics-land-systems-and-kodiak-ai-unveil-new-autonomous-hpm-system-for-counter-uas","Vendor partnership announcement","Public counter-UAS collaboration; no satellite or XKEYSCORE connection."),
("S33","Annapolis Micro Systems","BLACKTHROAT Mod Payload — manufacturer product specifications","https://www.annapmicro.com/products/mod-payload/","Vendor product page","Manufacturer-reported conversion hardware, frequency range, channel-specific bandwidth, processing and protection features; not a spacecraft deployment record."),
("S34","Annapolis Micro Systems","Three BLACKTHROAT Direct RF solutions — December 7, 2026","https://www.annapmicro.com/blackthroat-direct-rf-solutions/","Vendor announcement","Official December 7 product introduction names the modular payload for tactical unmanned aircraft; not a launch into orbit.")
]
S=[dict(zip(("id","publisher","title","url","kind","scope"),s)) for s in sources]
nodes=[]
def N(id,label,kind,summary,refs,limits):
    nodes.append(dict(id=id,label=label,kind=kind,summary=summary,sources=refs.split(),limits=limits))
N("sigint","SIGINT","Technology","Collection and analysis of foreign electronic signals; COMINT and ELINT are major subcategories.","S01 S12","Collection is not the same as emitting energy.")
N("comint","COMINT","Technology","Intelligence derived from communications signals.","S01 S12","Does not mean universal access to every message.")
N("elint","ELINT","Technology","Intelligence derived from non-communications electronic emissions, such as radar.","S01 S11 S12","Not a health or individuals-tracking diagnosis.")
N("fisint","FISINT","Technology","Foreign instrumentation signals intelligence concerns instrumentation-related signals.","S12","Distinct from COMINT and ELINT.")
N("directrf","Direct RF","Technology","RF conversion architecture for capturing or generating waveforms with fewer analog translation stages.","S08 S33","A receiver/transceiver architecture, not a directed-energy weapon.")
N("satellites","Space collection","Technology","Space-based sensors and associated ground infrastructure can collect signals or imagery depending on mission.","S03 S04 S15","Orbit, access, sensor type and mission all matter.")
N("satcom","Military SATCOM","Technology","Satellite communications relay for authorized users; WGS is a public example.","S17","Communications relay is not automatically interception.")
N("ew","Electronic warfare","Technology","Electromagnetic spectrum operations including support, protection and attack.","S11","Not synonymous with SIGINT or directed energy.")
N("dew","Directed energy","Technology","An active electromagnetic energy category that includes lasers and high-power microwave systems.","S05 S06","Demonstration does not establish operational deployment, let alone an orbital system.")
N("hel","High-energy laser","Technology","Directed-energy class using concentrated optical energy.","S05 S09","A weapon's public existence does not identify a particular incident.")
N("hpm","High-power microwave","Technology","Directed-energy class using high-power electromagnetic energy.","S05 S10","Public examples are described for defense missions such as counter-UAS.")
N("graph","Knowledge graph","Technology","Structured nodes and evidence-labeled relationships; suitable for engineering and public-source research.","S24 S26 S30","A relationship is not proof of a hidden operational connection.")
N("nsa","NSA","Agency","U.S. signals-intelligence and cybersecurity agency; official SIGINT mission concerns foreign intelligence.","S01 S28","Public mission does not establish individual surveillance.")
N("cia","CIA","Agency","Foreign intelligence collection and all-source assessment for national security decisions.","S02 S28","Not the publicly attributed developer of XKEYSCORE.")
N("nro","NRO","Agency","Acquires, launches and operates national reconnaissance space and ground systems.","S03 S04","Public information does not establish a combined DEW/SIGINT spacecraft.")
N("nga","NGA","Agency","Geospatial intelligence organization; published a commercial RF emitter data purchase.","S16","A contract is scoped to its stated services.")
N("dod","DoD","Agency","Defense department supporting military research and acquisition.","S06","An R&D portfolio is not a deployment inventory.")
N("odni","ODNI","Agency","Publishes intelligence community assessments and aggregate transparency information.","S28 S29","Reports are limited to their stated scope and dates.")
N("gao","GAO","Oversight","Independent government audit and evaluation organization; published DEW assessments.","S05 S06","Not a weapon operator.")
N("xks","XKEYSCORE","Program","Historically reported NSA internet intelligence processing and search system, publicly discussed in 2013 reporting.","S07","Current architecture, access, connectors and database engine not established here.")
N("jumpseat","JUMPSEAT","Program","Historical signals-collection satellite program publicly declassified by NRO in 2026.","S04","Cold War example, not a current constellation map.")
N("blackthroat","BLACKTHROAT","Product","Modular Direct RF product announced in December 2026 for intelligence and EW applications.","S08 S33 S34","Marketing launch is not evidence of launch into space.")
N("phaser","Phaser","Product","Raytheon public high-power microwave counter-drone system.","S10","Not evidence of an orbital system.")
N("leonidas","Leonidas","Product","Epirus public HPM counter-UAS product family.","S14 S32","No documented link to XKEYSCORE.")
N("wgs","WGS-12","Program","Boeing military communications satellite production contract.","S17","SATCOM mission, not SIGINT or DEW.")
N("hbtss","HBTSS","Program","Northrop Grumman space sensor program for missile tracking.","S13","Optical/infrared missile tracking is distinct from SIGINT.")
N("lockheed","Lockheed Martin Space","Contractor","Public aerospace and defense capabilities; Neo4j describes its product lifecycle data integration.","S09 S24","Neo4j case concerns engineering data, not XKEYSCORE or weapons control.")
N("northrop","Northrop Grumman","Contractor","Public space sensor program example: HBTSS.","S13","This source does not establish possession of combined SIGINT/DEW.")
N("rtx","RTX / Raytheon","Contractor","Public Phaser HPM counter-drone system.","S10","No evidence of combined orbital system.")
N("l3","L3Harris","Contractor","Public electronic warfare and electronic support measures technologies.","S11","A capability listing is not a customer-specific integration.")
N("bae","BAE Systems","Contractor","Public SIGINT and aerospace/defense expertise.","S12","No verified Neo4j or XKEYSCORE relationship in reviewed sources.")
N("boeing","Boeing","Contractor","Public WGS-12 communications contract and 2020 laser cooperation announcement.","S17 S19","Separate programs and timelines.")
N("ga","General Atomics","Contractor","Public solid-state laser systems and Boeing collaboration announcement.","S18 S19","Announcement does not establish operational fielding.")
N("leidos","Leidos","Contractor","Public directed-energy engineering and integration services.","S20","No verified XKEYSCORE integration in reviewed sources.")
N("epirus","Epirus","Contractor","Public Leonidas counter-UAS HPM platform.","S14 S32","Ground-based defense products are not proof of civilian exposure.")
N("annapolis","Annapolis Micro Systems","Contractor","Embedded Direct RF hardware supplier; BLACKTHROAT announcement.","S08 S33 S34","Product disclosure and announcement scope matter; no launch into orbit is established.")
N("hawkeye","HawkEye 360","Contractor","Commercial RF satellite data supplier with an NGA award announcement.","S15 S16","No verified directed-energy or XKEYSCORE linkage.")
N("gd","General Dynamics Mission Systems","Contractor","Public SIGINT engineering and ground-based offerings.","S21","Separate business unit from General Dynamics Land Systems.")
N("gdl","General Dynamics Land Systems","Contractor","Named in a public counter-UAS partnership announcement.","S32","No verified connection to NSA search systems.")
N("kodiak","Kodiak AI","Contractor","Named in a public counter-UAS partnership announcement.","S32","Not evidence of orbital weapons.")
N("booz","Booz Allen Hamilton","Contractor","Public intelligence modernization and analysis support; 2013 reporting identifies Snowden as a former contractor.","S22 S07","Employment association does not show ownership of XKEYSCORE.")
N("aero","The Aerospace Corporation","Research","Federally funded research and development center for space systems.","S23","Technical evaluator, not automatically a weapon operator.")
N("neo","Neo4j","Software","Property graph database; documented use cases include engineering data and maintenance.","S24 S25 S26 S30","No source reviewed establishes XKEYSCORE uses Neo4j.")
N("graphaware","GraphAware","Software","Intelligence analysis software supplier; Neo4j announced an acquisition agreement in June 2026.","S27","Announcement not evidence of specific agency deployment.")
N("nasa","NASA","Agency","Civil space agency; vendor-described mission knowledge graph use case.","S26","Civil space information management is not SIGINT.")
N("army","U.S. Army","Agency","Military service with vendor-described graph maintenance use case.","S25","Maintenance database is not a targeting system.")
N("icij","ICIJ","Research","Journalistic document investigation use of Neo4j described by vendor.","S31","Independent journalism, not intelligence agency operations.")
edges=[]
def E(a,b,rel,ref,desc,status="Documented"):
    edges.append(dict(id=f"R{len(edges)+1:03}",source=a,target=b,relation=rel,status=status,sources=ref.split(),description=desc))
E("sigint","comint","includes","S01 S12","Communications intelligence is a signals-intelligence discipline.")
E("sigint","elint","includes","S01 S11 S12","Electronic intelligence is a signals-intelligence discipline.")
E("sigint","fisint","includes","S12","Instrumentation signals form another discipline.")
E("nsa","sigint","mission","S01","Agency describes this foreign-intelligence mission.")
E("cia","sigint","all-source context","S02 S01","All-source analysis can use intelligence products; no particular data feed is established.","Conceptual")
E("nro","satellites","operates space systems","S03","Official mission description.")
E("nro","jumpseat","declassified history","S04","NRO publicly disclosed the historical JUMPSEAT program.")
E("jumpseat","sigint","historical collection","S04","Declassified program example.")
E("satellites","sigint","collection domain","S03 S04","Historical and official program context demonstrates space-based signals collection.")
E("directrf","sigint","possible receiver architecture","S08 S33","Vendor advertises relevant signal analysis applications; not a spacecraft integration.","Conceptual")
E("ew","elint","electronic support context","S11","Electronic support can include ELINT activities.")
E("dew","hel","technology class","S05","Government overview distinguishes laser technology.")
E("dew","hpm","technology class","S05","Government overview distinguishes microwave technology.")
E("dod","dew","research and acquisition","S06","GAO describes defense development programs.")
E("gao","dew","oversight report","S05 S06","GAO studied applicability and transition barriers.")
E("nsa","xks","historical reporting attribution","S07","2013 public reporting historically attributes XKEYSCORE to NSA.","Historical")
E("xks","sigint","historical analysis context","S07 S01","Historically described internet intelligence processing; not proof of satellite input.","Historical")
E("annapolis","blackthroat","announced product","S08 S34","Manufacturer announcement December 7 and sponsored report December 17, 2026.","Vendor-reported")
E("blackthroat","directrf","uses architecture","S08 S33","Manufacturer reports direct RF conversion architecture.","Vendor-reported")
E("blackthroat","sigint","advertised application","S08 S33 S34","Advertised intelligence applications; manufacturer identifies a tactical unmanned-aircraft payload, not an orbital deployment.","Vendor-reported")
E("rtx","phaser","public product","S10","Company's public description.","Vendor-reported")
E("phaser","hpm","technology class","S10","Public counter-drone product.","Vendor-reported")
E("epirus","leonidas","public product","S14","Vendor platform description.","Vendor-reported")
E("leonidas","hpm","technology class","S14","Company describes counter-UAS system.","Vendor-reported")
E("lockheed","hel","public capability","S09","Public laser program marketing.","Vendor-reported")
E("northrop","hbtss","public program","S13","Vendor space sensor program description.","Vendor-reported")
E("hbtss","satellites","space sensor example","S13","Missile tracking, not evidence of RF interception.","Vendor-reported")
E("l3","ew","public capability","S11","Vendor EW overview and examples.","Vendor-reported")
E("bae","sigint","public expertise","S12","Vendor public SIGINT explainer.","Vendor-reported")
E("boeing","wgs","production award announcement","S17","Boeing announced WGS-12 award.","Vendor-reported")
E("wgs","satcom","communications mission","S17","Communications satellite program.","Vendor-reported")
E("ga","hel","public capability","S18","Vendor laser system descriptions.","Vendor-reported")
E("ga","boeing","announced laser cooperation","S19","2020 partnership announcement, separate from space collection.","Vendor-reported")
E("leidos","dew","engineering services","S20","Vendor integration program description.","Vendor-reported")
E("hawkeye","satellites","commercial RF sensing","S15","Company public constellation description.","Vendor-reported")
E("nga","hawkeye","RF data contract","S16","Government described RF Emitter Data award.","Documented")
E("hawkeye","sigint","advertised RF intelligence","S15","Vendor describes RF intelligence service.","Vendor-reported")
E("gd","sigint","public capability","S21","Vendor SIGINT offerings.","Vendor-reported")
E("epirus","gdl","announced collaboration","S32","Vendor-announced counter-UAS project.","Vendor-reported")
E("epirus","kodiak","announced collaboration","S32","Vendor-announced counter-UAS project.","Vendor-reported")
E("booz","sigint","public services","S22","Vendor describes intelligence modernization support.","Vendor-reported")
E("aero","satellites","research and assurance","S23","FFRDC space engineering and assessment.","Vendor-reported")
E("lockheed","neo","product lifecycle graph","S24","Vendor case study: product 360 data integration.","Vendor-reported")
E("army","neo","equipment maintenance graph","S25","Vendor case study: logistics.","Vendor-reported")
E("nasa","neo","mission knowledge graph","S26","Vendor describes knowledge management.","Vendor-reported")
E("neo","graphaware","acquisition agreement announcement","S27","Vendor announced acquisition agreement; not proof of agency deployment.","Vendor-reported")
E("icij","neo","document analytics graph","S31","Vendor customer story on investigative journalism.","Vendor-reported")
E("neo","graph","graph database","S30","Technical documentation describes property graph operations.")
E("odni","nsa","transparency context","S28","Aggregate report references agency queries; not an individual data feed.")
E("odni","cia","transparency context","S28","Aggregate report references agency queries.")
E("odni","dew","assessment context only","S29","Historical health incident assessment discusses possible mechanisms, not an attribution or deployment.","Conceptual")
data=dict(asOf="2026-12-23",sources=S,nodes=nodes,edges=edges)
(root/"data"/"atlas.json").write_text(json.dumps(data,indent=2,ensure_ascii=False)+"\n")
(root/"js"/"dataset.js").write_text("window.ATLAS = "+json.dumps(data,ensure_ascii=False,separators=(",",":"))+";\n")
for name,rows in [("nodes",nodes),("relationships",edges),("sources",S)]:
    with (root/"data"/(name+".csv")).open("w",newline="") as f:
        w=csv.DictWriter(f,fieldnames=rows[0].keys());w.writeheader()
        for row in rows:w.writerow({k:";".join(v) if isinstance(v,list) else v for k,v in row.items()})
# Self-contained Cypher with parameters represented as literal lists, no external connections.
def q(v):
    if isinstance(v,list):return "["+", ".join(q(x) for x in v)+"]"
    if isinstance(v,dict):return "{"+", ".join(k+": "+q(x) for k,x in v.items())+"}"
    return "'"+str(v).replace("\\","\\\\").replace("'","\\'").replace("\n","\\n")+"'"
parts=["// Public evidence graph. Run in a fresh local Neo4j database. No private records.\nCREATE CONSTRAINT atlas_entity_id IF NOT EXISTS FOR (n:AtlasEntity) REQUIRE n.id IS UNIQUE;","CREATE CONSTRAINT atlas_source_id IF NOT EXISTS FOR (s:AtlasSource) REQUIRE s.id IS UNIQUE;"]
# property names source/target kept; MERGE id on endpoint pair; all edges provenance-aware.
parts += ["UNWIND "+q(S)+" AS row\nMERGE (s:AtlasSource {id: row.id}) SET s += row;","UNWIND "+q(nodes)+" AS row\nMERGE (n:AtlasEntity {id: row.id}) SET n += row\nWITH n,row UNWIND row.sources AS sid MATCH (s:AtlasSource {id:sid}) MERGE (n)-[:CITES]->(s);","UNWIND "+q(edges)+" AS row\nMATCH (a:AtlasEntity {id:row.source}), (b:AtlasEntity {id:row.target})\nMERGE (a)-[r:ATLAS_RELATION {id:row.id}]->(b) SET r += row;"]
(root/"neo4j"/"import.cypher").write_text("\n\n".join(parts)+"\n")
print(len(nodes),len(edges),len(S))
