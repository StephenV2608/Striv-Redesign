import SwiftUI
import StrivKit

struct RootView: View {
    @Environment(FeedStore.self) private var store
    @Environment(AppNav.self) private var nav

    var body: some View {
        @Bindable var nav = nav
        TabView(selection: $nav.tab) {
            stack(.home) { HomeView() }
                .tabItem { Label("Home", systemImage: "house.fill") }.tag(Tab.home)
            stack(.schools) { SchoolsView() }
                .tabItem { Label("Schools", systemImage: "building.columns.fill") }.tag(Tab.schools)
            stack(.schedule) { ScheduleView() }
                .tabItem { Label("Schedule", systemImage: "calendar") }.tag(Tab.schedule)
        }
        .tint(Palette.orange)
        .fullScreenCover(item: $nav.playing) { req in PlayerView(request: req) }
        .sheet(isPresented: $nav.showMore) { MoreView() }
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

    private func stack<Content: View>(_ tab: Tab, @ViewBuilder _ content: () -> Content) -> some View {
        TabStack(tab: tab, content: content())
    }
}

/// One tab's navigation stack, with the shared loading/error states, destinations and More button.
private struct TabStack<Content: View>: View {
    let tab: Tab
    let content: Content
    var isCurrentTab: Bool { nav.tab == tab }
    @Environment(FeedStore.self) private var store
    @Environment(AppNav.self) private var nav
    @State private var path: [Route] = []

    var body: some View {
        NavigationStack(path: $path) {
            Group {
                if store.status == .error && store.feed == nil {
                    LoadErrorView()
                } else if store.feed == nil {
                    ProgressView("Loading Striv…").font(.inter(15)).frame(maxWidth: .infinity, maxHeight: .infinity)
                } else {
                    content
                }
            }
            .siteBackground()
            .navigationDestination(for: Route.self) { route in
                switch route {
                case .school(let slug): ChannelView(slug: slug)
                case .allVideos(let slug): AllVideosView(slug: slug)
                }
            }
            .toolbar {
                ToolbarItemGroup(placement: .topBarTrailing) {
                    AppearanceToggle()
                    Button { nav.showMore = true } label: { Image(systemName: "line.3.horizontal") }
                        .tint(Palette.text)
                        .accessibilityLabel("More")
                }
            }
        }
        .onAppear(perform: openPending)
        .onChange(of: nav.pendingSchool) { openPending() }
    }

    private func openPending() {
        guard let slug = nav.pendingSchool, isCurrentTab else { return }
        path = [.school(slug)]
        nav.pendingSchool = nil
    }
}

/// Small "offline" note shown above content when striv.tv couldn't be reached.
struct OfflineBanner: View {
    @Environment(FeedStore.self) private var store
    var body: some View {
        if store.status == .offline {
            Label("Offline — showing saved info", systemImage: "wifi.slash")
                .font(.inter(13, .semibold)).foregroundStyle(Palette.muted)
                .padding(.horizontal, 12).padding(.vertical, 7)
                .background(Capsule().fill(Palette.chip))
                .frame(maxWidth: .infinity)
        }
    }
}

/// The site's moon/sun button: switches between light and dark. (System / Light / Dark is in More.)
struct AppearanceToggle: View {
    @Environment(FeedStore.self) private var store
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        Button {
            withAnimation(.easeInOut(duration: 0.25)) {
                store.prefs.appearance = scheme == .dark ? .light : .dark
            }
        } label: {
            Image(systemName: scheme == .dark ? "sun.max" : "moon")
        }
        .tint(Palette.text)
        .accessibilityLabel(scheme == .dark ? "Switch to light mode" : "Switch to dark mode")
    }
}
