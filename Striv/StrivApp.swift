import SwiftUI
import AVFoundation
import StrivKit

@main
struct StrivApp: App {
    @State private var store: FeedStore
    @State private var nav = AppNav()
    @State private var reminders = GameReminders()
    @Environment(\.scenePhase) private var scenePhase

    init() {
        // `-offline` launch argument makes every request fail (to check the offline screens).
        let offline = ProcessInfo.processInfo.arguments.contains("-offline")
        let client = URLSessionHTTPClient(forceOffline: offline)
        let caches = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
        // v2: copies saved before 2026-12-03 9:45 PM could hold games from the redesign site; start over from striv.tv.
        try? FileManager.default.removeItem(at: caches.appendingPathComponent("striv-feed.json"))
        let cache = caches.appendingPathComponent("striv-feed-v2.json")
        _store = State(initialValue: FeedStore(repository: FeedRepository(client: client, cacheURL: cache),
                                               dacast: Dacast(client: client), prefs: Prefs()))
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .moviePlayback)
        let bar = UINavigationBar.appearance()
        if let big = UIFont(name: "Inter-Bold", size: 33), let small = UIFont(name: "Inter-Bold", size: 17) {
            bar.largeTitleTextAttributes = [.font: big, .kern: -1.0]
            bar.titleTextAttributes = [.font: small]
        }
        #if DEBUG
        // Screenshot helpers: -tab schools|schedule, -school <slug>, -search <text>
        let args = UserDefaults.standard
        let nav = AppNav()
        if let tab = args.string(forKey: "tab") { nav.tab = tab == "schools" ? .schools : tab == "schedule" ? .schedule : .home }
        if let q = args.string(forKey: "search") { nav.schoolsQuery = q }
        if let slug = args.string(forKey: "school") { nav.pendingSchool = slug }
        _nav = State(initialValue: nav)
        #endif
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(store)
                .environment(nav)
                .environment(reminders)
                .task { reminders.nav = nav }
                .task(id: ReminderKey(generated: store.feed?.generated, favorites: store.prefs.favorites,
                                      enabled: store.prefs.remindersEnabled)) {
                    await reminders.sync(feed: store.feed, favorites: store.prefs.favorites,
                                         enabled: store.prefs.remindersEnabled)
                }
                .preferredColorScheme(colorScheme)
                .onChange(of: scenePhase, initial: true) { _, phase in
                    store.setActive(phase == .active)
                }
        }
    }

    private var colorScheme: ColorScheme? {
        switch store.prefs.appearance {
        case .system: nil
        case .light: .light
        case .dark: .dark
        }
    }
}

private struct ReminderKey: Equatable {
    let generated: Date?
    let favorites: Set<String>
    let enabled: Bool
}
