# Striv for Samsung TVs (Tizen)

A Samsung Smart TV app for Striv. Samsung TV apps are web apps (HTML, CSS, JavaScript) packaged as a signed
`.wgt` file, so this is the Vizio app (`vizio-app/` in GitHub, `Vizio App/` on the Mac) with a Samsung layer added. It has the same screens:
**Home**, **Schools**, **Schedule**, **Search**, a page per **school** and a full-screen **player**.

Works on Samsung TVs from 2017 onward (Tizen 3.0 and later).

## What's different from the Vizio app

| File | Samsung change |
| --- | --- |
| `config.xml` | New: the Tizen app's details: package id `StrivTVapp`, app id `StrivTVapp.Striv`, name, icon, permissions (internet, remote buttons) and network access |
| `icon.png` | New: 512×423 app icon (the logo on white), the size Samsung requires |
| `js/app.js` | Samsung key codes (Back = 10009, play/pause = 10252…); `registerSamsungKeys()` asks the TV for the media buttons; `exitApp()` uses `tizen.application…exit()`; video pauses when the viewer switches apps and resumes on return; video uses the TV's own HLS player (hls.js only when testing in Chrome, or with `?hlsjs=1`) |
| `build.sh` | New: packages and signs `Striv.wgt`, and can install it on a TV |

If you change screens or data reading in one app, copy the change to the other: `js/data.js` and
`css/app.css` are the same in both apps apart from their comments.

## Try it on a computer

```bash
cd samsung-app && python3 -m http.server 8643     # on the Mac: cd "Samsung App"
```

Open http://localhost:8643 in Chrome. Use the arrow keys, Enter (OK) and Escape or Backspace (Back). You can
also use the Vizio app's test helpers: `?tab=`, `?school=<slug>`, `?fakelive=alma,crete`,
`?keys=down,right,ok,10009`.

## Put it on your own Samsung TV (free)

1. **Install Tizen Studio** from developer.samsung.com/smarttv → Tools. In its Package Manager, install
   **Tizen SDK tools**, then under Extension SDK install **TV Extensions** and **Samsung Certificate Extension**.
2. **Make a certificate.** In Tizen Studio go to Tools → Certificate Manager → **+** → choose **Samsung** →
   **TV**. Sign in with a free Samsung account and give the profile a name, for example `striv`. The TV's
   DUID is added automatically once the TV is connected (step 4). If you made the certificate before
   connecting the TV, make it again afterward.
3. **Turn on Developer Mode on the TV.** Open the **Apps** screen, type **1 2 3 4 5** on the remote, switch
   Developer mode **On** and enter your Mac's IP address (System Settings → Wi‑Fi → Details). Then turn the
   TV off and on again. The TV and Mac must be on the same network.
4. **Build and install** (the TV's IP address is under Settings → General → Network → Network Status → IP
   Settings):

   ```bash
   cd samsung-app && ./build.sh striv 192.168.1.50     # on the Mac: cd "Samsung App"
   ```

   This creates `Striv.wgt`, installs it and opens Striv on the TV. To only build the file, leave off the IP
   address.

## Publish it in Samsung's app store

1. **Apply to sell apps** at seller.samsungapps.com/tv. Samsung requires a **partnership request** for TV
   apps, so apply as Striv the business. Approval can take a few weeks, so start this first.
2. Once approved, make a **distributor certificate** in the Certificate Manager (Samsung → TV → Distributor)
   and build with it: `./build.sh <that-profile-name>`.
3. **Register the app** in Seller Office. Use the package id `StrivTVapp`. If Samsung gives you a different
   id, change it in `config.xml` (both `package=` and `id=`) and in `build.sh`. Then upload `Striv.wgt`, a
   description, screenshots (1920×1080) and the icon, and choose the countries (USA) and TV model years.
4. **Samsung tests the app** before release. They check especially that Back goes back one step and exits
   from the home screen, that video pauses when the viewer leaves the app, and that the app shows a message
   when there's no internet. The app already does all three.
5. **For every update**, raise `version=` in `config.xml` (1.0.1, 1.1.0…) before building.

## Notes

- Before publishing, check playback on a real TV: a live game and a replay. If a stream won't play with the
  TV's own player, try `?hlsjs=1`; if that works better, it can be made the default. Samsung's AVPlay player
  is the fallback if neither is reliable.
- The TV keeps favorites ("My schools") and the last saved schedule, as in the Vizio app.
