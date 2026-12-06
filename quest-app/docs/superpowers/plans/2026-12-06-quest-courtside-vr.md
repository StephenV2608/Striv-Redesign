# Striv Courtside VR (Meta Quest 3S) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A WebXR app for the Quest 3S where viewers pick a Striv school/game in VR and watch it on a big screen while standing in a venue that matches the sport (basketball court, volleyball court, football field, or a default arena).

**Architecture:** Static site, no build step. three.js renders the venue; venues are built in code from plain-data specs (`venue-specs.js`) so a later Unity port can reuse them. The Vizio app's `data.js` reads striv.tv/Dacast; hls.js feeds a `<video>` drawn as a `VideoTexture`. Menus are Canvas 2D drawings on textured planes, hit-tested by ray UV. One pointer abstraction covers controllers, hands and (flat test mode) the mouse.

**Tech Stack:** three.js r170 (ES modules via import map from jsDelivr), hls.js 1.5.17, plain JS modules, Python `http.server` for local serving, headless Google Chrome for tests and screenshots, Android platform-tools (`adb`) for the headset.

**Spec:** `Quest App/docs/2026-12-06-quest-theater-design.md`

## Global Constraints

- Folder: `/Users/stephenjvance/Desktop/Striv Dashboard/Quest App/` (working copy; local git repo for commits). Later copied to the Striv-Redesign repo as `quest-app/` — pushing needs the user's OK.
- Look: striv.tv redesign (colors, Inter fonts, logos from `Vizio App/img`), never the Roku app.
- Frame rate: hold **72 Hz** on Quest 3S. Budget: **< 150 draw calls**, no real-time shadows, textures **≤ 2048 px**, video ≤ 1080p, foveation on (`renderer.xr.setFoveation(1)`).
- Comfort: never move the viewer's position or rotation automatically; no camera shake. Reference space `local-floor` (fallback `local` with the scene raised to eye height 1.6 m).
- Menu panel ~1.8 m from the viewer, slightly below eye level.
- No fake crowd noise; only the broadcast's own audio.
- `data.js` stays API-identical to `Vizio App/js/data.js` (copy it; don't fork the parsers).
- Images drawn into WebGL or the menu canvas must be CORS-clean: bundled files or Dacast thumbnails only, loaded with `crossOrigin = "anonymous"`; anything that fails to load uses the abbreviation fallback.
- Test helpers via URL: `?venue=basketball|volleyball|football|arena`, `?school=<slug>`, `?play=<dacast id>`, `?fakelive=alma,crete`, `?flat=1`.
- Localhost port: **8643** (Vizio uses 8642).

## Review Focus

1. **A live stream ends or fails while watching** → the screen shows "This game isn't live right now" (Striv.NOT_LIVE / Striv.UNAVAILABLE) with a Back to lobby button; nothing freezes. Test in Task 9.
2. **striv.tv unreachable on first open (no saved copy)** → the lobby shows "Can't reach striv.tv" with a Retry button, not an empty panel. Test in Task 8.
3. **A school with no bundled logo or no color entry** → abbreviation on the school color, or Striv default colors (`#e31b23` / `#111`). Test in Task 5.
4. **A live camera with no game in the schedule, or two games in ±3 h** → no match gives the default arena; two matches pick the one whose start is closest to now. Test in Task 2.
5. **An image that isn't CORS-clean sneaks into the menu** → the panel keeps drawing (it never draws an image that failed `crossOrigin` loading). Test in Task 7.

---

### Task 1: Project scaffold, test harness, local server

**Files:**
- Create: `index.html`, `css/start.css`, `js/main.js` (empty entry for now), `serve.sh`, `tests/run.html`, `tests/harness.js`, `tests/data.test.js`, `tools/run-tests.sh`, `.gitignore`
- Copy from `Vizio App/`: `js/data.js`, `fonts/*`, `img/logo.png`, `img/logo-white.png`, `img/icon.png`, `img/hero.jpg`, `data/school-colors.json`

**Interfaces:**
- Produces: `tests/harness.js` exports `test(name, fn)` (fn may be async) and `assertEqual(actual, expected, msg)`, `assert(cond, msg)`; `tests/run.html` imports every `tests/*.test.js`, runs them, then writes `<pre id="result">RESULT PASS n</pre>` or `RESULT FAIL <names>` into the page.
- Produces: `tools/run-tests.sh` — starts `python3 -m http.server 8643` if nothing is on 8643, runs `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --virtual-time-budget=10000 --dump-dom http://localhost:8643/tests/run.html`, prints the `RESULT` line, exits 1 on FAIL.
- Produces: `index.html` start page with the import map (`three` → `https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js`, `three/addons/` → `.../three@0.170.0/examples/jsm/`), loads `js/data.js` as a classic script and `js/main.js` as a module, shows the Striv logo, the line "Watch Striv games courtside in VR" and an **Enter VR** button (`#enter-vr`). If `navigator.xr` lacks `immersive-vr` and `?flat` isn't set, the button is replaced by "VR isn't available in this browser" plus a link to https://striv.tv.

- [ ] **Step 1:** `git init` in `Quest App/`, copy the assets above, write `.gitignore` (`.DS_Store`).
- [ ] **Step 2: Write the failing test** `tests/data.test.js`:
  - `sportOf maps titles`: `Striv._parse.sportOf("Boys Varsity Basketball vs Crete") === "Basketball"`, `"Football: Alma at Crete"` → `"Football"`, `"VB Tri"` → `"Volleyball"`, `"Spring Concert"` → `"Music & Arts"`, `"Senior Night"` → `"Other"`.
- [ ] **Step 3:** Run `tools/run-tests.sh` — expected FAIL (harness/run.html missing). Then write harness, run.html, run-tests.sh, serve.sh (`python3 -m http.server 8643`).
- [ ] **Step 4:** Run `tools/run-tests.sh` — expected `RESULT PASS 1`.
- [ ] **Step 5:** Write `index.html` + `css/start.css` (striv.tv dark background `#0b0b0d`, Inter). Screenshot check: `Google Chrome --headless=new --screenshot=/tmp/... --window-size=1280,800 http://localhost:8643/` shows logo, line and the "isn't available" message (desktop Chrome has no WebXR headset).
- [ ] **Step 6: Commit** `feat: scaffold Quest app with test harness`.

### Task 2: Venue specs and venue picking

**Files:**
- Create: `js/venue-specs.js`, `js/pick-venue.js`, `tests/pick-venue.test.js`

**Interfaces:**
- Produces: `venue-specs.js` exports `VENUES` — plain JSON-shaped objects keyed `basketball | volleyball | football | arena`, each `{ id, kind: "gym"|"stadium"|"arena", floor: {width, length, color}, lines: [{type:"rect"|"line"|"circle"|"arc", ...meters}], fixtures: ["hoops"|"net"|"goalposts"|"yardNumbers"|"lightTowers"], viewer: {x, z, facing}, screen: {y, z, widthNormal}, bleachers: {rows, depth} }`. Real dimensions: basketball 28.65 × 15.24 m (high-school 84 × 50 ft), volleyball 18 × 9 m, football 109.7 × 48.8 m. Also export `SCREEN_SIZES = { normal: 1, big: 1.5, huge: 2.2 }` (multiplier on `screen.widthNormal`).
- Produces: `pick-venue.js` exports `venueForSport(sport: string) -> "basketball"|"volleyball"|"football"|"arena"` and `sportForLive(schoolSlug: string, events: Event[], nowMs: number) -> string|null` (events are `data.js` schedule events with `school`, `sport`, `start`).

- [ ] **Step 1: Write failing tests:** `venueForSport`: Basketball→basketball, Volleyball→volleyball, Football/Soccer/Baseball/Softball/"Track & Field"→football, Wrestling/"Music & Arts"/Graduation/Other/""/undefined→arena. `sportForLive`: event 1 h ago for that school → its sport; event 4 h away → null; other school's event → null; two events (2.5 h ago, 0.5 h ahead) → the 0.5 h one's sport; `start: null` ignored. Also: `VENUES.football` has `yardNumbers`, and soccer/baseball get the stadium without them via exported `venueOptions(sport) -> { venue, yardNumbers: boolean }` (yardNumbers true only for Football).
- [ ] **Step 2:** Run `tools/run-tests.sh` — FAIL.
- [ ] **Step 3:** Implement both modules.
- [ ] **Step 4:** Run tests — PASS.
- [ ] **Step 5: Commit** `feat: venue specs and sport-to-venue picking`.

### Task 3: Scene core, flat test mode, default arena

**Files:**
- Create: `js/scene.js`, `js/venues/common.js`, `js/venues/arena.js`; Modify: `js/main.js`

**Interfaces:**
- Produces: `scene.js` exports `createStage(container: HTMLElement, {flat: boolean}) -> Stage` where `Stage = { scene, camera, renderer, world: THREE.Group (venue goes here), ui: THREE.Group (menus, follows recenter), enterVR(): Promise, recenter(), onFrame(fn), stats(): {calls, triangles, fps} }`. VR: `renderer.xr.enabled`, `local-floor` with `local` fallback (+1.6 m), foveation 1, `renderer.setAnimationLoop`. Flat (`?flat=1`): camera at viewer position, eye 1.6 m, drag to look; `window.__stage = stage` for tests.
- Produces: `venues/common.js` exports `canvasTexture(w, h, draw: (ctx) => void) -> THREE.CanvasTexture` (≤ 2048), `mergeStatic(group) -> THREE.Mesh[]` (merge by material via `BufferGeometryUtils.mergeGeometries`), `bleachers(spec, color) -> THREE.Group`.
- Produces: `venues/arena.js` exports `buildArena(spec, brand) -> THREE.Group` — dark floor, Striv-red accent ring lighting, a few bleacher rows, ambient + hemisphere light only.
- Produces: each venue builder returns a Group with `userData.screenAnchor: THREE.Object3D` (where the video screen goes).

- [ ] **Step 1: Write failing test** `tests/scene.test.js`: in `?flat=1` (create a hidden container), `createStage(...)` then `buildArena(VENUES.arena, defaultBrand)` added to `world`; after one rendered frame `stage.stats().calls < 150`; the group has `userData.screenAnchor`.
- [ ] **Step 2:** Run tests — FAIL. **Step 3:** Implement. **Step 4:** Run tests — PASS.
- [ ] **Step 5:** `main.js`: on load with `?flat=1&venue=arena`, build that venue and render. Screenshot `http://localhost:8643/?flat=1&venue=arena` (headless Chrome uses SwiftShader WebGL; add `--use-angle=swiftshader` if blank) and look at it.
- [ ] **Step 6: Commit** `feat: scene core with flat mode and default arena`.

### Task 4: Gym venues (basketball, volleyball) and football stadium

**Files:**
- Create: `js/venues/gym.js`, `js/venues/stadium.js`, `js/venues/index.js`; Test: `tests/venues.test.js`

**Interfaces:**
- Consumes: `VENUES`, `canvasTexture`, `mergeStatic`, `bleachers` (Task 2–3), `Brand` (shape defined here, filled in Task 5): `{ primary: "#rrggbb", secondary: "#rrggbb", name, abbr, logo: HTMLImageElement|null }`.
- Produces: `buildGym(spec, brand)` (basketball: hardwood floor texture with painted lines from `spec.lines`, center-court logo or abbr in brand colors, hoops + backboards; volleyball: same gym, its lines and a net), `buildStadium(spec, brand, {yardNumbers})` (turf with yard lines, end zones in `brand.primary` with `brand.name`, goalposts, 4 light towers as emissive quads, dark sky), `buildVenue(id, brand, opts) -> THREE.Group` dispatching all four, and `defaultBrand`.

- [ ] **Step 1: Write failing tests:** for each of the four ids, `buildVenue` returns a Group with `screenAnchor`; after rendering in flat mode, `stats().calls < 150`; every texture's `image.width ≤ 2048`; volleyball contains a mesh named `net`, basketball two named `hoop`, football two named `goalpost`.
- [ ] **Step 2:** Run — FAIL. **Step 3:** Implement. **Step 4:** Run — PASS.
- [ ] **Step 5:** Screenshot each `?flat=1&venue=…` and review against the spec's descriptions (viewer courtside at half court / sideline at the 50; screen across the surface facing the viewer).
- [ ] **Step 6: Commit** `feat: basketball, volleyball and football venues`.

### Task 5: School branding (bundled logos, colors, fallback)

**Files:**
- Create: `tools/fetch-logos.py`, `img/logos/` (output), `js/branding.js`, `tests/branding.test.js`

**Interfaces:**
- Consumes: `data/school-colors.json` (`{accent: {ABBR: "#hex"}, channels, names}` — read its structure for how slug/abbr map), `Striv.abbrFor`, `Striv.abbrFromLogo` from `data.js`.
- Produces: `tools/fetch-logos.py` — stdlib only; downloads `https://striv.tv/schools/` (same source as `parseSchoolList`), saves each school's logo as `img/logos/<slug>.png` (resized to ≤ 512 px via `sips` on macOS), writes `img/logos/index.json` = `{slug: "img/logos/<slug>.png"}`. Re-runnable.
- Produces: `branding.js` exports `async getBrand(school: {slug, name, logo}) -> Brand` — primary from school-colors accent, secondary `#ffffff`, logo from `img/logos/index.json` loaded with `crossOrigin="anonymous"`, `logo: null` on any failure; unknown school → `defaultBrand` values with `name` and `abbr` kept.

- [ ] **Step 1: Write failing tests:** known school with logo in index → `logo` is a loaded image and `primary` matches its accent; school missing from the index → `logo === null`, `abbr` non-empty; school with no color entry → `primary === "#e31b23"`; index entry pointing at a missing file → `logo === null` (no throw).
- [ ] **Step 2:** Run — FAIL. **Step 3:** Implement `branding.js` and `fetch-logos.py`; run `python3 tools/fetch-logos.py` and check it reports a count and `img/logos/index.json` exists. **Step 4:** Run tests — PASS.
- [ ] **Step 5:** Screenshot `?flat=1&venue=basketball&school=alma` and `&venue=football&school=alma` — logo at center court / school name in end zones.
- [ ] **Step 6: Commit** `feat: bundled school logos and venue branding`.

### Task 6: Pointer input (controllers, hands, mouse)

**Files:**
- Create: `js/xr-input.js`, `tests/xr-input.test.js`

**Interfaces:**
- Consumes: `Stage` (Task 3).
- Produces: `createPointer(stage) -> Pointer` with `register(mesh: THREE.Mesh, handlers: {onHover?(uv), onLeave?(), onSelect(uv)})`, `unregister(mesh)`, `onAnyActivity(fn)`. Sources: both `XRInputSource` controllers (ray from grip, select on trigger), hands (ray from wrist through index tip; select on thumb–index pinch < 2 cm via `XRHand`), and in flat mode the mouse (click = select). Draws a thin ray line and a dot at the hit point.
- Produces: pure helper `uvToCanvas(uv: {x, y}, canvasW, canvasH) -> {x, y}` (flips y: `y = (1 - uv.y) * canvasH`).

- [ ] **Step 1: Write failing tests:** `uvToCanvas({x:0,y:1},1000,500)` → `{x:0,y:0}`; `({x:0.5,y:0.5})` → `{x:500,y:250}`; in flat mode, a registered plane in front of the camera receives `onSelect` from a synthetic click at screen center, and an unregistered one doesn't.
- [ ] **Step 2:** Run — FAIL. **Step 3:** Implement. **Step 4:** Run — PASS.
- [ ] **Step 5: Commit** `feat: unified pointer for controllers, hands and mouse`.

### Task 7: Canvas menu panel

**Files:**
- Create: `js/ui-panel.js`, `tests/ui-panel.test.js`

**Interfaces:**
- Consumes: `canvasTexture`, `Pointer`, `uvToCanvas`.
- Produces: `createPanel({width_m, height_m, px: [w, h], curved: boolean}) -> Panel` with `mesh`, `setView(draw: (ctx, ui) => void)` where `ui.button(id, rect, label, {style})` records hit rects and draws in the striv.tv style (Inter, rounded, red focus/hover), `ui.image(img, rect)` (draws only if `img && img.complete && img.naturalWidth`; otherwise draws the fallback box), `onButton(fn(id))`, `redraw()` (only when the view or hover changes). Pure helper `hitTest(rects: [{id,x,y,w,h}], x, y) -> id|null`.

- [ ] **Step 1: Write failing tests:** `hitTest` inside/outside/overlap (last drawn wins); a panel whose view calls `ui.image()` with an image from a non-CORS URL (load `https://striv.tv/wp-content/uploads/` any logo without crossOrigin) still renders and `canvas.toDataURL()` doesn't throw; hover redraw happens once per hover change, not per frame.
- [ ] **Step 2:** Run — FAIL. **Step 3:** Implement. **Step 4:** Run — PASS.
- [ ] **Step 5: Commit** `feat: canvas menu panel with hit testing`.

### Task 8: Lobby (Live now, My schools, Schools A–Z, school page)

**Files:**
- Create: `js/lobby-model.js`, `js/lobby.js`, `tests/lobby-model.test.js`

**Interfaces:**
- Consumes: `Striv` feed/favorites API in `data.js` (read `Vizio App/js/app.js` for how it loads the feed, live status and favorites, and mirror it), `Panel`, `getBrand`.
- Produces: `lobby-model.js` (pure): `liveNow(feed, liveIds, nowMs) -> [{school, camera}]` plus today's coming-up games sorted by start; `myschools(feed, favs)`; `lettersFor(schools) -> string[]` and `schoolsFrom(schools, letter)`; `schoolPage(feed, slug) -> {cameras, replays, upcoming}`.
- Produces: `lobby.js` exports `createLobby(stage, pointer, {onPlay(req)})` where `req = { kind: "live"|"vod", account, id, school, sport, title }`; tabs per spec mockup; star toggle saves favorites; loading state; **error state** "Can't reach striv.tv" + Retry when there's no feed and no cache.

- [ ] **Step 1: Write failing tests** for the model functions with a small fixture feed (two schools, one live camera via `fakelive`, one replay with sport "Volleyball"), including `lettersFor` only listing letters that have schools, and lobby error state: with `fetch` stubbed to reject and empty localStorage, the lobby's current view id is `"error"`.
- [ ] **Step 2:** Run — FAIL. **Step 3:** Implement. **Step 4:** Run — PASS.
- [ ] **Step 5:** Screenshot `?flat=1&fakelive=alma,crete` (lobby in the arena) and `?flat=1&school=alma`.
- [ ] **Step 6: Commit** `feat: VR lobby with live, schools and school pages`.

### Task 9: Player, screen and control bar; app flow

**Files:**
- Create: `js/player.js`, `js/controls.js`, `tests/controls.test.js`; Modify: `js/main.js`

**Interfaces:**
- Consumes: `Striv.resolvePlayback(account, kind, id) -> {ok, url} | {ok:false, message}`, `buildVenue`, `getBrand`, `venueOptions`, `sportForLive`, `SCREEN_SIZES`, `Panel`, `Pointer`, `createLobby`.
- Produces: `player.js` exports `createPlayer(stage) -> { screenMesh, play(req), pause(), resume(), seek(deltaSec), setVolume(0..1), setSize("normal"|"big"|"huge"), stop(), onState(fn(state)) }`, states `loading | playing | paused | ended | error(message)`; hls.js loaded lazily from jsDelivr, falling back to native HLS; `VideoTexture` with `SRGBColorSpace`; on `error`/live end, the screen shows the message text and a Back to lobby button.
- Produces: `controls.js` exports pure `controlButtons({kind, state}) -> string[]` and `createControls(stage, pointer, player, {onBack, onChangeVenue, onExit})`; bar shows a red LIVE tag when `kind === "live"`; bar auto-hides 4 s after last pointer activity; Change venue cycles basketball → volleyball → football → arena and saves the override per school in localStorage.
- `main.js` flow: start page → Enter VR → lobby in default arena → `onPlay(req)`: pick venue (override → req.sport → `sportForLive` → arena), swap `world` contents (dispose old geometries/textures), attach screen at `screenAnchor`, play. Back → stop, arena, lobby. Exit → `session.end()`. Recenter re-places `ui` and the screen relative to the current head yaw only.

- [ ] **Step 1: Write failing tests:** `controlButtons({kind:"live",state:"playing"})` = `["back","pause","volume","size","venue","recenter","exit"]` (no skip); vod adds `"rewind","forward"` after `"pause"`; state `paused` shows `"play"` instead of `"pause"`; state `error` = `["back","exit"]`. Player: `play({kind:"live",...})` with `resolvePlayback` stubbed to `{ok:false, message: Striv.NOT_LIVE}` ends in state `error` with that message.
- [ ] **Step 2:** Run — FAIL. **Step 3:** Implement. **Step 4:** Run — PASS.
- [ ] **Step 5:** In desktop Chrome (not headless), `?flat=1&play=<a real replay id from striv.tv>` — video plays on the screen with sound; ±10 s works.
- [ ] **Step 6: Commit** `feat: video screen, controls and lobby-to-venue flow`.

### Task 10: PWA, README, and headset check

**Files:**
- Create: `manifest.webmanifest`, `img/icon-192.png`, `img/icon-512.png` (Striv logo on white, made with `sips` from `img/icon.png`), `README.md`

**Interfaces:**
- Consumes: everything above.

- [ ] **Step 1:** Manifest: `name` "Striv VR", `display: "standalone"`, `start_url: "./"`, theme `#0b0b0d`, icons; link it from `index.html`.
- [ ] **Step 2:** README: what it is, run locally, test helpers, headset testing, updating logos (`tools/fetch-logos.py`), hosting + Meta Horizon Store packaging steps (`ovr-platform-util create-pwa`), "Unity later" note.
- [ ] **Step 3: Get adb.** Ask the user before downloading Google's Android platform-tools (`https://dl.google.com/android/repository/platform-tools-latest-darwin.zip`, ~13 MB) into `~/Library/Android/platform-tools`. User plugs the Quest in and accepts "Allow USB debugging". `adb devices` lists it.
- [ ] **Step 4: Headset check.** `adb reverse tcp:8643 tcp:8643`; on the Quest, Quest Browser → `http://localhost:8643/`. Check: Enter VR works; lobby readable and pointable with controllers and with hands; a replay plays in each venue; each venue holds 72 Hz (enable the Quest Browser WebXR performance HUD or watch `adb logcat -s VrApi` FPS lines); Recenter; Exit. Record the results in README "Tested on".
- [ ] **Step 5:** Fix anything the headset check finds (rerun tests).
- [ ] **Step 6: Commit** `feat: PWA manifest, README, headset-tested`. Ask the user before copying to Striv-Redesign `quest-app/` and pushing.
