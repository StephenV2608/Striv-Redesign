=== Striv 2026 Demo ===

A standalone theme that shows the redesigned striv.tv pages on any WordPress
site (for example a Local test site). It doesn't need the original Striv theme.

Install: Appearance -> Themes -> Add New -> Upload Theme -> striv-2026-demo.zip
-> Activate. For tidy addresses (/channel/milford/), set Settings -> Permalinks
to "Post name". With "Plain" permalinks it still works (?striv-page=...).

It's mostly a saved copy: saving dashboard forms and new events don't work.
The live data on the dashboard still loads from striv.tv for schools on striv.tv.
Don't use this theme on the live striv.tv: use the Striv 2026 child theme or the
Striv Redesign plugin there.

Updating: run build-wordpress.py in the Striv Dashboard folder. It copies
striv.tv-redesign into site/ and rebuilds the zip.

Locking a school (demo only): WordPress admin -> Striv Demo (left menu) ->
tick Locked next to a school -> Save. Its demo dashboard (/dashboard/app/?school=...)
then shows the school logo, the message and the contacts. Untick and Save to unlock.
Until you first press Save, York is locked (as in the dashboard file).

Adding a school: Schools (left menu) -> Add School. Fill in the name, web address,
abbreviation, logo, cover photo, colors, links, live streams and graphics packs ->
Publish. It gets a channel page (/channel/<web address>/), a card on the Schools
page and in the home page search, and a dashboard.

School logins: Users -> Add New -> email, password, role "School staff", and pick
the School -> Add New User. They sign in at /wp-login.php (or /dashboard/) and see
only their school's dashboard. The Users list has a School column.

Saving from the dashboard: events (add/delete), scores, channel details
(website, extra link, X/Twitter, YouTube, stream names) and the cover photo save
in this WordPress site and show on the school's channel page and the home page's
"Coming up". Live streaming and video uploads stay on striv.tv.

People with access: Schools -> edit a school -> "People with access" -> add a
name, email and (optional) password -> Update. They show in the dashboard's
Account Details. Plan (Bronze / Silver / Gold) is on the same screen: Silver
adds Silver Graphics and Gold adds Gold Graphics to Broadcast Graphics.

Dashboard: the Striv logo goes to the home page; click the school logo (top
right) for Account details, Customize channel and Sign out.
