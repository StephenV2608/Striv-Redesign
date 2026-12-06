# Striv for Meta Quest 3S — "Courtside" VR design

Date: 2026-12-06 · Status: draft for approval

## Intent

Striv viewers put on a Meta Quest 3S and are **standing in a digital venue that matches the sport** while the
game plays on a big screen in front of them: a basketball court for basketball, a football field for football,
a volleyball court for volleyball. It should feel like being at the game, in the striv.tv redesign's look (not
the Roku app's), with the school's colors and logo in the venue.

## Goals

- An immersive VR app (WebXR) for the Quest 3S: pick a school or game inside the headset, then watch it in the
  right venue.
- Three venues: **basketball court**, **volleyball court**, **football field**. The sport is chosen automatically.
- Live games (Dacast live cameras) and replays (Dacast VODs), the same content as the Vizio/Apple TV apps.
- Works with Quest controllers (pointer rays + trigger) and hand tracking (point + pinch).
- The school's colors and logo on the venue (center-court logo / midfield logo, banners).
- Built so a native Unity version could be made later from the same venue specs (see "Unity later").

## Non-goals (v1)

- Photoreal venues, 3D crowds or players, 360° photos.
- Search with a VR keyboard (use an A–Z jump strip on the school list instead).
- Accounts, sign-in, purchases, chat, multiplayer / watching together.
- Push notifications or reminders.
- A flat (non-VR) browsing UI — the Vizio app already covers flat screens.

## Anti-goals (would be a failure even if it works)

- Motion sickness: no moving the viewer's position on its own, no camera shake, no forced turns. The viewer
  stays put; the menus come to them.
- Below the headset's frame rate (Quest 3S: 72 Hz minimum). Smooth beats pretty.
- Fake crowd noise or anything mixed over the real broadcast audio.
- Looking like the Roku app.

## Constraints

- **Hardware:** Meta Quest 3S (Snapdragon XR2 Gen 2, 1832×1920 per eye). Quest Browser (Chromium) supports
  WebXR, Media Source Extensions (hls.js) and video textures.
- **HTTPS:** WebXR needs HTTPS (or `localhost`). Testing on the headset before hosting exists: `adb reverse`
  a local server port so the Quest sees it as `localhost`, or the Immersive Web Emulator extension in desktop
  Chrome.
- **Testing on a real headset:** the user has a Quest 3S with Developer Mode (confirmed 2026-12-06). Each
  milestone ends with a check on the headset over USB (`adb reverse` to a local server): frame rate holds
  72 Hz (Quest Browser's WebXR performance HUD / `ovrgpuprofiler`), video plays on the screen, controllers and
  hand tracking both work, and nothing feels uncomfortable. The emulator is for quick checks between them.
- **Data:** no Striv API. Reuse the Vizio app's `js/data.js`, which reads striv.tv pages and Dacast directly
  (both send `Access-Control-Allow-Origin: *`). Keep the regexes in sync with `StrivKit/Parsers.swift` and the
  Vizio copy.
- **Video in 3D:** the video is drawn onto a 3D screen (three.js `VideoTexture`). That needs CORS-clean video;
  hls.js feeds the `<video>` from a same-origin MediaSource, so Dacast streams qualify.
- **School logos (checked on the live site):** striv.tv pages send CORS `*`, but the logo image files under
  `striv.tv/wp-content/uploads/` do **not**, so they can't be drawn into WebGL textures or the canvas menu
  (a tainted canvas breaks the whole panel). *Builder's call (Claude):* bundle the school logos into the app
  (`img/logos/<slug>.png`) with a small refresh script that downloads them from striv.tv, and fall back to the
  school's abbreviation in its colors (as the Vizio app does) for any school without a bundled logo. If
  striv.tv later sends `Access-Control-Allow-Origin` on uploads, or the host gets an image proxy, switch to
  loading them live. Dacast replay thumbnails are CORS-clean and load live.
- **Look:** striv.tv redesign colors, fonts and logos (copies already in `Vizio App/`: fonts, `img/logo*.png`,
  `data/school-colors.json`).
- **Store:** the Meta Horizon Store takes web apps packaged as a PWA (Meta's `ovr-platform-util create-pwa` /
  Bubblewrap). Needs HTTPS hosting and a Meta developer account. Not part of v1's build; v1 ships the PWA
  manifest and icons so packaging is a later step.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (picked)** | WebXR web app with three.js; venues built in code from simple shapes and canvas-drawn textures | Reuses the Vizio data/video code; runs in Quest Browser immediately; stylized, not photoreal |
| B | 360° photos of real gyms/stadiums plus a video screen | More realistic, but needs licensed 360° photos per sport and has no head-movement depth |
| C | Native Unity app | Best visuals and performance; full rebuild, shares no code, needs Unity + Meta dev setup + 3D models |

The user picked **A for now**, with **C possible later** if they choose.

## What the user sees

### 1. Start page (flat, in Quest Browser)
Striv logo on the striv.tv dark background, a short line ("Watch Striv games courtside in VR") and one big
**Enter VR** button (WebXR requires a click to start). If WebXR isn't available, the page says so and links to
striv.tv.

### 2. Lobby (in VR)
The viewer stands in a neutral, dimly lit Striv arena (default venue) with a large curved **menu panel** in front
at a comfortable distance (~1.8 m, slightly below eye level):

```
 ┌──────────────────────────────────────────────────────────┐
 │  STRIV        [ Live now ] [ My schools ] [ Schools ]    │
 │                                                          │
 │  ● LIVE  Alma Cardinals      ● LIVE  Crete Cardinals     │
 │  [logo]  Basketball          [logo]  Volleyball          │
 │                                                          │
 │  Coming up: Fri 7:00 PM  Wilber-Clatonia at Crete (FB)   │
 └──────────────────────────────────────────────────────────┘
```

- Tabs: **Live now** (on-air cameras plus today's coming-up games), **My schools** (starred), **Schools**
  (all, with an A–Z strip).
- Picking a school opens its page on the panel: Watch live button(s), star toggle, replays (thumbnails), upcoming
  games.
- Picking a live camera or replay → that game's venue loads and it plays.

### 3. Venue (watching)
- **Basketball:** hardwood floor with painted lines, school logo at center court, hoops and backboards, a few
  rows of bleachers behind the viewer, gym lights, school-color banners on the walls. The viewer stands
  courtside at half court.
- **Volleyball:** same gym, volleyball lines and a net instead of hoops.
- **Football:** night stadium: turf with yard lines and numbers, end zones in school colors with the school name,
  goalposts, light towers, dark sky. The viewer stands on the sideline at the 50.
- **The screen:** a large screen (jumbotron) across the playing surface facing the viewer, ~16:9, sized to fill a
  comfortable view. The game video plays on it with its own audio.
- **Controls:** pointing at the screen (or pressing a controller button / palm-up gesture) shows a small control
  bar under the screen: Back to lobby · Play/Pause · −10 s / +10 s (replays only) · Volume · Screen size
  (Normal / Big / Huge) · Recenter · Exit VR. It hides after a few seconds of no pointing.
- Live games show a red LIVE tag on the control bar; when a live stream ends or fails, a message appears on the
  screen with a Back to lobby button.

## How the sport picks the venue

1. Replays and scheduled games carry a sport (`sportOf(title)` / the schedule's sport class in `data.js`).
2. Live cameras don't. Use the school's schedule: a game for that school starting within ±3 hours of now →
   its sport. Otherwise the default venue.
3. Mapping: Basketball → basketball court · Volleyball → volleyball court · Football → football field ·
   Soccer, Baseball, Softball, Track & Field → football field without yard numbers (builder's call: outdoor
   sports get the stadium) · everything else (Wrestling, Music & Arts, Graduation, Other, unknown) → the
   default Striv arena.
4. A **Change venue** choice on the control bar lets the viewer override the pick.

## Technical shape

- **Folder:** `Desktop/Striv Dashboard/Quest App/` (working copy), pushed to the Striv-Redesign repo as
  `quest-app/`, like `vizio-app/`. Static files, no build step.
- **Libraries:** three.js (pinned version, ES modules via an import map from jsDelivr) and hls.js 1.5.17 (same
  as Vizio). Before store release, copy both into the folder instead of loading from jsDelivr.
- **Modern JS is fine** (ES modules, `?.`): the Quest Browser is current Chromium, unlike Vizio's old TVs.
- **Files (suggested):** `index.html` (start page), `js/data.js` (copied from Vizio, unchanged API),
  `js/venues/*.js` (one builder per venue), `js/venue-specs.js` (dimensions, line positions, colors as plain
  data), `js/ui-panel.js` (menu panel drawn to a canvas texture, hit-tested by ray UV), `js/player.js`
  (hls.js → video texture), `js/xr-input.js` (controllers + hands → one "pointer" interface),
  `manifest.webmanifest`, icons.
- **Menus:** drawn with Canvas 2D onto a texture (fonts and the striv.tv look carry over) and redrawn only when
  they change. Pointer rays hit the panel mesh; the hit's UV maps to canvas coordinates for buttons.
- **Performance budget:** under ~150 draw calls, no real-time shadows, baked or vertex-color lighting, merged
  static geometry per venue, textures ≤2048 px, foveation on, video texture 1080p max.
- **Saved on the headset (localStorage):** starred schools, last data copy (as Vizio does), screen size,
  venue overrides.
- **Test helpers (URL):** `?venue=basketball|volleyball|football|arena`, `?school=<slug>`,
  `?play=<dacast id>`, `?fakelive=alma,crete`, `?flat=1` (render the scene in a normal window with mouse look,
  for desktop and headless screenshots).

## Unity later

Keep everything a Unity port needs in plain data: `venue-specs.js` exports JSON-shaped objects (court sizes,
line coordinates, bleacher rows, screen placement, color slots), and the menu layout is described the same way.
A Unity version would rebuild the scenes and port `data.js` to C# (the Swift `StrivKit` parsers are a second
reference).

## Left to the builder

- three.js version and exact module layout.
- Exact venue dimensions, materials and lighting, within the look above and the performance budget.
- Panel sizes, distances and animation details within comfort guidelines.
- How "Recenter" works (re-place panel and screen in front of the current head direction).
- Hand-tracking gesture details beyond point + pinch.

## Open for the user later (not blocking v1)

- Where to host (Vercel, GitHub Pages, or a folder on striv.tv) — same open question as the Vizio app.
- Whether to apply to the Meta Horizon Store (needs a Meta developer account).
