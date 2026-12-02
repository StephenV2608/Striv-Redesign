import SwiftUI
import StrivKit

struct HomeView: View {
    @Environment(FeedStore.self) private var store
    @Environment(AppNav.self) private var nav
    @State private var query = ""

    private let columns = [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 28) {
                OfflineBanner()
                hero
                liveNow
                comingUp
                schoolsGrid
            }
            .padding(.horizontal, 16)
            .padding(.bottom, 24)
        }
        .defaultScrollAnchor(.top)
        .refreshable { await store.refresh(force: true) }
        .toolbar {
            ToolbarItem(placement: .principal) { StrivWordmark(height: 22) }
        }
        .navigationBarTitleDisplayMode(.inline)
    }

    // MARK: Hero

    private var hero: some View {
        HeroCard {
            VStack(alignment: .leading, spacing: 14) {
                Text("EDUCATION-BASED LIVE STREAMING")
                    .font(.inter(11, .bold)).kerning(1.2).foregroundStyle(Palette.orange)
                Text("Watch your school live")
                    .font(.outfit(34, .heavy)).foregroundStyle(.white).lineSpacing(-4)
                Text("High school games, concerts and events from across Nebraska — live and on replay.")
                    .font(.inter(15)).foregroundStyle(.white.opacity(0.78))
                HStack(spacing: 8) {
                    Image(systemName: "magnifyingglass").foregroundStyle(Palette.muted)
                    TextField("Find your school…", text: $query)
                        .font(.inter(16)).foregroundStyle(Color(hex: "#16161F"))
                        .submitLabel(.search)
                        .onSubmit(openSearch)
                        .environment(\.colorScheme, .light)
                    if !query.isEmpty {
                        Button("Go", action: openSearch).font(.inter(14, .bold)).foregroundStyle(Palette.orange)
                    }
                }
                .padding(.horizontal, 14).padding(.vertical, 12)
                .background(Capsule().fill(.white))
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        PillChip(label: "\(store.schools.count) schools", onDark: true, systemImage: "building.columns")
                        PillChip(label: "\(store.upcoming().count) upcoming events", onDark: true, systemImage: "calendar")
                        PillChip(label: "Free to watch", onDark: true, systemImage: "checkmark.seal")
                    }
                }
                Button { nav.tab = .schools } label: {
                    HStack { Text("Browse schools"); Image(systemName: "arrow.right") }
                        .font(.inter(15, .bold)).foregroundStyle(.white)
                        .padding(.horizontal, 18).padding(.vertical, 11)
                        .background(Capsule().fill(Palette.orange))
                }
            }
        }
    }

    private func openSearch() {
        nav.schoolsQuery = query
        nav.tab = .schools
    }

    // MARK: Live now

    private var liveCameras: [(School, LiveStream)] {
        store.liveSchools.flatMap { s in s.live.filter { store.liveIDs.contains($0.id) }.map { (s, $0) } }
    }

    @ViewBuilder private var liveNow: some View {
        VStack(alignment: .leading, spacing: 12) {
            SectionHeader(title: "Live now", dot: !liveCameras.isEmpty)
            if liveCameras.isEmpty {
                HStack(alignment: .top, spacing: 12) {
                    Image(systemName: "dot.radiowaves.left.and.right").foregroundStyle(Palette.muted).font(.title3)
                    Text(nextUpLine).font(.inter(15)).foregroundStyle(Palette.text)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
                .padding(16).strivCard()
            } else {
                ForEach(liveCameras, id: \.1.id) { school, stream in
                    Button {
                        nav.playing = PlayRequest(account: school.account, kind: "live", id: stream.id, title: "\(school.name) · \(stream.label)")
                    } label: {
                        LiveCameraRow(school: school, stream: stream)
                    }.buttonStyle(.plain)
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

    // MARK: Coming up

    @ViewBuilder private var comingUp: some View {
        let events = Array(store.upcoming().prefix(10))
        if !events.isEmpty {
            VStack(alignment: .leading, spacing: 12) {
                SectionHeader(title: "Coming up", trailing: "Full schedule") { nav.tab = .schedule }
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 12) {
                        ForEach(events) { e in
                            NavigationLink(value: Route.school(e.school)) {
                                MatchupCard(event: e, showDay: true).frame(width: 280)
                            }.buttonStyle(.plain)
                        }
                    }
                    .padding(.vertical, 6).padding(.horizontal, 16)
                }
                .padding(.horizontal, -16)
            }
        }
    }

    // MARK: Schools

    private var schoolsGrid: some View {
        VStack(alignment: .leading, spacing: 12) {
            SectionHeader(title: "Schools on Striv", trailing: "See all") { nav.tab = .schools }
            LazyVGrid(columns: columns, spacing: 12) {
                ForEach(store.schools) { s in
                    NavigationLink(value: Route.school(s.slug)) {
                        SchoolCard(school: s, isLive: store.liveSchools.contains(s))
                    }.buttonStyle(.plain)
                }
            }
        }
    }
}

struct LiveCameraRow: View {
    let school: School
    let stream: LiveStream

    var body: some View {
        HStack(spacing: 14) {
            LogoRing(url: school.logo, color: SchoolColors.shared.color(slug: school.slug, name: school.name), size: 48, name: school.name)
            VStack(alignment: .leading, spacing: 4) {
                LiveBadge()
                Text(school.name).font(.outfit(17, .bold)).foregroundStyle(Palette.text).lineLimit(1)
                Text(stream.label).font(.inter(13, .semibold)).foregroundStyle(Palette.muted)
            }
            Spacer()
            Image(systemName: "play.circle.fill").font(.system(size: 34)).foregroundStyle(Palette.orange)
        }
        .padding(14).strivCard()
        .accessibilityElement(children: .combine)
        .accessibilityLabel("Live: \(school.name), \(stream.label)")
        .accessibilityAddTraits(.isButton)
    }
}

/// The Striv logo: dark lettering in light mode, white lettering in dark mode.
struct StrivWordmark: View {
    var height: CGFloat = 22
    @Environment(\.colorScheme) private var scheme
    var body: some View {
        Image(scheme == .dark ? "LogoWhite" : "Logo").resizable().scaledToFit().frame(height: height)
            .accessibilityLabel("Striv")
    }
}
