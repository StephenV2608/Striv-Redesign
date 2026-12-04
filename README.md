# Striv for iPhone (v4.0.0)

Native SwiftUI app for families and fans: find a Nebraska school, watch its games live or on replay, and browse
the next two weeks of games. Replaces the App Store app `com.striv.mobile` (v3.0.3).

Look: matches the redesigned striv.tv website (hero photo and icon come from the site). Design: `docs/superpowers/specs/2026-12-02-striv-ios-swiftui-design.md` · Screenshots: `docs/screenshots/`

## Run it

1. Open `Striv.xcodeproj` in Xcode 26+.
2. Pick the **Striv** scheme and an iPhone simulator, press Run.

Tests for the data layer (parsing, Dacast, caching, refresh rules):

```bash
cd StrivKit && swift test
```

## Apple TV app

`StrivTV/` is a native tvOS app (scheme **Striv TV**, tvOS 17+) built on the same `StrivKit` data layer: Home (hero,
Live now, My schools, Coming up, all schools), Schools grid, Schedule (a row per day), Search, a page per school
(watch-live buttons, star, replays, upcoming games) and Apple’s tvOS player. Styled like the striv.tv redesign (light page, white cards, orange gradient buttons, Striv logo on a brand-gradient header; `StrivTV/Theme/SiteStyle.swift`). Pick an Apple TV simulator
and press Run. The icon is the striv.tv logo on white; the Top Shelf banner is the white Striv logo on a dark-purple-to-orange gradient (`StrivTV/Assets.xcassets`).
The logo artwork comes from Striv's Canva logo file (a 5378 px logo inside an SVG):
`tools/tv-artwork/combine.swift` turns its two embedded images (color + mask) into clean transparent logos,
`iconlayers.swift` makes the app icon's logo layers and `topshelf.swift` the banners. (`hqlogo.swift` is the older
fallback that rebuilt the logo from the 1024 px icon.)

`Theme.swift`, `SchoolColors.swift`, `Formatting.swift`, `PlayerController.swift`, the fonts and `school-colors.json`
are copies of the iPhone app's files — change both when you change one. Debug launch arguments: `-tab
schools|schedule|search`, `-school <slug>`, `-fakelive <slugs>`, `-autoplay vod|live`, `-offline`.

## How it's built

- `StrivKit/` — Swift package, no UI. Reads striv.tv pages (there is no API), resolves Dacast video, caches the feed
  on the phone, decides when to refresh. Ported from the Roku app's `StrivParse.brs` and tasks.
- `Striv/` — the SwiftUI app: `Screens/` (Home, Schools, School channel, Schedule, More), `Components/`,
  `Player/` (Apple's AVPlayerViewController: full screen, picture-in-picture, AirPlay), `Theme/` (all colors, light + dark).
- No third-party code.

**Game reminders:** starring a school schedules a notification 15 minutes before each of its games (on its own
channel or playing away), built on the phone from the schedule — no server. iOS allows 60 pending, soonest first;
they're rebuilt whenever the schedule or stars change. Toggle in ☰ → Notifications.

**Load on striv.tv:** the app downloads the whole site (~40 pages) only when its saved copy is over an hour old or
someone pulls to refresh; opening a school re-reads that one page if it's over 5 minutes old. The "who's live" check
every 90 seconds goes to Dacast, not striv.tv. The Apple TV app re-reads the site every 15 minutes instead of every
hour (like the Roku app), so new games show up sooner; a refresh where some pages failed is retried 15 minutes later.
Games schools add on the redesigned site (`StrivKit.redesignScheduleURL`, one extra page per refresh) are merged
into striv.tv's schedule, without listing a game twice. Both apps get them. When the redesign replaces striv.tv,
point that URL at striv.tv.

## If striv.tv's HTML changes

Update the regexes in `StrivKit/Sources/StrivKit/Parsers.swift`, re-save the pages in
`StrivKit/Tests/StrivKitTests/Fixtures/` with `curl -sL`, and run `swift test`. The app keeps showing its last good
copy in the meantime.

## Debug launch arguments (Debug builds only)

`-offline` (every request fails), `-fakelive milford,crete` (show those schools as live, for previews), `-tab schools|schedule`, `-school <slug>`, `-search <text>`, `-autoplay vod|live`.

## Before releasing to the App Store

- Sign in with the Apple developer account that owns `com.striv.mobile` and set its team in Signing & Capabilities
  (the project currently has team `X7JH69SKX8`).
- The app icon is the striv.tv website's icon (Striv logo on white), scaled up from its 512 px original. If a
  1024 px or vector version of the logo exists, swap it into `Striv/Assets.xcassets/AppIcon.appiconset/icon-1024.png`.
- Run `docs/device-checklist.md` on a real iPhone.
- Product → Archive, then upload. Version 4.0.0 (build 1) is higher than the live 3.0.3.
- App Store Connect will ask why the app uses background audio: it's for picture-in-picture and AirPlay of games.
