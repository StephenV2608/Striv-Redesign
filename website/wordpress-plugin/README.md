# Striv Redesign plugin: guide for the striv.tv developer

Prepared for Christian Schleif (Striv Developer), with Taylor Siebert (CEO & Founder) and Nathan Ladehoff (President of Striv Education).

The new Striv look as a WordPress plugin for **striv.tv**. It adds stylesheets and
scripts on top of Striv's existing theme. It doesn't edit the theme or touch the
database apart from one setting, and turning it off brings the old look straight back.

| | |
|---|---|
| **Download** | [`dist/striv-redesign-1.4.2.zip`](dist/striv-redesign-1.4.2.zip) in this folder ([direct download](https://github.com/StephenV2608/Striv-Redesign/raw/main/website/wordpress-plugin/dist/striv-redesign-1.4.2.zip)) |
| **Current version** | 1.4.2 |
| **Needs** | WordPress with Striv's own `striv` theme active, PHP 7.4 or newer |
| **Source** | [`striv-redesign/`](striv-redesign/) in this folder |
| **Preview of the design** | strivrefreshed.wpcomstaging.com (runs a standalone demo theme, not this plugin) |

---

## Install

1. **Test on a staging copy of striv.tv first.** It needs Striv's real theme and pages to look right.
2. WordPress admin → **Plugins → Add New → Upload Plugin** → choose the zip → **Activate**.
   On a multisite network, activate it on the main striv.tv site, not network-wide.
3. If the older **Striv Dashboard Reskin** plugin is active, deactivate it. This plugin replaces it,
   and WordPress shows a warning while both are on.
4. **Settings → Striv Redesign** has two settings. **Who sees the new look:**

   | Setting | Who sees the new look |
   |---|---|
   | Off | Nobody (staff can still preview with `?newlook=on`) |
   | Staff preview *(default after install)* | Signed-in staff (editors and admins: `edit_others_posts`), plus anyone who opens a page with `?newlook=on` |
   | Everyone | All visitors (anyone can opt out with `?newlook=off`) |

   **Dark mode** (new in 1.4.0):

   | Setting | Who gets dark mode and the sun / moon button |
   |---|---|
   | Off | Nobody: everyone sees light, the button is hidden |
   | Staff preview *(default after install)* | Signed-in staff (`edit_others_posts`) |
   | Everyone | Every visitor who sees the new look |

   Dark mode follows the visitor's device (`prefers-color-scheme`) until they press the
   button; their choice is then kept in their browser (`localStorage` key `srd-theme`).
   Pressing it back to what the device says clears the choice, so it follows the device again.
   It runs on the redesigned pages and on Schedule (`upcoming-events`), Sponsors and Support
   (`srd_is_redesigned_page()`). Product (built with Elementor) and the Blog use their own colors
   and stay light. On Support, the HubSpot form draws inside its own frame, so `striv-dark.js`
   adds its dark rules inside that frame.
   Sites can override it with the `srd_dark_enabled` filter.

5. `?newlook=on` / `?newlook=off` on any URL is remembered in a `srd_newlook` cookie for 30 days.
   Staff also get a switch in the admin bar, and signed-in schools get a "Switch to classic look"
   link on their dashboard. Sites can override the decision with the `srd_is_enabled` filter.

**To update:** upload the new zip and choose **Replace current with uploaded**.
**To roll back:** set it to Off, or deactivate it. Nothing needs cleaning up.
**To uninstall:** deactivate and delete. Remove the `srd_mode` and `srd_dark` rows in `wp_options` if you want.

---

## What it changes, page by page

It decides which files to load with ordinary WordPress checks in `wp_enqueue_scripts`:

| Page | Check in the code | Files loaded (from `assets/`) |
|---|---|---|
| Every page | always | `striv-site.css`, `striv-site.js`, Inter font from Google Fonts; the site icon is swapped for the new Striv logo (`get_site_icon_url` filter) |
| Home | `is_front_page()` | `striv-home.css/.js`, `school-colors.js` |
| School channel pages | `is_singular( 'channels' )` | `striv-channel.css/.js`, `school-colors.js` |
| Schools | `is_page( 'schools' )` | `striv-schools.css/.js`, `school-colors.js` |
| About | `is_page( 'our-team' )` | `striv-about.css/.js` |
| Contact | `is_page( 'contact' )` | `striv-contact.css/.js` |
| Privacy / Terms | `is_page( array( 'privacy-policy', 'terms-of-service' ) )` | `striv-legal.css/.js` |
| School dashboard, signed in | `is_page( 1854 )` and logged in | `dashboard-reskin.css/.js`, `dashboard-demo.css/.js`, `school-colors.js` |

With dark mode on, every redesigned page also gets an inline script at the top of `<head>`
(`striv-dark-boot.js`, so the page is drawn dark from the start with no white flash),
`striv-dark.css` (loaded after every other style) and `striv-dark.js` (the button, in the footer).

If striv.tv's page IDs or slugs ever change, update the constants and checks at the top of
`striv-redesign.php` (`SRD_DASHBOARD_PAGE = 1854`, `SRD_CHANNEL_TYPE = 'channels'`).

### The school dashboard (page 1854)

The home screen of the dashboard is laid out like the demo on strivrefreshed: welcome header,
Striv Score gauge and rank, 7-day analytics cards, Quick actions, score breakdown and leaderboard.

- Striv's own markup stays in place. `dashboard-demo.js` adds elements around it and **moves**
  Striv's existing `.home-card` elements into the Quick actions grid (moved, not copied, so
  Striv's jQuery click handlers and links still work). It also adds a BroadcastOps card.
- Every screen, form, save and upload is still Striv's own. New buttons forward their click to
  `#sidebar-options a[rel="..."]`, the same thing Striv's home cards do.
- The plugin's elements never use the class `item`, because Striv hides every `.item` when it
  switches screens. Layout rules for `#page-home` skip it while Striv has it hidden
  (`:not([style*="none"])`).
- The school's channel ID comes from `input[name="channel_id"]` (or `[data-channelid]`) on the page.

### Outside services the browser calls

All of these are read-only and already used by striv.tv or the demo:

| Host | What for |
|---|---|
| `ws.striv.tv/points/` | Striv Score, rank, score breakdown, leaderboard |
| `striv.tv/wp-content/themes/striv/apis/analytics/get-analytics.php` | 7-day Web, Plays, Roku and Fire numbers |
| Dacast CDN (`*.dacast.com`) | "Live now" on the home page: checks which school streams are live |
| `google.com/maps` | The map link to Striv's address on Contact (a plain link) |
| `fonts.googleapis.com` | Inter font |
| `broadcast-ops.com` | BroadcastOps links (the logo is bundled in `assets/img/`) |

### What it does **not** do

- No theme files are edited, and no template is replaced.
- No database tables are created, and no school (Channel), user, event or video is written to.
  The only things it saves are the `srd_mode` and `srd_dark` options.
- It doesn't hook `template_redirect` or Channel save hooks, so it can't block a page or a dashboard form.

---

## Checklist for the staging test

- [ ] Plugin activates with no PHP notices (check `debug.log`).
- [ ] Home, a school channel page, Schools, About, Contact, Privacy and Terms all look right.
- [ ] Sign in as a school. The dashboard home shows the welcome name, Striv Score, analytics and leaderboard.
- [ ] Click every Quick actions card and sidebar link: each opens the right screen.
- [ ] Save something real on a dashboard form (an event, a score), and upload a video.
- [ ] Check a phone: on the dashboard the menu button opens the sidebar.
- [ ] Dark mode: set your device (or browser) to dark, or press the sun / moon button next to
      Dashboard. Check the same pages, Schedule, Sponsors, the Support form and the school dashboard, then switch Dark mode to Everyone
      or Off in Settings when you're happy.
- [ ] `?newlook=off` brings back the old look. Setting it to Off in Settings does the same for everyone.

---

## Changing the design

The source is plain CSS and JavaScript, with no build tools or npm.

| To change | Edit | Then |
|---|---|---|
| Site-wide, home, channel, schools, about, contact, legal | `website/striv.tv-redesign/redesign/` | run the build |
| Dashboard base styles | `website/bookmarklet/dashboard-reskin.css` | run the build |
| Dashboard demo layout, BroadcastOps button | `striv-redesign/assets/dashboard-demo.*`, `dashboard-reskin.js` (edited in place) | run the build |
| Dark mode colors | Nothing for most changes: the build regenerates `striv-dark.css` from the design files. For things it can't guess, add a rule after `/* @fixes */` in `website/striv.tv-redesign/redesign/striv-dark-base.css` | run the build |
| Which files load where, settings | `striv-redesign/striv-redesign.php` | bump `Version` and `SRD_VERSION` |

```bash
cd website
python3 build-wordpress.py        # rebuilds dark mode, copies the design files in and builds wordpress-plugin/striv-redesign.zip
```

Bump the version in **both** the plugin header and `SRD_VERSION`, because browsers cache the files by that number.
Then copy the zip to `dist/striv-redesign-<version>.zip` so the download stays in the repo.

### How dark mode is built

`website/make-dark.py` reads every design stylesheet and writes a dark override for each rule
that sets a light background, dark text, a light border or a shadow, all scoped to
`html[data-srd-theme="dark"]`. The top of `striv-dark-base.css` (dark color tokens, the button)
goes first, the generated rules next, and the hand-written fixes after `/* @fixes */` last so they
win (logos that need white tiles, Striv's white logo in the top bar, and so on). So a color changed
in a design file gets its dark version automatically on the next build.

### Tests

```bash
cd website
rm -rf /tmp/plug && mkdir /tmp/plug && unzip -q wordpress-plugin/striv-redesign.zip -d /tmp/plug
php tests/plugin-test.php /tmp/plug/striv-redesign
```

This runs the plugin's PHP against a stubbed WordPress: the Off / Staff preview / Everyone switch,
the files each page loads (and that every file is in the zip), the settings screen, dark mode
(who gets it, which pages, and that its styles load last), and that nothing writes to schools. It needs only PHP. See [`../tests/README.md`](../tests/README.md).

---

Questions about the design: Stephen Vance (Striv).
