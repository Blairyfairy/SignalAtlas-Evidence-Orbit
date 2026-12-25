# Signal Atlas · Evidence Orbit

An original interactive, orbital public-source research game built on the complete Signal Atlas dossier. Inspired by the interaction design of Blair Page's *Celestial Archive* portfolio, not its content or branding.

## Start the experience

Open `index.html` directly in a modern browser or serve the folder:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. No build system, package install, external data connection, or graphics library required.

- Eight clickable, animated research worlds; drag to rotate or use the explicit rotation buttons, scroll or use buttons to zoom.
- 16 evidence challenges, local progress, completion status, audible bundled MP3/WAV soundtrack and chimes, volume/test controls, native audio fallback, animation pause and reduced-motion behavior.
- Searchable 47-entity research directory, 51 attributed relationships, 34 source records (including two original manufacturer disclosures).
- Interactive one-hop network explorer plus the original complete graph and ledger.
- Both WebP images and both original full-resolution PNGs preserved byte-for-byte; the image explorer defaults to PNG and supports format switching, direct image downloads and interactive hotspots. The searchable 23-claim index covers technology definitions, product specifications, engineering limitations, estimates and contractor record scope.
- `research.html` contains the full factual dossier and original research-site features, including complete graph, contractor and source filters, glossary, evidence audit and source links.

## Command Deck navigation

The upgraded in-world explorer uses a viewport-sized layout: the header, every tab, and the navigation dock remain outside the scrolling research panel. Choose any of the eight worlds using the dock's **world selector → Enter world**, even while viewing a lengthy briefing or claim. **Back** returns to the previous panel, **Worlds** opens the destination directory, and **Next world** advances around the eight-world research sequence. Escape or the close button returns to the orbital map. The card action appears before the long claim text; selecting an image hotspot automatically reveals its related-world action. On narrow phones, tabs and dock controls wrap into fixed rows instead of sliding sideways.

## Sound controls
Click **Enable sound** to play the locally packaged 32-second soundtrack. Audio will not auto-start before a user gesture. Use **Test sound** to hear a distinct audible chime, and adjust the volume slider (default 65%). Entry and correct-answer sounds play while the soundtrack is enabled. The Native audio / troubleshooting disclosure provides the browser-native player and links to the actual MP3/WAV files. If still silent, check browser-tab mute and system playback volume. The files contain original rendered audio, not WebAudio-only oscillators. No external media is needed.

## Evidence boundaries
The game is a public-source educational simulation. It is **not a live NSA, CIA, XKEYSCORE, satellite, targeting or weapon system**. All positions in the orbital scene are fictional navigation coordinates. The supplied graphics' unsupported claims are identified in the visual explorer and dossier. Public vendor claims do not prove equipment ownership, operational deployment, or individual targeting.

## GitHub Pages

1. Create a repository, for example `SignalAtlas-EvidenceOrbit`.
2. Extract the ZIP and upload the files and folders inside the archive to the repository root, including hidden files. `index.html` should be at root.
3. Commit to `main`.
4. Use **Settings → Pages → Deploy from a branch → main → /(root)**, or select **GitHub Actions** and use the included workflow.
5. Open the Pages URL displayed after a successful deploy.

The expected URL for that example under your GitHub handle is `https://blairyfairy.github.io/SignalAtlas-EvidenceOrbit/`, not a published URL until GitHub deploys it.

## File layout

- `index.html` — playable orbital archive
- `game/model.js` — the eight worlds, questions and progression logic
- `game/game.js`, `game/game.css`, and `game/world-buttons.css` — native Canvas environment, navigation, visual archive, records, quiz, responsive world-entry buttons and knowledge graph
- `game/audio.js` and `assets/audio/` — local media playback controller, MP3/WAV soundtrack and chimes
- `game/build_audio.py` — optional reproducible audio rendering (requires NumPy and FFmpeg only when rebuilding audio)
- `game/claims.js` — 23 individually scoped infographic claims and source IDs
- `game/briefs.js` — game briefings derived from the original research page
- `game/build_briefs.py` — regenerate the game briefings from research.html
- `research.html`, `css/`, `js/` — complete traditional research atlas
- `assets/Sigint1.webp`, `assets/Sigint2.webp` — exact WebP images; prior originals also included
- `data/` — JSON and CSV exports
- `neo4j/` — optional local graph import and scoped sample queries
- `docs/` — game design, methodology and graph schema
- `tests/` — static integrity, interface logic and game-model smoke tests
- `.github/workflows/pages.yml` — optional GitHub Pages workflow

## Optional Neo4j import and testing

The browser explorer uses the shipped public dataset, not a live database. For a local Neo4j 5.x database, create a dedicated empty atlas database and execute the statements in `neo4j/import.cypher` with Neo4j Browser or cypher-shell. Then inspect the records with `neo4j/queries.cypher`. These scripts contain only public research records and no secrets. Do not point them at unrelated production data.

To regenerate and verify:

```sh
python3 build_data.py
python3 game/build_briefs.py
python3 tests/validate.py
node --check js/app.js
node --check game/game.js
node --check game/audio.js
node --check game/claims.js
node tests/audio-smoke.cjs
node tests/interface-smoke.cjs
node tests/game-smoke.cjs
```

All cited factual descriptions are preserved from the supplied Signal Atlas research snapshot dated December 23, 2026. Original graphics are user-supplied references; external publications belong to their respective publishers. The saved Celestial Archive file was reviewed as a design reference only. See docs/game-design.md and docs/methodology.md.

### Optional real-browser layout regression

The dependency-free tests validate content, logic and media. The optional `tests/browser-layout.cjs` verifies popup geometry at seven desktop, tablet, mobile and landscape viewport sizes using Playwright. To run it in an environment with Node and browser installation access:

```sh
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node tests/browser-layout.cjs
```

The site itself remains dependency-free.
