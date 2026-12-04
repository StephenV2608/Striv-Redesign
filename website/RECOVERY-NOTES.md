# Striv Dashboard: recovered files

Rebuilt on 2026-12-02 after the old computer was replaced, from two sources:

1. **The live demo theme on strivrefreshed.wpcomstaging.com**: every page, style,
   script, image and the scoreboard app was downloaded from it. These are the exact
   files that were live as of the Dec 1 install.
2. **The history of the "Striv Website" Claude session** (Nov 21 – Dec 1, 2026): every
   file write, edit and shell step was replayed in order, for the code that can't be
   downloaded from a website (PHP and the build scripts).

The replay was checked against the live site: every style and script it rebuilt matches
the live file byte for byte, except where the original step needed a file from your old
computer (the two school-data lists in `school-colors.js`) or you ran a command yourself
(the "Schools on Striv" label). The live versions are used for those.

Put this folder back at `~/Desktop/Striv Dashboard`. The scripts expect that location.

## What's here
- `striv.tv-redesign/`: the redesigned site: all pages (home, schools, the 25 school
  channel pages, schedule, about, contact, policies, blog, dashboard preview) and
  `redesign/`, the styles, scripts and images
- `striv.tv/striv-score/`: the Striv scoreboard app (`StrivScorePlus.html` and its files)
- `dashboard.html`: the dashboard design (from the live `dashboard/app.html` copy)
- `wordpress-plugin/`: the **Striv Redesign** plugin for the real striv.tv, and the older
  Dashboard Reskin plugin
- `wordpress-theme-demo/striv-2026-demo/`: the "Striv 2026 Demo" theme (what's on
  strivrefreshed)
- `wordpress-theme/striv-2026/`: the child-theme version
- `wordpress-shared/`: the lock-a-school code, the HTML build and school extraction scripts
- `bookmarklet/`, `clean-preview/`, `html-style/`, `dashboard-modern.html`, `test-events/`
- `undo/`: the backup copies the session made before each round of changes
- `build-wordpress.py`: builds all three packages

## Building
```bash
python3 build-wordpress.py
```
Tested on 2026-12-02. It builds all three: `wordpress-plugin/striv-redesign.zip`,
`wordpress-theme/striv-2026.zip` and `wordpress-theme-demo/striv-2026-demo.zip`. The
school list it generates matches the live one exactly. All 16 PHP files pass a syntax
check, and the plugin's page loading was tested on simulated pages with no warnings.

## Not recovered
- The rest of your saved copy of striv.tv (`striv.tv/` beyond the scoreboard). The build
  doesn't need it any more, because the redesigned pages are back.
- "few 1 - labeled.html" from your Final Project folder (made from HTML you pasted into
  the chat). It isn't part of the website.

## What the plugin includes
The **Striv Redesign** plugin is what goes on the real striv.tv. It restyles the home
page, school channel pages, Schools page, About, Contact, the two policies and the
dashboard, and adds the BroadcastOps button on the dashboard. (The school lock was
removed from the plugin in version 1.2.0; the child theme and the demo theme still have
their own.) It
doesn't include the demo theme's own admin tools (scheduler, sponsors, About team editor,
Site images, scoreboard team manager). Those exist only in the demo theme.
