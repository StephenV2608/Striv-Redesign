import SwiftUI
import StrivKit

struct HomeView: View {
    @Environment(FeedStore.self) private var store
    @Environment(TVNav.self) private var nav

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 50) {
                hero
                liveNow
                mySchools
                comingUp
                Shelf(title: "Schools on Striv", trailing: "\(store.schools.count) schools") {
                    ForEach(store.schools) { s in schoolButton(s) }
                }
            }
            .padding(.top, 20).padding(.bottom, 60)
        }
        .scrollClipDisabled()
        .siteBackground()
    }

    // MARK: Hero

    private var hero: some View {
        SiteHero(height: 500) {
            Eyebrow(text: "Education-based live streaming")
            Text("Watch your school live")
                .font(.inter(68, .bold)).foregroundStyle(.white)
            Text("High school games, concerts and events from across Nebraska — live and on replay, free.")
                .font(.inter(27)).foregroundStyle(.white.opacity(0.8))
                .frame(maxWidth: 950, alignment: .leading)
            HStack(spacing: 14) {
                HeroChip(text: "schools", bold: "\(store.schools.count)")
                HeroChip(text: "upcoming events", bold: "\(store.upcoming().count)")
                HeroChip(text: "Free to watch")
                OfflineBanner()
            }
            HStack(spacing: 26) {
                Button("Browse schools") { nav.tab = .schools }
                    .buttonStyle(SitePillButtonStyle(kind: .primary))
                Button("Full schedule") { nav.tab = .schedule }
                    .buttonStyle(SitePillButtonStyle(kind: .glass))
            }
            .padding(.top, 10)
        }
        .focusSection()
    }

    // MARK: Rows

    private var liveCameras: [(School, LiveStream)] {
        store.liveSchools.flatMap { s in s.live.filter { store.liveIDs.contains($0.id) }.map { (s, $0) } }
    }

    @ViewBuilder private var liveNow: some View {
        let cams = liveCameras
        if cams.isEmpty {
            VStack(alignment: .leading, spacing: 20) {
                ShelfTitle(title: "Live now")
                Label(nextUpLine, systemImage: "dot.radiowaves.left.and.right")
                    .font(.inter(26)).foregroundStyle(Site.muted)
                    .padding(28).frame(maxWidth: .infinity, alignment: .leading)
                    .siteCard()
            }
        } else {
            Shelf(title: "Live now", dot: true, trailing: "\(cams.count) on now") {
                ForEach(cams, id: \.1.id) { school, stream in
                    Button {
                        nav.playing = PlayRequest(account: school.account, kind: "live", id: stream.id,
                                                  title: "\(school.name) · \(stream.label)")
                    } label: { LiveTile(school: school, stream: stream) }
                        .buttonStyle(SiteCardButtonStyle())
                }
            }
        }
    }

    private var nextUpLine: String {
        guard let next = store.upcoming().first(where: { ($0.start ?? .distantPast) > Date() }), let start = next.start else {
            return "No games are on right now. Check back soon."
        }
        return "No games are on right now. Next up: \(next.title), \(Formatting.when(start))."
    }

    @ViewBuilder private var mySchools: some View {
        let favs = store.schools.filter { store.prefs.favorites.contains($0.slug) }
        if !favs.isEmpty {
            Shelf(title: "My schools") { ForEach(favs) { s in schoolButton(s) } }
        }
    }

    @ViewBuilder private var comingUp: some View {
        let events = Array(store.upcoming().prefix(15))
        if !events.isEmpty {
            Shelf(title: "Coming up", trailing: "Next two weeks") {
                ForEach(events) { e in
                    NavigationLink(value: TVRoute.school(e.school)) { MatchupTile(event: e) }
                        .buttonStyle(SiteCardButtonStyle())
                }
            }
        }
    }

    private func schoolButton(_ s: School) -> some View {
        NavigationLink(value: TVRoute.school(s.slug)) {
            SchoolTile(school: s, isLive: store.liveSchools.contains(s), isFavorite: store.prefs.favorites.contains(s.slug))
        }
        .buttonStyle(SiteCardButtonStyle())
    }
}
