import SwiftUI
import StrivKit

struct RootView: View {
    @Environment(FeedStore.self) private var store
    @Environment(TVNav.self) private var nav

    var body: some View {
        @Bindable var nav = nav
        Group {
            if store.feed == nil {
                switch store.status {
                case .loading, .ready: LoadingView()
                case .offline, .error: LoadErrorView()
                }
            } else {
                TabView(selection: $nav.tab) {
                    NavigationStack(path: $nav.homePath) { HomeView().withRoutes() }
                        .tabItem { Text("Home") }.tag(TVTab.home)
                    NavigationStack(path: $nav.schoolsPath) { SchoolsView().withRoutes() }
                        .tabItem { Text("Schools") }.tag(TVTab.schools)
                    NavigationStack(path: $nav.schedulePath) { ScheduleView().withRoutes() }
                        .tabItem { Text("Schedule") }.tag(TVTab.schedule)
                    NavigationStack(path: $nav.searchPath) { SearchView().withRoutes() }
                        .tabItem { Image(systemName: "magnifyingglass") }.tag(TVTab.search)
                }
            }
        }
        .background(SiteBackground())
        .fullScreenCover(item: $nav.playing) { req in PlayerView(request: req) }
        #if DEBUG
        .task(id: store.feed?.generated) {
            // Preview helper: -fakelive milford,crete shows those schools' cameras as live.
            if let slugs = UserDefaults.standard.string(forKey: "fakelive"), let feed = store.feed {
                let wanted = Set(slugs.split(separator: ",").map(String.init))
                store.forcedLive = Set(feed.schools.filter { wanted.contains($0.slug) }.flatMap { $0.live.prefix(1).map(\.id) })
                store.liveIDs.formUnion(store.forcedLive)
            }
            // Screenshot helper: -autoplay vod|live opens the first replay / first camera.
            guard let mode = UserDefaults.standard.string(forKey: "autoplay"), nav.playing == nil,
                  let feed = store.feed else { return }
            if mode == "vod", let s = feed.schools.first(where: { !$0.videos.isEmpty }) {
                nav.playing = PlayRequest(account: s.account, kind: "vod", id: s.videos[0].id, title: s.videos[0].title)
            } else if mode == "live", let s = feed.schools.first(where: { !$0.live.isEmpty }) {
                nav.playing = PlayRequest(account: s.account, kind: "live", id: s.live[0].id, title: s.live[0].label)
            }
        }
        #endif
    }
}

extension View {
    func withRoutes() -> some View {
        navigationDestination(for: TVRoute.self) { route in
            switch route {
            case .school(let slug): ChannelView(slug: slug)
            }
        }
    }
}

struct LoadingView: View {
    var body: some View {
        VStack(spacing: 40) {
            Image("Logo").resizable().scaledToFit().frame(height: 110)
            ProgressView()
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

struct LoadErrorView: View {
    @Environment(FeedStore.self) private var store
    var body: some View {
        VStack(spacing: 30) {
            Image(systemName: "wifi.slash").font(.system(size: 80)).foregroundStyle(Site.muted)
            Text("Can't reach Striv").font(.inter(52, .bold)).foregroundStyle(Site.ink)
            Text("Check your Apple TV's internet connection and try again.")
                .font(.inter(30)).foregroundStyle(Site.muted)
            Button("Try Again") { Task { await store.refresh(force: true) } }
                .buttonStyle(SitePillButtonStyle(kind: .primary))
                .disabled(store.isRefreshing)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

struct OfflineBanner: View {
    @Environment(FeedStore.self) private var store
    var body: some View {
        if store.status == .offline {
            Label("Offline — showing saved info", systemImage: "wifi.slash")
                .font(.inter(22, .semibold)).foregroundStyle(.white)
                .padding(.horizontal, 18).padding(.vertical, 9)
                .background(Capsule().fill(Site.live.opacity(0.85)))
        }
    }
}
