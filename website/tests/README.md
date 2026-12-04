# Plugin test

`plugin-test.php` checks the **Striv Redesign** plugin with a stand-in for WordPress
(no WordPress install needed). It covers who sees the new look (Off / Staff preview /
Everyone and the `?newlook=` links), which files each page loads and that every one is
in the plugin, the site icon, the settings page, and the school lock on a real
signed-in dashboard page. Any PHP warning counts as a failure.

```bash
python3 build-wordpress.py
mkdir -p /tmp/plug && unzip -o -q wordpress-plugin/striv-redesign.zip -d /tmp/plug
php tests/plugin-test.php /tmp/plug/striv-redesign path/to/saved-dashboard.html
```

`saved-dashboard.html` is a signed-in striv.tv dashboard page saved from the browser
(File → Save Page As, "HTML only"). It isn't stored here because it contains the signed-in
person's name and email. The lock tests expect it to be York's dashboard (channel 15).
