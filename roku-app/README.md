# Striv TV — new Roku channel (v2.1)

A redesigned Roku channel for Striv. It uses the same Dacast live streams and
on-demand videos as striv.tv, and it looks like the striv.tv redesign
(`striv-html/redesign`): a light background, white rounded cards, Striv orange
`#f98315`, the Outfit and Inter fonts, and logo rings in each school's color.

## What's new compared to the current app

| Current app | New app |
|---|---|
| Plain dark grid: "Upcoming Streams" + "All Schools" | **Home**: a dark photo hero card that follows what you're on, then rows for **Live Now**, **Upcoming Events**, **Recent Videos** (newest from every school) and **All Schools** |
| You can't tell what's live | Streams are checked every 90 s. Live ones get a red **LIVE** pill, a live thumbnail and a row at the top of Home |
| Schools show "Primary/Secondary" | Every stream is listed as **Stream 1, Stream 2…** with its name from striv.tv and on/off-air status. Upcoming games offer a **Watch** button for each stream |
| No schedule | **Schedule** tab with the next 14 days, using the site's "Coming up" matchup cards: both team logos, the time, the sport, and the school's color on top |
| Text-list search | **Search** for schools *and* videos, with artwork |
| Data baked into the app | **Live from striv.tv**: schools, streams, replays and the schedule are read from the site every time the app opens and every 15 minutes |

## Folder layout

```
striv-tv-roku.zip        ← sideload this onto a Roku
app/                     ← channel source (BrightScript + SceneGraph)
  manifest
  source/main.brs
  components/
    MainScene.*          app shell, nav, back button, live/sync timers, deep links
    common/Config.brs    ← settings: live sync, colors, fonts
    common/StrivParse.brs  reads striv.tv pages (schools, channels, schedule)
    common/Utils.brs     networking, card data, dates
    tasks/               FeedTask (striv.tv sync), LiveCheckTask, PlaybackTask (Dacast)
    views/               Home, Hero, Schedule, Schools, Search, School, Player, NavBar, ChoiceDialog
    items/TileItem.*     the card used everywhere; LogoRing = logo in a school-color ring
  data/feed.json         built-in copy of the content (used if striv.tv can't be reached)
  data/school-colors.json  school colors from the redesign
  fonts/                 Outfit + Inter (free, SIL Open Font License)
  images/ui/             rounded-card, pill, ring and shadow shapes (generated)
preview/                 browser preview of the app (see below)
tools/
  build_feed.py          rebuilds app/data/feed.json (+ preview/feed.js) from striv.tv
  build_colors.py        copies school colors from striv-html/redesign/school-colors.js
  build_images.py        regenerates the shapes in app/images/ui/
```

## How the content works

1. When the app opens it shows the last saved copy right away. That's the copy saved
   on the Roku, or the one built into the app the first time.
2. In the background it reads **striv.tv** directly:
   - `/schools/` for the list of schools
   - each `/channel/<school>/` page for the logo, every live stream (with its
     name) and the latest 40 replays
   - `/upcoming-events/?date=…` for the next 14 days of the schedule
3. The screens update in place and the copy is saved for next time. This repeats
   every 15 minutes (`syncMinutes` in `Config.brs`).
4. When someone presses play, the Roku asks Dacast for a fresh stream URL
   (`playback.dacast.com/content/access`), the same call the web player makes.

No server, API key or scheduled job is needed.

## Adding a school

1. Add the school on striv.tv the way you do now (its `/channel/<name>/` page and an
   entry on the Schools page). **The Roku app picks it up automatically** the next
   time it opens, or within 15 minutes. No app update is needed.
2. For its logo ring to use the school's color, it needs an entry in
   `striv-html/redesign/school-colors.js`, the same file the website uses. Then run:
   ```bash
   python3 tools/build_colors.py
   ```
   Re-zip and update the app. Until then the ring uses Striv orange.
3. Optional: run `python3 tools/build_feed.py` so the built-in copy includes it too.

## Preview it in a web browser

`preview/index.html` copies the app's screens and design, reads striv.tv live
the same way, and plays the real Dacast streams and replays. Use it to review the
design on a computer. A final check on a real Roku is still needed.

```bash
python3 -m http.server 8765 --directory preview
```

Then open http://localhost:8765. Arrow keys move around, **Enter** is OK,
**Esc/Backspace** is Back, **\*** opens Search, and the mouse works too.

## Try it on a Roku (sideload)

1. On the Roku remote press **Home ×3, Up ×2, Right, Left, Right, Left, Right**.
   This opens Developer Mode. Enable it and set a password, and the Roku restarts.
2. On a computer on the same Wi-Fi, open `http://<roku-ip>` (the IP is shown on the
   Developer Mode screen; log in as `rokudev` with your password).
3. **Upload** `striv-tv-roku.zip` → **Install**. The channel launches right away.
4. To see logs or errors: `telnet <roku-ip> 8085`.

Rebuild the zip after changing anything in `app/`:

```bash
cd app && rm -f ../striv-tv-roku.zip && zip -qr ../striv-tv-roku.zip . -x '.*' -x '*/.*'
```

## Publishing to replace the existing channel

To keep current viewers (no reinstall), publish this as an **update to the existing
"Striv TV" channel** in the Roku Developer Dashboard, signed in with the account that
owns it:

1. Package it on the dev Roku (`http://<roku-ip>/plugin_package`) using that channel's
   signing key (the **rekey** step, with the original developer ID/password). Then
   upload the `.pkg` as a new version.
2. Before submitting, swap in high-res brand art:
   - `images/icon_fhd.png` 540×405, `images/icon_hd.png` 290×218
   - `images/splash_fhd.png` 1920×1080, `images/splash_hd.png` 1280×720
   - `images/logo-dark.png` (top bar) and `images/logo.png` (player), as transparent
     PNGs about 2× their display size
3. Update the store screenshots with the new screens.

## Notes / limits

- The app reads striv.tv's HTML, so a change to how the school or schedule pages
  are built could break it. The patterns are in `components/common/StrivParse.brs`,
  with copies in `tools/build_feed.py` and the preview. If the site can't be read,
  the app keeps showing the last good copy. A small JSON endpoint on the WordPress
  site would be the sturdier long-term option.
- Videos aren't grouped by sport, because many titles don't say the sport (e.g.
  "Milford vs Clatonia"). Home shows the newest videos from every school, and
  each school's page shows its videos newest first. Search still finds a sport
  when it's in the title.
- The schedule doesn't say which stream a game is on, so the event pop-up offers
  every stream for that school.
