# Striv for Vizio TVs

A Vizio SmartCast app for Striv. Vizio TV apps are web pages: Vizio's TV browser (Chromium) opens the app's web
address full screen and the remote's buttons arrive as keyboard keys. So this folder is a small static website —
no build step, no server code.

It has the same screens as the Apple TV app: **Home** (hero, Live now, My schools, Coming up, all schools),
**Schools**, **Schedule** (a row per day), **Search** (on-screen keyboard), a page per **school** (watch-live
buttons, star, replays, upcoming games) and a full-screen **player**. Styled like the striv.tv redesign; the
hero photo and logos come from the site.

Screenshots: `docs/screenshots/`

## Try it on a computer

```bash
cd vizio-app && python3 -m http.server 8642
```

Open http://localhost:8642 in Chrome and use the arrow keys, Enter (OK) and Escape or Backspace (Back).

Test helpers (add to the address): `?tab=schools|schedule|search`, `?school=<slug>`,
`?fakelive=alma,crete` (show those schools as live), `?keys=down,right,ok` (press remote keys after loading),
`?native=1` (use the browser's own HLS player instead of hls.js).

## Remote buttons

| Button | Does |
| --- | --- |
| Arrows | Move between cards and buttons |
| OK | Open / play; in the player, pause and resume |
| Back | Close the player, go back a page, then to Home, then to the top bar, then "Exit Striv?" |
| ◀ ▶ in the player, ⏪ ⏩ | Skip 10 seconds (replays) |
| ▶ ⏸ ⏹ | Play, pause, stop |

## How it works

- `js/data.js` reads striv.tv directly, like the Roku and Apple apps (there is no API): the schools list, every
  school's channel page and the next 14 days of `/upcoming-events/`. striv.tv and Dacast both send
  `Access-Control-Allow-Origin: *`, so a web app on any address can read them. The regexes are ports of
  `StrivKit/Parsers.swift` — if striv.tv's HTML changes, change both.
- The last good copy is kept in the TV's local storage, so the app opens instantly; striv.tv is re-read every
  15 minutes. Every 90 seconds it asks Dacast which cameras are on air (not striv.tv).
- Video: Dacast's playback endpoint gives an HLS address, played with **hls.js** (loaded from jsDelivr,
  `hls.js@1.5.17`), falling back to the browser's own HLS support.
- Favorites ("My schools") are saved on the TV.
- `data/school-colors.json`, the fonts and images are copies from the iPhone/Apple TV app.
- Written for older Vizio TVs' Chromium: no `?.`/`??`, no flex `gap`. The 1920×1080 layout scales to the
  browser's size (many Vizio TVs render web apps at 1280×720).

## Getting it onto Vizio TVs

Vizio doesn't take an app package like Roku; it lists a **hosted web address** after review.

1. **Host this folder** on HTTPS (any static host — e.g. Vercel, GitHub Pages, or a folder on striv.tv such as
   `striv.tv/vizio/`). Every file here is static.
2. **Apply to Vizio's content partner program** (vizio.com → Partners / Platform+), and give them the address.
   Vizio's partner team supplies their developer docs, the SmartCast test setup and their certification
   checklist.
3. When you're in, add **Vizio's Companion Library** script they give you to `index.html` (it adds things like
   closed captions, text-to-speech and their exit call — `exitApp()` in `js/app.js` already uses
   `VIZIO.exitApplication()` when it's there) and check the key codes on a real TV.
4. Before release: consider copying `hls.min.js` into `js/` instead of loading it from jsDelivr, so playback
   doesn't depend on a second site.
