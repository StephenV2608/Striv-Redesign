import SwiftUI
import StrivKit

/// Like the website's Schools page: dark "Find your school" hero, then every school. Live first, then starred, then A–Z.
struct SchoolsView: View {
    @Environment(FeedStore.self) private var store
    @Environment(TVNav.self) private var nav

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 44) {
                SiteHero(height: 400) {
                    Eyebrow(text: "Schools on Striv")
                    Text("Find your school").font(.inter(64, .bold)).foregroundStyle(.white)
                    Text("Watch live games and replays from every school streaming on Striv, free.")
                        .font(.inter(27)).foregroundStyle(.white.opacity(0.8))
                    HStack(spacing: 26) {
                        Button { nav.tab = .search } label: { Label("Search for your school", systemImage: "magnifyingglass") }
                            .buttonStyle(SitePillButtonStyle(kind: .white))
                        HeroChip(text: "schools", bold: "\(store.schools.count)")
                        HeroChip(text: "Free to watch")
                        HeroChip(text: "Live and on demand")
                    }
                    .padding(.top, 8)
                }
                .focusSection()
                ShelfTitle(title: "All schools", trailing: "\(store.schools.count) schools")
                SchoolGrid(schools: ordered)
            }
            .padding(.top, 20).padding(.bottom, 60)
        }
        .scrollClipDisabled()
        .siteBackground()
    }

    private var ordered: [School] {
        let live = store.liveSchools
        let favs = store.prefs.favorites
        return store.schools.sorted { a, b in
            let ra = live.contains(a) ? 0 : favs.contains(a.slug) ? 1 : 2
            let rb = live.contains(b) ? 0 : favs.contains(b.slug) ? 1 : 2
            return ra != rb ? ra < rb : a.name.localizedCaseInsensitiveCompare(b.name) == .orderedAscending
        }
    }
}

struct SchoolGrid: View {
    let schools: [School]
    @Environment(FeedStore.self) private var store
    private let columns = Array(repeating: GridItem(.fixed(TVSize.school.width), spacing: 40), count: 5)

    var body: some View {
        LazyVGrid(columns: columns, alignment: .leading, spacing: 44) {
            ForEach(schools) { s in
                NavigationLink(value: TVRoute.school(s.slug)) {
                    SchoolTile(school: s, isLive: store.liveSchools.contains(s), isFavorite: store.prefs.favorites.contains(s.slug))
                }
                .buttonStyle(SiteCardButtonStyle())
            }
        }
    }
}

struct SearchView: View {
    @Environment(FeedStore.self) private var store
    @State private var query = ""

    var body: some View {
        ScrollView {
            let results = store.search(query)
            if results.isEmpty {
                Text("No schools match “\(query)”.").font(.inter(30)).foregroundStyle(Site.muted)
                    .frame(maxWidth: .infinity).padding(.top, 80)
            } else {
                SchoolGrid(schools: results).padding(.vertical, 30)
            }
        }
        .scrollClipDisabled()
        .siteBackground()
        .searchable(text: $query, prompt: "Find your school")
    }
}
