import SwiftUI
import AVFoundation
import StrivKit

@main
struct StrivTVApp: App {
    @State private var store: FeedStore
    @State private var nav = TVNav()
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
                                               dacast: Dacast(client: client), prefs: Prefs(),
                                               refreshInterval: 15 * 60))   // re-read striv.tv every 15 minutes, like the Roku app
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .moviePlayback)
        #if DEBUG
        // Screenshot helpers: -tab schools|schedule|search, -school <slug>
        let args = UserDefaults.standard
        let nav = TVNav()
        switch args.string(forKey: "tab") {
        case "schools": nav.tab = .schools
        case "schedule": nav.tab = .schedule
        case "search": nav.tab = .search
        default: break
        }
        if let slug = args.string(forKey: "school") { nav.homePath.append(TVRoute.school(slug)) }
        _nav = State(initialValue: nav)
        #endif
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(store)
                .environment(nav)
                .preferredColorScheme(.light)
                .onChange(of: scenePhase, initial: true) { _, phase in
                    store.setActive(phase == .active)
                }
        }
    }
}
