# Roku app: recovered files

Rebuilt on 2026-12-02 from the history of the "Striv Roku app" Claude session
(Dec 1, 2026), after the old computer was replaced. Every file write and edit from
that session was replayed in order: 14 of 14 edits applied cleanly.

## What's here
- `app/`: the full channel source (BrightScript + SceneGraph), version 2.1
- `striv-tv-roku.zip`: rebuilt from `app/`, ready to sideload (69 files, the same count
  as the old session's last build)
- `app/data/feed.json`: re-downloaded from striv.tv on 2026-12-02. It's the built-in
  backup copy; the app reads striv.tv live when it opens.
- `app/fonts/`: Outfit and Inter, re-downloaded from Google Fonts
- `app/images/`: icons and splash screens re-rendered from `store/art/poster.html`, and the
  top-banner background (`hero.jpg`) re-rendered from `store/art/hero-bg.html`; logos
  re-downloaded from striv.tv
- `preview/`: the browser preview of the app
- `store/`: Channel Store description, poster and splash art
- `tools/`: feed, color, image, install and screenshot scripts
- `PUBLISHING.md`: the step-by-step publishing guide

## Not recoverable from the history
- **Store screenshots** (`store/screenshots/`, `store/roku-screens/`): these were taken
  from your Roku on your home Wi-Fi. Retake them with `tools/roku_screenshot.sh` once
  the app is sideloaded, or with `tools/make_screenshots.sh` from the browser preview.
- **The rendered promo video** (`brag-output/`): only its plan and scripts are here.

## Small differences from the original
- `feed.json` holds today's striv.tv data, not Dec 1's.
- Images were resized with a different tool (Pillow, not macOS `sips`), so file sizes
  differ slightly. The pictures are the same.

## Before publishing
Test on a real Roku first: sideload `striv-tv-roku.zip` (see README.md), and check that
the text no longer cuts off, the cards line up, and Home shows Recent Videos. Those were
the last fixes made on Dec 1, and they were confirmed on the TV then.
