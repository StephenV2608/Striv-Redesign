# Striv redesign

This folder is a copy of the `striv.tv` site download with the new design applied.
The original `striv.tv` folder next to it is untouched.

## Where the design lives

Everything is in this `redesign/` folder, and every page links to it:

| File | Used on | What it does |
|---|---|---|
| `striv-site.css` | every page | Shared look: colors, font, top bar, buttons, cards, footer, login screen |
| `striv-site.js` | every page | Adds the BroadcastOps button; adds "Preview the new dashboard" on the login screen |
| `striv-channel.css` | channel pages | Channel page design: hero banner (logo ring in the school color), live player, on-demand video grid, side column |
| `striv-channel.js` | channel pages | Builds that layout from each school's existing page (works for every school) |
| `previous-channel-design/` | (not used) | The earlier channel design based on the Striv TV-Channel-Page-2026 project, kept for reference |

To change a color or the font for the whole site, edit the variables at the top of `striv-site.css`
(channel pages use the same variables). School colors come from `school-colors.js`.

## The dashboard

- `dashboard/index.html`: the login screen, restyled.
- `dashboard/app.html`: the new signed-in dashboard (a copy of `Striv Dashboard/dashboard.html`).
  Use the menu in its top bar, or add `?school=milford`, to switch schools.

## Notes

- Pages load images, video and live data from striv.tv, so be online when viewing them.
- Logging in, saving forms and searching only work on the real striv.tv site.
- If `dashboard.html` changes, copy it here again as `dashboard/app.html`.

## Images (redesign/img/)

The home page photo (web-sized to 2200 px, about 450 KB), the BroadcastOps photo and logo, and the Striv Education logo are saved here, so nothing depends on Google Drive or other sites. The scripts find this folder next to themselves, and build-wordpress.py copies it into the theme and plugin (assets/img/). To change a photo, replace the file with one of the same name and rebuild.
