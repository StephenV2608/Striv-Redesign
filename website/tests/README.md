# Plugin test

`plugin-test.php` checks the **Striv Redesign** plugin with a stand-in for WordPress
(no WordPress install needed). It covers who sees the new look (Off / Staff preview /
Everyone and the `?newlook=` links), which files each page loads and that every one is
in the plugin, the site icon, the settings page, and that the plugin hooks into nothing
that changes schools or their dashboards (the school lock was removed in 1.2.0).
Any PHP warning counts as a failure.

```bash
python3 build-wordpress.py
mkdir -p /tmp/plug && unzip -o -q wordpress-plugin/striv-redesign.zip -d /tmp/plug
php tests/plugin-test.php /tmp/plug/striv-redesign
```
