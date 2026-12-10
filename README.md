<div align="center">

# 🏟️ Striv Redesign

**A fresh look for Striv: live high-school sports, made easy to watch.**

![Status](https://img.shields.io/badge/status-in%20progress-orange)
![Platform](https://img.shields.io/badge/platform-WordPress-21759B?logo=wordpress&logoColor=white)
![iOS](https://img.shields.io/badge/iOS-17%2B-000?logo=apple&logoColor=white)
![tvOS](https://img.shields.io/badge/tvOS-17%2B-000?logo=apple&logoColor=white)
![Public](https://img.shields.io/badge/repo-public-2ea44f)

</div>

---

> [!IMPORTANT]
> **Installing the new look on striv.tv?** Download the plugin,
> [**striv-redesign-1.4.1.zip**](https://github.com/StephenV2608/Striv-Redesign/raw/main/website/wordpress-plugin/dist/striv-redesign-1.4.1.zip), and follow the
> [**developer guide**](website/wordpress-plugin/README.md): install steps, what it changes on each
> page, the outside services it calls, a staging checklist, and how to rebuild and test it.

---

## 📦 Projects

Every redesign gets its own folder.

| | Project | What it is | Status |
|:-:|---|---|:-:|
| 🌐 | [**Website**](website/) | The striv.tv redesign and the *Striv 2026 Demo* WordPress theme | 🟢 Live on staging |
| 📱 | [**iPhone app**](ios-app/) | Native SwiftUI app (v4.0.0): live streams, replays, schedule, game reminders and dark mode, read live from striv.tv | 🟡 Running on device |
| 🍎 | [**Apple TV app**](ios-app/StrivTV/) | Native tvOS app in the iPhone app's project: live cameras, replays, schedule and search, styled like the website | 🟡 Running in the simulator |
| 📺 | [**Roku app**](roku-app/) | The new Striv TV channel (v2.1): live streams, replays and the schedule, read live from striv.tv | 🟡 Ready to sideload |
| 🖥️ | [**Vizio app**](vizio-app/) | Striv for Vizio smart TVs: a web app with live cameras, replays, schedule and search, read live from striv.tv | 🟡 Tested in Chrome; needs hosting and Vizio approval |
| 📡 | [**Samsung TV app**](samsung-app/) | Striv for Samsung smart TVs (Tizen): the Vizio app packaged for Samsung, with Samsung remote buttons and video player | 🟡 Tested in Chrome; TV test and Samsung approval next |
| 🥽 | [**Quest VR app**](quest-app/) | Striv for Meta Quest 3S: watch live games and replays on a big screen while standing courtside in a gym or stadium that matches the sport (WebXR) | 🟡 Tested in Chrome; headset test next |

---

## 🌐 Website at a glance

The new striv.tv runs as a WordPress theme. Each school manages its own page.

- 🔴 **Live Now**: games streaming right now, with a stripe in both teams' colors
- 📅 **Schedule**: schools add, edit and delete their own events, which show up on the homepage
- 🏫 **School pages**: each school gets its own colors, logo, cover photo and sponsors
- 🧮 **Scoreboard**: the Striv scoreboard, wired to each school's teams
- 👥 **About, Contact and policies**: team members can be added, edited and removed in WordPress
- 🔒 **School lock**: shows a "contact us" screen when a school's subscription ends
- 📱 **Mobile-first**: every page fits a phone screen with even margins

**Preview:** [strivrefreshed.wpcomstaging.com](https://strivrefreshed.wpcomstaging.com)

---

## 📱 iPhone app at a glance

A from-scratch replacement for the Striv app on the App Store, built to fix what its reviews complain about.

- 🔎 **Find your school fast**: instant search, and ⭐ star schools to pin them under *My schools*
- 🔴 **Live now**: cameras that are on air, checked every 90 seconds
- 🏫 **School pages**: each school's own striv.tv banner, live cameras, replays and upcoming games
- 📅 **Schedule**: the next two weeks, filter by sport or search by team
- 🔔 **Game reminders**: a notification 15 minutes before a starred school's games
- ▶️ **Player**: full screen when you turn the phone, picture-in-picture, AirPlay, replays resume where you left off
- 🌗 **Light and dark mode**, styled like the redesigned website

Open `ios-app/Striv.xcodeproj` in Xcode and press ⌘R. See [`ios-app/README.md`](ios-app/README.md) for tests, release steps and the on-device checklist.

> [!NOTE]
> Publishing the update needs the Apple developer account that owns the current Striv app (`com.striv.mobile`).

---

## 🍎 Apple TV app at a glance

Lives next to the iPhone app (`ios-app/StrivTV/`, scheme **Striv TV**) and shares its striv.tv reader.

- 🏠 **Home**: Live now, My schools, Coming up and every school, in big remote-friendly rows
- 🏫 **School pages**: the school's banner, watch-live buttons, on-demand videos and upcoming games
- 📅 **Schedule** by day and 🔎 **Search** with the Apple TV keyboard or dictation
- ▶️ Apple's TV player, and replays resume where you left off
- 🎨 Styled like the website, with a Striv logo-on-gradient Top Shelf banner

Open `ios-app/Striv.xcodeproj`, pick **Striv TV** and an Apple TV simulator, and press ⌘R.

---

## 🖥️ Vizio app at a glance

Vizio TV apps are websites the TV opens full screen, so `vizio-app/` is a small static site with no build step.

- 🏠 **Home**: the website's hero photo, Live now, My schools, Coming up and every school
- 🏫 **School pages**, 📅 **Schedule** by day and 🔎 **Search** with an on-screen keyboard
- ▶️ Full-screen player (hls.js) for live cameras and replays, driven by the TV remote
- 🎨 Styled like the website, laid out for 1920×1080 and scaled to the TV

Run `cd vizio-app && python3 -m http.server 8642`, open http://localhost:8642 in Chrome and use the arrow keys, Enter and Esc. See [`vizio-app/README.md`](vizio-app/README.md) for hosting and Vizio's approval steps.

---

## 📡 Samsung TV app at a glance

Samsung TVs (2017 and later) run Tizen web apps, so `samsung-app/` is the Vizio app plus a Samsung layer, packaged as a signed `.wgt`.

- 📺 Same screens as the Vizio app: Home, Schools, Schedule, Search, school pages and the player
- 🎛️ Samsung remote: Back steps back and then asks "Exit Striv?"; play/pause, stop, ⏪ ⏩ work
- ▶️ Uses the TV's own HLS player; pauses when you switch apps and carries on when you return
- 📦 `config.xml` (package `StrivTVapp`), a 512×423 icon and `build.sh` to sign, install and run on a TV

Needs Tizen Studio and a free Samsung certificate. See [`samsung-app/README.md`](samsung-app/README.md) for Developer Mode on the TV, building, and Samsung's Seller Office.

---

## 🥽 Quest VR app at a glance

A WebXR web app for the Meta Quest 3S, so `quest-app/` is also a static site with no build step (three.js + hls.js).

- 🏀 **Venues by sport**: basketball and volleyball gyms, a night football stadium, or a Striv arena, with the school's logo and colors
- 📺 The game plays on a big screen; a floating control bar has Lobby, Pause, ±10 s, Sound, Screen size, Venue, Recenter
- 🧭 Floating lobby: Live now, My schools, Schools A–Z and a page per school, read live from striv.tv
- 🖐️ Controllers or hand tracking (point and pinch)

Run `cd quest-app && ./serve.sh` and open http://localhost:8643/?flat=1 in Chrome to try it without a headset. See [`quest-app/README.md`](quest-app/README.md) for headset testing, hosting and the Meta Horizon Store.

---

## 🛠️ Quick start

```bash
# 1. Put the website folder where the scripts expect it
cp -r website ~/Desktop/"Striv Dashboard"

# 2. Build the theme and plugin zips
cd ~/Desktop/"Striv Dashboard"
python3 build-wordpress.py
```

Then upload `wordpress-theme-demo/striv-2026-demo.zip` in **WordPress → Appearance → Themes → Add New → Upload Theme**.

> [!NOTE]
> The build also needs your saved copy of striv.tv and the site images.
> See [`website/RECOVERY-NOTES.md`](website/RECOVERY-NOTES.md) for what to copy back and where.

---

## 🗂️ Inside `website/`

```
website/
├── striv.tv-redesign/redesign/   🎨 styles and scripts for every page
├── wordpress-theme-demo/         🧩 the Striv 2026 Demo theme (what's live)
├── wordpress-theme/              🧩 the earlier child-theme version
├── wordpress-plugin/             🔌 Striv Redesign and Dashboard Reskin plugins
├── wordpress-shared/             🔁 code shared by the theme and plugins
├── bookmarklet/                  🔖 one-click dashboard reskin
├── undo/                         ⏪ backups from before each change
└── build-wordpress.py            ⚙️ builds everything
```

---

<div align="center">

Made for **Striv** · Built by [@StephenV2608](https://github.com/StephenV2608)

</div>
