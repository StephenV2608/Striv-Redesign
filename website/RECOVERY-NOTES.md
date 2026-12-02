# Striv Dashboard: recovered files

Rebuilt on 2026-12-02 from the history of the "Striv Website" Claude session
(Nov 21 – Dec 1, 2026), after the old computer was replaced. Every file write and edit
from that session was replayed in order: 100 of 100 edits applied cleanly.

Put this folder back at `~/Desktop/Striv Dashboard`. The scripts expect that location.

## What's here (all the code that was written)
- `striv.tv-redesign/redesign/`: the redesign styles and scripts (site, home, schools,
  channel, about, contact, legal pages, school colors)
- `wordpress-theme-demo/striv-2026-demo/`: the "Striv 2026 Demo" theme code
  (functions.php, inc/ for schools, scoreboard, sponsors, team, site pages, dashboard API, export)
- `wordpress-theme/striv-2026/`: the earlier child-theme version
- `wordpress-plugin/`: the Striv Redesign and Dashboard Reskin plugins
- `wordpress-shared/`: the lock-a-school code, the HTML build and school extraction scripts
- `bookmarklet/`, `clean-preview/`, `html-style/`, `dashboard-modern.html`, `test-events/`
- `undo/`: the backup copies the session made before each round of changes
- `build-wordpress.py`: rebuilds the theme and plugin zips

## Not recoverable from the history (copy these back from elsewhere)
These were your own files or downloads, not code the session wrote:
1. `striv.tv/`: your saved copy of the whole striv.tv site, including `striv.tv/striv-score/`
   (the scoreboard app files)
2. The redesigned HTML pages in `striv.tv-redesign/` (index.html, schools, channel pages, ...).
   Scripts generated these from your `striv.tv/` copy.
3. ~~`striv.tv-redesign/redesign/img/`~~ **Recovered 2026-12-02**: the hero photo,
   BroadcastOps photo and logo, Striv Education logo and site icons were downloaded from
   the live theme on strivrefreshed. They're identical to what's live.
4. `dashboard.html`, plus "few 1 - labeled.html" from your Final Project folder
   (made from HTML you pasted into the chat)

`build-wordpress.py` builds the **Striv Redesign plugin** (`wordpress-plugin/striv-redesign.zip`)
and the child theme now; this was tested on 2026-12-02. It then stops with an
`extract-schools.py` error on the demo theme step, which still needs items 1–2.
That error doesn't affect the plugin zip, which is already written by then.

## The live site is safe
The finished theme is still installed and active on strivrefreshed.wpcomstaging.com
("Striv 2026 Demo"). To get an exact copy of what's live, including the pages and images
above, turn on SFTP for that site in WordPress.com and download
`wp-content/themes/striv-2026-demo`.
