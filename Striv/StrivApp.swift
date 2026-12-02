import SwiftUI
import AVFoundation
import StrivKit

@main
struct StrivApp: App {
    @State private var store: FeedStore
    @State private var nav = AppNav()
    @Environment(\.scenePhase) private var scenePhase

    init() {
        // `-offline` launch argument makes every request fail (to check the offline screens).
        let offline = ProcessInfo.processInfo.arguments.contains("-offline")
        let client = URLSessionHTTPClient(forceOffline: offline)
        let cache = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0].appendingPathComponent("striv-feed.json")
        _store = State(initialValue: FeedStore(repository: FeedRepository(client: client, cacheURL: cache),
                                               dacast: Dacast(client: client), prefs: Prefs()))
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .moviePlayback)
        let bar = UINavigationBar.appearance()
        if let big = UIFont(name: "Outfit-ExtraBold", size: 34), let small = UIFont(name: "Outfit-Bold", size: 18) {
            bar.largeTitleTextAttributes = [.font: big]
            bar.titleTextAttributes = [.font: small]
        }
        #if DEBUG
        // Screenshot helpers: -tab schools|schedule, -school <slug>, -search <text>
        let args = UserDefaults.standard
        let nav = AppNav()
        if let tab = args.string(forKey: "tab") { nav.tab = tab == "schools" ? .schools : tab == "schedule" ? .schedule : .home }
        if let q = args.string(forKey: "search") { nav.schoolsQuery = q }
        if let slug = args.string(forKey: "school") { nav.debugSchool = slug }
        _nav = State(initialValue: nav)
        #endif
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(store)
                .environment(nav)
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
