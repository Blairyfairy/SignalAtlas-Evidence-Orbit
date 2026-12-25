from pathlib import Path
import json, csv, re, struct
from html.parser import HTMLParser
root=Path(__file__).resolve().parents[1]
d=json.loads((root/'data/atlas.json').read_text())
for group in ('nodes','edges','sources'):
    ids=[x['id'] for x in d[group]]
    assert len(ids)==len(set(ids)), f'duplicate {group} IDs'
nids={n['id'] for n in d['nodes']}
sids={s['id'] for s in d['sources']}
for n in d['nodes']:
    assert n['sources'] and set(n['sources'])<=sids and n['limits']
for e in d['edges']:
    assert e['source'] in nids and e['target'] in nids
    assert e['sources'] and set(e['sources'])<=sids
    assert e['status'] in {'Documented','Historical','Vendor-reported','Conceptual'}
    assert not ({e['source'],e['target']}=={'xks','neo'}), 'unsupported relationship'
    assert not ({e['source'],e['target']}=={'xks','dew'}), 'unsupported relationship'
for s in d['sources']:assert s['url'].startswith('https://')
js=(root/'js/dataset.js').read_text()
assert json.loads(js.removeprefix('window.ATLAS = ').strip().removesuffix(';'))==d
for file,key in [('nodes','nodes'),('relationships','edges'),('sources','sources')]:
    with (root/'data'/f'{file}.csv').open() as f: rows=list(csv.DictReader(f))
    assert len(rows)==len(d[key]) and {r['id'] for r in rows}=={r['id'] for r in d[key]}
for png in ['overview.png','infographic.png']:
    b=(root/'assets'/png).read_bytes()
    assert b.startswith(b'\x89PNG\r\n\x1a\n') and struct.unpack('>II',b[16:24])==(1536,1024)
class Check(HTMLParser):
    def __init__(self):super().__init__();self.ids=[];self.links=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.append(a['id'])
        for k in ('href','src'):
            if k in a:self.links.append(a[k])
p=Check();p.feed((root/'research.html').read_text())
assert len(p.ids)==len(set(p.ids))
for link in p.links:
    if link.startswith('#'):
        id=link[1:]
        assert id in p.ids or (id.startswith('source-') and id[7:] in sids),link
    elif '://' not in link:
        assert (root/link).is_file(),link
assert (root/'neo4j/import.cypher').stat().st_size>1000
print(f"PASS: {len(nids)} entities, {len(d['edges'])} relationships, {len(sids)} sources; IDs, citations, exports, image headers and local links valid.")
game_html=(root/'index.html').read_text()
gp=Check();gp.feed(game_html);assert len(gp.ids)==len(set(gp.ids))
for link in gp.links:
    if link.startswith("#"):assert link[1:] in gp.ids,link
    elif '://' not in link:assert (root/link.split('#')[0].split('?')[0]).is_file(),link
import hashlib
for fn,expected in [('Sigint1.webp','e9947e2a1d1ed67c0ff4462a6c72b5a960f257c0139d66a7f92b24caea0300fa'),('Sigint2.webp','db49a8634c32d81675c9d57c4b08b24cc6f95776ebcaf310126ae761892e0b92')]:
    raw=(root/'assets'/fn).read_bytes()
    assert raw[:4]==b'RIFF' and raw[8:12]==b'WEBP'
    assert hashlib.sha256(raw).hexdigest()==expected,fn
briefs=json.loads((root/'game/briefs.js').read_text().strip().removeprefix('window.ORBIT_BRIEFS=').removesuffix(';'))
assert set(briefs)=={'technology','agencies','xkeyscore','industry','neo4j','evidence','sources'}
assert all(briefs[k] for k in briefs)
assert 'Audit of the supplied graphics' in briefs['evidence']
assert 'XKEYSCORE' in briefs['xkeyscore']
assert 'Documented relationships between organizations' in briefs['industry']
print("PASS: playable entry links, exact two WebP files, and generated factual briefings.")

# Verify exact supplied PNG/WEBP artwork and audible PCM files, including all declared media paths.
import wave, math, array
for fn, expected in [('overview.png','6e0fc548e06d7167535d3c1ccab6098c545d25a0b4ef21c9500e1ed5572340d6'),('infographic.png','f5056c671d4ff97852f033dcd349107006420035138d7acd59b969e4343e3dee')]:
    assert hashlib.sha256((root/'assets'/fn).read_bytes()).hexdigest()==expected,fn
for fn,seconds in [('orbit-ambience.wav',32),('sound-test.wav',1.32),('world-enter.wav',.86),('challenge-correct.wav',1.08)]:
    with wave.open(str(root/'assets/audio'/fn),'rb') as f:
        assert f.getsampwidth()==2 and f.getframerate()==44100 and f.getnchannels()==2
        assert abs(f.getnframes()/f.getframerate()-seconds)<.01
        pcm=array.array('h',f.readframes(f.getnframes()))
    peak=max(abs(n) for n in pcm)/32767
    rms=math.sqrt(sum(n*n for n in pcm)/len(pcm))/32767
    assert .30<peak<.85 and .07<rms<.45,(fn,peak,rms)
assert (root/'assets/audio/orbit-ambience.mp3').stat().st_size>500000
assert 'assets/audio/orbit-ambience.wav' in game_html and 'assets/audio/orbit-ambience.mp3' in game_html
assert 'assets/audio/sound-test.wav' in game_html
assert '64 GSps' in briefs['technology'] and '32 GHz' in briefs['technology']
print("PASS: both original PNGs, exact WebP files, five local audio assets, PCM lengths/peaks/RMS and manufacturer specification briefing.")

# Dedicated world CTAs and viewport-bound command dock.
game_js=(root/'game/game.js').read_text()
game_css=(root/'game/game.css').read_text()
button_css=(root/'game/world-buttons.css').read_text()
assert 'game/world-buttons.css?v=4' in game_html and 'game/game.js?v=4' in game_html
assert game_html.count('class="orbit-enter-button"')==3
assert 'primary world-entry' not in game_html+game_js
assert 'outline world-entry' not in game_html+game_js
for control in ['world-jump','jump-world','dialog-back','dialog-worlds','next-world','close-dialog']:
    assert f'id="{control}"' in game_html and f'$("{control}")' in game_js
assert 'grid-template-rows:auto auto minmax(0,1fr) auto' in button_css
assert '.dialog-body{min-height:0;min-width:0;overflow-y:auto' in button_css
assert 'height:calc(100dvh - 28px)' in button_css
assert 'repeat(var(--tab-cols-small,4),minmax(0,1fr))' in button_css
assert 'overflow:visible;min-width:0;border-bottom' in button_css
assert 'min-block-size:52px' in button_css
assert 'grid-template-columns:minmax(0, 1fr) 20px' in button_css
assert 'visual-workspace' in game_js and 'action?.scrollIntoView?.' in game_js
assert 'function rememberView()' in game_js and 'function goBack()' in game_js
print("PASS: persistent world picker and command dock, all-tab grid, viewport-bounded panel scrolling, stable action dimensions, and back navigation.")
