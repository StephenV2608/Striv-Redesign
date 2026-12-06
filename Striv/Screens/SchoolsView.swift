import SwiftUI
import StrivKit

struct SchoolsView: View {
    @Environment(FeedStore.self) private var store
    @Environment(AppNav.self) private var nav
    @Environment(\.horizontalSizeClass) private var sizeClass

    var body: some View {
        @Bindable var nav = nav
        let results = store.search(nav.schoolsQuery)
        let favorites = results.filter { store.prefs.favorites.contains($0.slug) }
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                OfflineBanner()
                if !favorites.isEmpty {
                    section("My schools", favorites)
                }
                if results.isEmpty {
                    Text("No schools match “\(nav.schoolsQuery)”.")
                        .font(.inter(15)).foregroundStyle(Palette.muted).frame(maxWidth: .infinity).padding(.top, 40)
                } else {
                    section(favorites.isEmpty ? "All schools" : "All schools", results)
                }
                if favorites.isEmpty && nav.schoolsQuery.isEmpty {
                    Label("Tap the star on a school to pin it here.", systemImage: "star")
                        .font(.inter(13)).foregroundStyle(Palette.muted)
                }
            }
            .readableWidth()
            .padding(16)
        }
        .refreshable { await store.refresh(force: true) }
        .navigationTitle("Schools")
        .searchable(text: $nav.schoolsQuery, placement: .navigationBarDrawer(displayMode: .always), prompt: "Search schools")
    }

    private func section(_ title: String, _ schools: [School]) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            SectionHeader(title: title)
            LazyVGrid(columns: Wide.grid(sizeClass, minimum: 200), spacing: 12) {
                ForEach(schools) { s in
                    NavigationLink(value: Route.school(s.slug)) {
                        SchoolCard(school: s, isLive: store.liveSchools.contains(s),
                                   favorite: store.prefs.favorites.contains(s.slug),
                                   onToggleFavorite: { withAnimation { store.prefs.toggleFavorite(s.slug) } })
                    }.buttonStyle(.plain)
                }
            }
        }
    }
}
