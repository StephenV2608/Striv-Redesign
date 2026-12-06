=== Striv Redesign ===
Version: 1.3.1
Requires PHP: 7.4

The new Striv look as a plugin: switch between the old and new design in one click.

== What it does ==

Adds styles and scripts on top of the existing Striv theme. Nothing in the theme
changes, so turning it off brings the old look straight back.

* Every page: new font, top bar, buttons, cards, footer and login screen.
* Home page: photo hero with school search, Coming up matchups, school preview,
  Striv Education, BroadcastOps feature, partners, app band, closing banner.
* School channel pages: hero banner with the logo ring in the school's color,
  live player, on-demand video grid, Coming up / scores / links / sponsors.
* Dashboard (signed in): the demo dashboard layout over Striv's real dashboard:
  sidebar with Main/Account groups, "Welcome back" header, live Striv Score
  gauge with rank, 7-day Web & Mobile / Plays / OTT cards with sparklines,
  Quick actions (Striv's own home cards in the demo's order and 4-column grid,
  plus a BroadcastOps card), score breakdown and leaderboard. The school name
  is in the school's color, the top bar has a search box that filters the
  Quick actions, and on phones the sidebar opens from a menu button.
  Every screen, form and link is still Striv's own. Plus the BroadcastOps
  button and a "Switch to classic look" link.

== Turning it on ==

1. Test on the staging site first.
2. Plugins → Add New → Upload Plugin → choose striv-redesign.zip → Activate.
   On multisite, activate it on the main striv.tv site, not network-wide.
3. Settings → Striv Redesign:
   * Off: old look for everyone.
   * Staff preview (default): signed-in staff see the new look.
   * Everyone: all visitors see the new look.
4. Anyone can preview with ?newlook=on or go back with ?newlook=off
   (remembered for 30 days). Staff also get a quick switch in the admin bar.

If the older "Striv Dashboard Reskin" plugin is active, deactivate it: this
plugin replaces it.

== Updating the design ==

The design files are edited in website/striv.tv-redesign/redesign/ (and
website/bookmarklet/dashboard-reskin.css for the dashboard). Run
python3 build-wordpress.py in website/ to copy them in and rebuild the zip.
Developer guide: website/wordpress-plugin/README.md in the GitHub repo.
