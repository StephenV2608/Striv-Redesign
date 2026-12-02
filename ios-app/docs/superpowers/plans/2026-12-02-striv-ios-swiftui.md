# Striv iPhone App (SwiftUI) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A native SwiftUI iPhone viewer app for Striv (App Store update to `com.striv.mobile`, v4.0.0) that reads schools, live streams, replays and the schedule from striv.tv, plays them through Dacast, and looks like the redesigned site in light and dark mode.

**Architecture:** All data and state logic lives in a local Swift package `StrivKit` (Foundation + Observation only), so it is unit-tested with `swift test` on the Mac. It ports the Roku app's striv.tv parsing and Dacast rules, caches the feed as JSON, and exposes one `@Observable FeedStore`. The app target (`Striv`) is SwiftUI views + theme + AVKit player on top of it.

**Tech Stack:** Swift 5.10+/Xcode 26, SwiftUI, Observation, AVKit/AVFoundation, URLSession, XCTest. No third-party dependencies.

**Spec:** `Striv iOS/docs/superpowers/specs/2026-12-02-striv-ios-swiftui-design.md` (base: `Striv App/docs/superpowers/specs/2026-12-01-striv-mobile-app-design.md`)

**Reference code (port the rules, not the layout):** `Roku App/app/components/common/StrivParse.brs`, `Utils.brs` (`FirstVariantUrl`, `HasSegments`, `DacastAccessUrl`), `components/tasks/FeedTask.xml`, `PlaybackTask.xml`, `LiveCheckTask.xml`, `data/school-colors.json`, `fonts/`, `images/`.

## Global Constraints

- Project: `Striv iOS/Striv.xcodeproj` (file-system-synchronized group `Striv/`); package at `Striv iOS/StrivKit/`. Git repo rooted at `Striv iOS/`.
- Bundle ID `com.striv.mobile`; `MARKETING_VERSION = 4.0.0`; `CURRENT_PROJECT_VERSION = 1`; iOS deployment target 17.0; iPhone + iPad (iPad runs iPhone layout).
- Base URL `https://striv.tv`; Dacast access `https://playback.dacast.com/content/access?contentId=<account>-<live|vod>-<id>&provider=universe`.
- Schedule window 14 days; max 40 videos per school; full refresh only if cache older than **1 h** (or pull-to-refresh); channel page re-fetch on open if older than **5 min**; live check every **90 s** in foreground only.
- Times: Central (`America/Chicago`) wall-clock.
- Light colors: orange `#F98315`, orangeText `#C45F00`, live `#E5322D`, bg `#EEF0F4`, card `#FFFFFF`, text `#16161F`, muted `#6B6B7D`, heroDark `#111117`.
- Dark colors: bg `#0B0B10`, card `#17171F` + 1 px border `#26262F` (no shadow), text `#F2F2F5`, muted `#9A9AAB`, orange `#F98315`, orangeText `#FF9A3D`, live `#FF453A`, heroDark `#111117`.
- Fonts: Outfit 600/700/800 (headings), Inter 400/600/700 (body).
- Copy: errors exactly "We couldn't load Striv right now. Check your connection and try again." / "This stream isn't live right now. Check the schedule for the next broadcast." / "This video isn't available right now. Please try again later." / offline banner "Offline — showing saved info".
- No WebViews for main screens; must not look like the Roku app or old dark striv.tv; no third-party packages.

## Review Focus

1. **First launch offline, no cache** → error view with Retry, never an endless spinner (Task 6 `testFirstLaunchOfflineIsError`).
2. **School with no cameras / no replays** → "No live streams right now" + next game; replay section hidden (Task 3 empty-channel test + Task 9 simulator run on a school without cameras).
3. **Stream not on air or ends mid-watch** → the not-live message + Back, never a black frame (Task 4 tests; Task 11 status observer).
4. **Schedule rows with missing pieces** (no AM/PM, one school only, relative logo, unknown slug) (Task 3 tests).
5. **Dark-on-transparent school logos in dark mode** stay visible (white disc behind logo in `LogoRing`, Task 7, checked in dark screenshots in Task 12).

---

### Task 1: Project setup, package, theme, fonts, assets

**Files:**
- Create: `StrivKit/Package.swift`, `StrivKit/Sources/StrivKit/StrivKit.swift`, `StrivKit/Tests/StrivKitTests/SmokeTests.swift`
- Create: `Striv/Info.plist` (`UIAppFonts` for the 6 fonts, `UIBackgroundModes = [audio]`), `Striv/Resources/Fonts/*.ttf` (from Roku), `Striv/Resources/school-colors.json`
- Fill: `Striv/Assets.xcassets/{Logo,LogoWhite,Hero,AppIcon}` from `Roku App/app/images/` (`logo.png`, `logo-dark.png`, `hero.jpg`, `icon_fhd.png` scaled to 1024 single-size icon)
- Create: `Striv/Theme/Theme.swift`, `Striv/StrivApp.swift` (placeholder root)
- Modify: `Striv.xcodeproj/project.pbxproj` (bundle ID, version, add local package `StrivKit` + product dependency)

**Produces:** `enum Palette` with `static let orange, orangeText, live, bg, card, cardBorder, text, muted, heroDark: Color` (each a light/dark dynamic `Color` via `UIColor { traits in … }`), `extension Font { static func outfit(_ size: CGFloat, _ weight: Font.Weight) -> Font; static func inter(_ size: CGFloat, _ weight: Font.Weight) -> Font }`, `Color(hex: String)`.

- [ ] **Step 1:** `git init` in `Striv iOS/`, `.gitignore` (`build/`, `xcuserdata/`, `.build/`, `.DS_Store`).
- [ ] **Step 2:** Package: `platforms: [.iOS(.v17), .macOS(.v14)]`, library `StrivKit`, test target `StrivKitTests` with `resources: [.copy("Fixtures")]`. Smoke test `XCTAssertEqual(StrivKit.baseURL.absoluteString, "https://striv.tv")`. Run `cd StrivKit && swift test` → PASS.
- [ ] **Step 3:** Edit pbxproj: settings above; `XCLocalSwiftPackageReference "StrivKit"`, product dependency in the app target's frameworks. Copy fonts/colors/images.
- [ ] **Step 4:** Verify: `xcodebuild -project Striv.xcodeproj -scheme Striv -destination 'platform=iOS Simulator,name=iPhone 17' build` → `BUILD SUCCEEDED`.
- [ ] **Step 5:** Commit `chore: set up Striv iOS project, StrivKit package, theme and assets`.

### Task 2: Models and text helpers (StrivKit)

**Files:** `Sources/StrivKit/Models.swift`, `Text.swift`; Test `Tests/StrivKitTests/TextTests.swift`, `ModelTests.swift`

**Produces:** `struct School: Codable, Hashable, Identifiable { slug, name, url, logo, account: String; live: [LiveStream]; videos: [Video]; channelFetched: Date?; var id: String { slug } }`, `struct LiveStream: Codable, Hashable { id, label }`, `struct Video: Codable, Hashable, Identifiable { id, title, description, thumb, sport }`, `struct Event: Codable, Hashable, Identifiable { school, title, sport, gender, homeName, homeLogo, awayName, awayLogo: String; start: Date? ; id: String (school+start+title) }`, `struct Feed: Codable, Equatable { generated: Date; dacastAccount: String; schools: [School]; events: [Event] }`, `func htmlDecode(_:) -> String`, `func cleanText(_:) -> String`, `func sportOf(_ title: String) -> String`, `let central: TimeZone`.

- [ ] **Step 1: Failing tests:** `cleanText("  Alma&nbsp;\n Cardinals ") == "Alma Cardinals"`; `htmlDecode("Bergan &amp; Co&#8217;s") == "Bergan & Co's"`; `sportOf("GBB vs Crete") == "Basketball"`; `sportOf("Varsity VB") == "Volleyball"`; `sportOf("Spring Show Choir") == "Music & Arts"`; `sportOf("2026 Commencement") == "Graduation"`; `sportOf("Board meeting") == "Other"`; JSON round-trip of a one-school/one-stream/one-video/one-event `Feed` is equal.
- [ ] **Step 2:** `swift test` → FAIL. **Step 3:** Implement; sport rules and entity map exactly as `SportRules()` / `HtmlDecode` (case-insensitive, first match wins). **Step 4:** PASS. **Step 5:** Commit `feat: StrivKit models and text helpers`.

### Task 3: striv.tv parsers (StrivKit)

**Files:** `Sources/StrivKit/Parsers.swift`; fixtures `Tests/StrivKitTests/Fixtures/{schools.html, channel_milford.html, upcoming.html}` (save with `curl -sL`; pick a date with games), Test `ParserTests.swift`

**Produces:** `func parseSchoolList(_ html: String) -> [(slug: String, name: String, url: String)]`, `func parseChannelPage(_ html: String) -> (logo: String, account: String, live: [LiveStream], videos: [Video])`, `func parseSchedulePage(_ html: String, dateKey: String) -> [Event]`, `func absURL(_:) -> String`.

- [ ] **Step 1: Failing tests:** school list ≥ 20, contains `milford`, no duplicate slugs; Milford channel `account` matches `^[0-9a-f]{32}$`, every video id 36 chars with thumb, ≤ 40 videos; inline empty channel → empty `live`/`videos`, no crash; extra `stream-container` with empty `<h2></h2>` → label `"Stream 2"`; schedule inline: `6:00 PM` → 18:00 Central on dateKey; `6:00` → 18:00; `10:30` → 22:30; `11:00` → 11:00; only `school2` → `title == homeName`; neither → `title == sport`; logo `/wp-content/x.png` → `https://striv.tv/wp-content/x.png`; classes `basketball not-varsity` → `"Basketball"`; fixture `upcoming.html` yields ≥ 1 event.
- [ ] **Step 2:** FAIL. **Step 3:** Port the regexes from StrivParse.brs to `NSRegularExpression` (`[\s\S]` keeps working). **Step 4:** PASS. **Step 5:** Commit `feat: parse striv.tv schools, channels and schedule`.

### Task 4: Dacast playback and live check (StrivKit)

**Files:** `Sources/StrivKit/Dacast.swift`, `HTTP.swift`; Test `DacastTests.swift` with `StubURLProtocol` (test helper in `Tests/StrivKitTests/StubURLProtocol.swift`)

**Produces:** `protocol HTTPClient { func get(_ url: URL, timeout: TimeInterval) async throws -> (Int, String) }` + `URLSessionHTTPClient`; `func dacastAccessURL(account:kind:id:) -> URL`; `func firstVariantURL(master: String, body: String) -> String?`; `enum PlaybackResult: Equatable { case ok(URL), error(String) }`; `struct Dacast { init(client: HTTPClient); func resolve(account:kind:id:) async -> PlaybackResult; func liveStreamIDs(_ streams: [(account: String, id: String)]) async -> Set<String> }`.

- [ ] **Step 1: Failing tests:** access URL string exactly per constraints; `firstVariantURL(master: "https://h/a/master.m3u8?t=1", body: "#EXTM3U\n#EXT-X-STREAM-INF:x\nv1.m3u8") == "https://h/a/v1.m3u8"`, absolute variant unchanged; vod `{"hls":"https://h/v.m3u8"}` → `.ok`; live with `#EXTINF` in variant → `.ok`; variant 404 / no `#EXTINF` → not-live message; access 500 / missing `hls` → unavailable message; `liveStreamIDs` returns only the on-air id and tolerates one throwing request.
- [ ] **Step 2:** FAIL. **Step 3:** Implement per PlaybackTask/LiveCheckTask; live checks concurrent via `TaskGroup`. **Step 4:** PASS. **Step 5:** Commit `feat: Dacast playback resolution and live check`.

### Task 5: Feed repository with refresh policy (StrivKit)

**Files:** `Sources/StrivKit/FeedRepository.swift`; Test `FeedRepositoryTests.swift`

**Produces:** `struct FeedUnavailable: Error`; `actor FeedRepository { init(client: HTTPClient, cacheURL: URL, now: @escaping () -> Date = Date.init); func loadCached() -> Feed?; func fetchFull() async throws -> Feed; func refreshChannel(_ slug: String, in feed: Feed) async throws -> Feed; func save(_ feed: Feed) }`; `extension Feed { func isStale(now: Date) -> Bool /* generated older than 3600 s */ }`; `extension School { func channelIsStale(now: Date) -> Bool /* channelFetched nil or older than 300 s */ }`.

- [ ] **Step 1: Failing tests (stub client serving fixtures):** `fetchFull` sorts schools case-insensitively, fills channel data, requests exactly 14 `upcoming-events/?date=` URLs from today (Central), drops a school whose channel 500s, empty `account` inherits the first non-empty one, writes the cache; `loadCached` returns equal feed / `nil` when missing or corrupt; school list throws → `FeedUnavailable`; `isStale` true at 3601 s, false at 3599 s; `refreshChannel` replaces only that school and sets `channelFetched`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement; channel fetches 8 concurrent, schedule 7 concurrent, timeouts 20–25 s. **Step 4:** PASS. **Step 5:** Commit `feat: feed repository with cache and refresh policy`.

### Task 6: FeedStore, favorites, resume, appearance (StrivKit)

**Files:** `Sources/StrivKit/FeedStore.swift`, `Prefs.swift`; Test `FeedStoreTests.swift`

**Produces:** `enum LoadStatus { case loading, ready, offline, error }`; `enum Appearance: String, CaseIterable { case system, light, dark }`; `@MainActor @Observable final class FeedStore { var feed: Feed?; var status: LoadStatus; var liveIDs: Set<String>; init(repository: FeedRepository, dacast: Dacast, prefs: Prefs, now: @escaping () -> Date = Date.init); func start() async; func refresh(force: Bool) async; func openSchool(_ slug: String) async; func checkLive() async; func setActive(_ active: Bool) /* starts/stops 90 s live timer; on activate runs refresh(force:false) */; var liveSchools: [School]; func upcoming(school: String? = nil) -> [Event]; func school(_ slug: String) -> School?; func search(_ q: String) -> [School] }`; `final class Prefs { init(defaults: UserDefaults); var favorites: Set<String>; func toggleFavorite(_:); func resumePosition(_ videoID: String) -> Double?; func saveResumePosition(_ videoID: String, _ seconds: Double?); var appearance: Appearance }`.

- [ ] **Step 1: Failing tests (fakes):** cache + failing fetch → `.offline` with cached feed; `testFirstLaunchOfflineIsError`: no cache + failing fetch → `.error`; fresh cache (< 1 h) → `start()` makes no network fetch, status `.ready`; stale cache → fetches; `refresh(force: true)` always fetches; `search("crete")` matches "Crete Cardinals", `search("mil")` matches by any-word prefix, empty → all; `upcoming()` drops events > 3 h past, ascending; favorites and appearance persist across `Prefs` instances on the same suite.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat: FeedStore with refresh policy, favorites, resume and appearance`.

### Task 7: Shared UI components (app)

**Files:** `Striv/Components/{LogoRing, PillChip, SectionHeader, LiveBadge, SchoolCard, MatchupCard, VideoTile, HeroCard, Card}.swift`, `Striv/Support/SchoolColors.swift`, `Striv/Support/Formatting.swift`

**Produces:** `LogoRing(url: String, color: Color, size: CGFloat = 56, initials: String)` (white disc behind image always, initials fallback); `PillChip(label:, selected: Bool = false, onDark: Bool = false, action: (() -> Void)?)`; `SectionHeader(title:, trailing: String? = nil, dot: Bool = false)`; `LiveBadge()`; `SchoolCard(school:, color:, favorite:, onToggleFavorite:)`; `MatchupCard(event:)`; `VideoTile(video:)`; `HeroCard<Content>(image: String?, tint: Color?, content:)`; `.strivCard()` modifier (light: shadow, dark: border); `SchoolColors.shared.color(slug:name:) -> Color` (from `school-colors.json`, fallback `Palette.orange`); `Formatting.time(_:) -> "6:00 PM"`, `Formatting.dayHeader(_:, today:) -> "TODAY · TUESDAY, DECEMBER 1" | "FRIDAY, DECEMBER 4"`, `Formatting.when(_:) -> "Fri, Dec 4 · 6:00 PM"` (all Central).

- [ ] **Step 1:** Implement with `#Preview`s in light and dark for each component.
- [ ] **Step 2:** Verify: build succeeds (command from Task 1).
- [ ] **Step 3:** Commit `feat: shared Striv UI components`.

### Task 8: App shell, Home, Schools (app)

**Files:** `Striv/StrivApp.swift`, `Striv/Screens/{RootView, HomeView, SchoolsView, MoreView, LoadErrorView}.swift`

- Root: `TabView` Home · Schools · Schedule (SF Symbols `house`, `building.columns`, `calendar`); toolbar ☰ opens `MoreView` sheet (Appearance picker System/Light/Dark; links to striv.tv Product, Resources, Support, Privacy via `openURL`). `.preferredColorScheme` from `prefs.appearance`. `scenePhase` → `store.setActive`.
- Home: hero eyebrow "EDUCATION-BASED LIVE STREAMING", headline "Watch your school live", search field "Find your school…" (submitting switches to Schools tab with the query), chips "<n> schools", "<m> upcoming events", "Free to watch"; **Live now** (live schools' cameras) or "No games are on right now. Next up: <title>, <when>."; **Coming up** horizontal strip of next 10 games; **Schools on Striv** 2-column grid. Pull-to-refresh → `refresh(force: true)`. Offline banner. `.error` → `LoadErrorView` with Retry.
- Schools: `.searchable`, **My schools** section (starred) above **All schools**.

- [ ] **Step 1:** Implement. **Step 2:** Build, run in simulator, screenshot Home light + dark; compare to staging site. **Step 3:** Commit `feat: app shell, home and schools`.

### Task 9: School channel (app)

**Files:** `Striv/Screens/ChannelView.swift`

- Calls `store.openSchool(slug)` on appear. Hero tinted with school color: logo ring, name, chips "<n> videos", "<k> upcoming games", segmented jump to **Live stream / On-demand / Schedule** (`ScrollViewReader`). Live: one card per camera, `LiveBadge` only if id ∈ `liveIDs`, tap → player `kind: "live"`; none → "No live streams right now" + next game line. On-demand: 6 tiles + "Show all <n> videos" (hidden when 0). Coming up: this school's events by day. Star button in toolbar.

- [ ] **Step 1:** Implement. **Step 2:** Run in simulator (a school with and without cameras), screenshot. **Step 3:** Commit `feat: school channel screen`.

### Task 10: Schedule (app)

**Files:** `Striv/Screens/ScheduleView.swift`

- Title "Schedule", subtitle "All times are Central. Tap a game to go to the school's page and watch."; `.searchable` prompt "Search for a school or team…" filtering both team names; sport chips from distinct event sports, "All sports" first/selected; sections by day with `Formatting.dayHeader`; `MatchupCard` → `ChannelView(event.school)`; no matches → "No games match your search."

- [ ] **Step 1:** Implement. **Step 2:** Run, screenshot. **Step 3:** Commit `feat: schedule screen`.

### Task 11: Player (app)

**Files:** `Striv/Player/{PlayerView, PlayerController}.swift`

**Consumes:** `Dacast.resolve`, `Prefs.resumePosition/saveResumePosition`.

- `PlayerView(account:kind:id:title:)` presented `.fullScreenCover`. Resolving → spinner; `.error(msg)` → message + Back. OK → `AVPlayerViewController` (UIViewControllerRepresentable) with `allowsPictureInPicturePlayback = true`, `canStartPictureInPictureAutomaticallyFromInline = true`, AirPlay via the controller; `AVAudioSession.sharedInstance().setCategory(.playback, mode: .moviePlayback)` at launch. `UIApplication.shared.isIdleTimerDisabled = true` while presented, false on dismiss. VOD: seek to saved position, save every 10 s and on dismiss, clear at end. Observe `AVPlayerItem.status == .failed` / `AVPlayerItemFailedToPlayToEndTime` for live → show the not-live message.
- Rotation: app allows landscape on iPhone (already in Info.plist keys); AVPlayerViewController handles full screen.

- [ ] **Step 1:** Implement. **Step 2:** Run in simulator: play a replay, rotate (Cmd-←/→) during playback, background and return; try an off-air camera → message. **Step 3:** Commit `feat: video player with PiP, AirPlay, keep-awake and resume`.

### Task 12: Polish, final verification, hand-off

**Files:** `README.md`, `docs/device-checklist.md`

- [ ] **Step 1:** `swift test` (StrivKit) → all pass; Debug and Release simulator builds → `BUILD SUCCEEDED` with no warnings in our code.
- [ ] **Step 2:** Run against live striv.tv: Home, a school, Schedule, a video playing, offline (Network Link Conditioner not available → test by stubbing: launch with cache then disable network via `-offline` launch argument that forces fetch failure). Screenshot every screen in light and dark.
- [ ] **Step 3:** README (run, test, data source, what to change if striv.tv HTML changes, release steps needing the developer account) and device checklist (PiP, AirPlay, screen stays awake 5 min, rotate 10× mid-stream, lock/unlock resume).
- [ ] **Step 4:** Commit `docs: README and device checklist`.
