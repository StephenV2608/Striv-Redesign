=== Striv Redesign ===
Version: 1.0.0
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
* Dashboard (signed in): the dashboard reskin, BroadcastOps button and a
  "Switch to classic look" link.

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

The design files are edited in Striv Dashboard/striv.tv-redesign/redesign/.
Run build-plugin.py (next to this folder) to copy them in and rebuild the zip.

== Locking a school ==

Channels -> edit the school -> "Lock this school's dashboard" box (Striv staff
only) -> tick Locked -> Update. That school's users then see a lock screen with
the school logo, the message and the contacts instead of their dashboard.
Untick it to unlock. The Channels list shows a "Locked" column. This works
whether the new look is on or off, and the Striv 2026 theme does the same.
