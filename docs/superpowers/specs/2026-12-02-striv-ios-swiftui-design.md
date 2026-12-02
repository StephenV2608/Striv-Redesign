# Striv iPhone app (SwiftUI) — design

Date: 2026-12-02
Status: draft, awaiting approval
Base spec: `Striv App/docs/superpowers/specs/2026-12-01-striv-mobile-app-design.md`
(everything there still holds unless this document changes it)

## Intent

Replace the Striv iPhone app on the App Store (id 1158931682, bundle
`com.striv.mobile`, v3.0.3 from Dec 2022, 3.2★) with a new **native SwiftUI**
app for **viewers**: families and fans who want to find a Nebraska school and
watch its games live or on replay. Same screens, data and look as the base
spec; iPhone only. Android is out of scope (a later, separate project).

## Why

The current iOS app is unstable and hurts the brand. App Store reviews:
"Can't search schools", "hasn't worked for months", streams fail about half
the time, broke after iOS updates. The new app must make each of those
impossible to reproduce, plus everything in the base spec's review table
(rotation, full screen, screen sleep, casting, lag).

## Approaches considered

1. **Native SwiftUI — chosen by the owner.** iPhone only, best AirPlay /
   picture-in-picture / iOS polish, Xcode already installed, uses the existing
   `Striv iOS/` project.
2. Flutter (the base spec's plan) — one codebase for Android + iOS, but needs
   Flutter + Android tooling installed and gives up some iOS polish. Not
   chosen: Android isn't needed now.
3. WebView wrapper of striv.tv — ruled out in the base spec (anti-goal).

## Goals

- Find a school fast (instant on-device search or browse), see what's live,
  watch it.
- Upcoming schedule across all schools, 14 days, filter by sport, search.
- Replays (on-demand videos) for each school; replays resume where you left off.
- Look and feel like the redesigned striv.tv (staging:
  `https://strivrefreshed.wpcomstaging.com/`).
- Ship to the App Store as an **update** to the existing app.

## Non-goals (v1)

Same as base spec: nothing for schools/broadcasters, no accounts, no push
notifications, no Product/Resources/Support/Sponsors screens (menu links out
to striv.tv). Android. iPad-specific layouts (runs on iPad as a scaled
iPhone app is fine — my call).

## Anti-goals

Same as base spec: looks like the Roku app or old dark striv.tv; any review
complaint still reproducible; WebView for main screens.

## Constraints

- **Bundle ID must become `com.striv.mobile`** (the live App Store app's ID,
  confirmed via the iTunes lookup API). The existing Xcode project uses
  `tv.striv.app`; change it. Version **4.0.0** (higher than 3.0.3).
  Releasing needs access to the Apple developer account that owns the app;
  not needed to build or run in the simulator.
- Project: existing `Striv iOS/Striv.xcodeproj` (file-system-synchronized
  groups, so new files under `Striv iOS/Striv/` are picked up automatically).
  Deployment target **iOS 17** (already set; lets us use `@Observable` and
  modern SwiftUI — my call, covers the vast majority of iPhones in use).
- **No API exists.** Data comes from striv.tv HTML pages and Dacast, using
  the same rules as the Roku app: `Roku App/app/components/common/StrivParse.brs`
  (+ `Utils.brs`, `Config.brs`, the Roku tasks) is the reference. Keep the
  last good feed on device so the app never shows a blank screen.
- School colors: `Roku App/app/data/school-colors.json`. Fonts (Outfit 600/700/800,
  Inter 400/600/700): `Roku App/app/fonts/`.
- All times Central (`America/Chicago`).
- No third-party dependencies (my call): `URLSession`, `AVKit`
  (`VideoPlayer`/`AVPlayerViewController`), `AVRoutePickerView` for AirPlay,
  `UserDefaults`, files in Caches. Keeps the app small and stops it breaking
  on iOS updates.
- The asset catalog sets in `Striv iOS/Striv/Assets.xcassets` (Logo,
  LogoWhite, Hero, AppIcon) are **empty**; fill them from existing Striv
  logo assets in this folder (Roku `images/`, `striv.tv-redesign/redesign/img`).

## Design (look)

As base spec: light gray background `#EEF0F4`, white rounded cards with soft
shadow, Striv orange `#F98315` (text on white `#C45F00`), live red
`#E5322D`, dark `#111117` hero cards with photo + gradient, Outfit headings,
Inter body, pill chips, school logos in a ring of the school's color, small
uppercase gray date headers.

**Dark mode (owner's request).** The app follows the iPhone's Light/Dark
setting automatically; the More menu has an Appearance override
(System / Light / Dark), saved on the device (my call). Every color is a
light/dark pair defined in one place, so no screen hard-codes a color.
Dark palette is the same redesign carried into the dark, not the old dark
striv.tv (that stays an anti-goal): page `#0B0B10`, cards `#17171F` with a
subtle 1 px `#26262F` border instead of shadows, text `#F2F2F5`, muted
`#9A9AAB`, Striv orange `#F98315` unchanged for buttons/chips (orange text
uses `#FF9A3D` for contrast on dark), live red `#FF453A`. Hero cards stay
photo + dark gradient in both modes. School-color logo rings are unchanged;
logos that are dark-on-transparent get a white disc behind them so they
stay visible. Exact dark values may be tuned by eye in the simulator (my call).

## Screens

Bottom tab bar: **Home · Schools · Schedule**, with a ☰ / "More" menu linking
to striv.tv pages in Safari. Screens, contents and copy exactly as the base
spec and its plan (Home hero "Watch your school live", Live now / Next up,
Coming up strip, Schools grid; Schools with **My schools** favorites pinned
via star; School channel with live cameras, replay grid "Show all", coming
up; Schedule grouped by day with matchup cards; Player).

**Player (iOS specifics):** `AVPlayerViewController` — native full screen and
rotation, picture-in-picture, AirPlay built in; screen kept awake while
playing (`isIdleTimerDisabled`); audio session `.playback` + background mode
`audio` so PiP/AirPlay keep going. Stream not on air / ends mid-watch →
"This stream isn't live right now. Check the schedule for the next
broadcast." with a back button, never a frozen or black frame.

## Data behavior

Load on striv.tv matters (owner's decision, option B): phones must not scrape
the whole site every 15 min like the Roku app.

- Show the cached feed instantly on launch.
- **Full refresh** (school list + every channel page + 14 schedule pages,
  ~40 requests): on launch / return to foreground **only if the cache is
  older than 1 hour**, and on pull-to-refresh. Never on a timer more often
  than hourly.
- **Opening a school** re-fetches that one channel page (if its copy is
  older than ~5 min) so cameras and replays are current.
- **Live check** every ~90 s while the app is in the foreground — this hits
  Dacast only, not striv.tv. Paused in background.
- Offline → cached data with a quiet "Offline — showing saved info" note;
  first launch with no network and no cache → friendly error + Retry.

## Done means

A Release build of the app with bundle ID `com.striv.mobile`, v4.0.0, that
builds cleanly, passes its tests, and was run in the iPhone Simulator against
live striv.tv (Home, a school, Schedule, a video playing, offline mode), with
screenshots for the owner in both light and dark mode. App Store submission is **not** part of this
work (needs the developer account). The owner gets a short on-device
checklist for what the simulator can't prove (PiP, AirPlay, screen stays
awake, rotate mid-stream, resume after lock). If the owner's signing team
can't sign `com.striv.mobile` for a device, device test builds use a
temporary bundle ID (my call).

## Left to the builder

Code structure, view-model shape, exact spacing/shadows (match staging by
eye), app icon/launch screen from Striv logo assets, unit tests for parsing
against saved striv.tv pages and for Dacast resolution with stubbed
`URLSession`.

## Open items for the owner (not blocking the build)

- Access to the Apple developer account that owns `com.striv.mobile`
  (the project currently has team `X7JH69SKX8` — may or may not be that account).
