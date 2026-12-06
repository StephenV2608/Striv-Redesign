# Striv VR for Meta Quest 3S

Watch Striv high-school games **courtside in VR**. Put on the headset, pick a school or game from a floating
Striv menu, and you're standing in a venue that matches the sport while the game plays on a big screen:

- **Basketball** → a high-school gym: hardwood with painted lines, the school's logo at center court, hoops,
  bleachers, school-color banners.
- **Volleyball** → the same gym with a volleyball court and net.
- **Football** (and soccer, baseball, softball, track) → a night stadium: striped turf, yard lines and numbers,
  end zones in school colors with the school's name, goalposts and light towers.
- **Everything else** (wrestling, concerts, graduations) → a dim Striv arena.

Styled like the striv.tv redesign. Design: `docs/2026-12-06-quest-theater-design.md`.
Build plan: `docs/superpowers/plans/2026-12-06-quest-courtside-vr.md`.

It's a WebXR web app: static files, no build step. three.js and hls.js load from jsDelivr.

## Try it on a computer

```bash
./serve.sh
```

Open http://localhost:8643/?flat=1 in Chrome. `?flat=1` shows the 3D scene in a normal window: drag to look
around, click to press buttons. (Without `?flat=1` the page shows the Enter VR start page.)

Test helpers (add to the address):

| Helper | Does |
| --- | --- |
| `?flat=1` | 3D view in a normal window (mouse) |
| `?venue=basketball\|volleyball\|football\|arena` | Show that venue (and force it while playing) |
| `?school=<slug>` | Open that school's page (or brand the `?venue=` with its colors) |
| `?play=<camera or replay id>` | Start playing it (click once to allow sound/video) |
| `?fakelive=alma,crete` | Show those schools' first camera as live |

Tests: `tools/run-tests.sh` (all) or `tools/run-tests.sh <name>` (one file in `tests/`). They run in headless
Google Chrome and print `RESULT PASS n`.

## Try it on the Quest 3S

WebXR needs HTTPS or `localhost`. Until the app is hosted, connect the headset to the Mac with a USB-C cable
and let it reach this Mac's server as `localhost`:

1. Developer Mode on (Meta Horizon phone app → your headset → Developer Mode).
2. Plug in, put the headset on and accept **Allow USB debugging**.
3. `adb reverse tcp:8643 tcp:8643` (Android platform-tools), with `./serve.sh` running.
4. In the Quest's browser open http://localhost:8643 and press **Enter VR**.

## In the headset

- Point with a controller (or your hand) and pull the trigger (or pinch) to press.
- **Lobby:** Live now · My schools · Schools (A–Z) · a page per school (watch live, star, replays, upcoming).
- **Watching:** point at the screen or press the trigger to bring up the control bar: ‹ Lobby, Pause/Play,
  ±10 s (replays), Sound, Screen size (Normal/Big/Huge), Venue (switch venues; remembered per school),
  Recenter, Exit VR. It hides after 4 seconds.
- You never move on your own; Recenter turns the scene to face where you're looking.

## How it works

| File | What |
| --- | --- |
| `js/data.js` | Reads striv.tv and Dacast (copy of the Vizio app's; keep the regexes in sync with `StrivKit/Parsers.swift`) |
| `js/venue-specs.js` | Venue sizes, line positions, colors, screen and viewer spots as plain data (a Unity version could read these) |
| `js/pick-venue.js` | Sport → venue; a live camera's sport comes from the school's game within ±3 hours |
| `js/venues/` | Builds the gym, stadium and arena from the specs (canvas-painted floors, merged meshes) |
| `js/branding.js` | School color, lettering color, abbreviation and bundled logo |
| `js/scene.js` | Renderer, VR session (`local-floor`, 72 Hz, foveation), flat mode, Recenter |
| `js/xr-input.js` | One pointer for controllers, hands and the mouse; controller and hand models |
| `js/ui-panel.js` | Canvas-drawn menu panels and hit testing |
| `js/lobby.js`, `js/lobby-model.js` | The lobby menus |
| `js/player.js`, `js/controls.js` | The video screen (hls.js → video texture) and the control bar |

Performance budget: under 150 draw calls (venues use 14–20), no real-time shadows, textures ≤ 2048 px.

### School logos

striv.tv's logo files don't allow other sites to draw them in 3D, so the app ships its own copies in
`img/logos/`. Refresh them when schools or logos change:

```bash
python3 tools/fetch-logos.py
```

A school without a bundled logo shows its abbreviation in its color.

## Getting it to people

1. **Host this folder on HTTPS** (Vercel, GitHub Pages, or a folder on striv.tv). Anyone can then open the
   address in the Quest browser and press Enter VR.
2. **Meta Horizon Store (optional):** web apps are listed as a packaged PWA. With a Meta developer account,
   package the hosted address with Meta's `ovr-platform-util create-pwa` (Bubblewrap-based) and submit it.
   `manifest.webmanifest` and the icons are already here.
3. Before release, copy three.js, hls.js and the controller/hand models into the folder instead of loading them
   from jsDelivr, so the app doesn't depend on another site.

## Unity later

If a native version is wanted, the venue layouts in `js/venue-specs.js` are plain data a Unity port can reuse;
`js/data.js` (or the Swift `StrivKit` parsers) would be ported to C#.
