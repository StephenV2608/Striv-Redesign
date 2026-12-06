import SwiftUI
import StrivKit

struct HomeView: View {
    @Environment(FeedStore.self) private var store
    @Environment(AppNav.self) private var nav
    @State private var query = ""

    @Environment(\.horizontalSizeClass) private var sizeClass

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 28) {
                header
                OfflineBanner()
                hero
                liveNow
                comingUp
                schoolsGrid
            }
            .readableWidth()
            .padding(.horizontal, 16)
            .padding(.bottom, 24)
        }
        .defaultScrollAnchor(.top)
        .siteBackground()
        .refreshable { await store.refresh(force: true) }
        .toolbar(.hidden, for: .navigationBar)
    }

    /// Like the site's top bar: logo on the left, dark-mode and menu buttons on the right.
    private var header: some View {
        HStack {
            StrivWordmark(height: 28)
            Spacer()
            HStack(spacing: 4) {
                AppearanceToggle().frame(width: 40, height: 40)
                Button { nav.showMore = true } label: {
                    Image(systemName: "line.3.horizontal").font(.system(size: 18, weight: .semibold)).frame(width: 40, height: 40)
                }
                .tint(Palette.text)
                .accessibilityLabel("More")
            }
            .font(.system(size: 17, weight: .semibold))
            .padding(.horizontal, 6)
            .background(Capsule().fill(Palette.card))
            .overlay(Capsule().strokeBorder(Palette.cardBorder, lineWidth: 1))
        }
        .padding(.top, 4)
    }

    // MARK: Hero

    private var hero: some View {
        HeroCard {
            VStack(alignment: .leading, spacing: 0) {
                Text("EDUCATION-BASED LIVE STREAMING")
                    .font(.inter(12, .bold)).kerning(1.6).foregroundStyle(Palette.eyebrowOnDark)
                    .padding(.bottom, 10)
                Text("Watch your school live")
                    .font(.heading(34)).tracking(-1.1).foregroundStyle(.white).lineSpacing(-2)
                    .padding(.bottom, 12)
                Text("High school games, concerts and events from across Nebraska — live and on replay, free.")
                    .font(.inter(16)).foregroundStyle(.white.opacity(0.75)).lineSpacing(3)
                    .padding(.bottom, 20)
                HStack(spacing: 10) {
                    Image(systemName: "magnifyingglass").foregroundStyle(Color(hex: "#8A8A9A"))
                    TextField("Find your school…", text: $query)
                        .font(.inter(17)).foregroundStyle(Color(hex: "#16161F"))
                        .submitLabel(.search)
                        .onSubmit(openSearch)
                        .environment(\.colorScheme, .light)
                    if !query.isEmpty {
                        Button("Go", action: openSearch).font(.inter(15, .bold)).foregroundStyle(Palette.orange)
                    }
                }
                .padding(.horizontal, 18).frame(height: 56)
                .background(.white.opacity(0.96), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                .overlay(RoundedRectangle(cornerRadius: 16, style: .continuous).strokeBorder(.white.opacity(0.18), lineWidth: 1))
                .shadow(color: .black.opacity(0.25), radius: 15, x: 0, y: 10)
                FlowChips {
                    HeroChip(bold: "\(store.schools.count)", text: "schools")
                    HeroChip(bold: "\(store.upcoming().count)", text: "upcoming events")
                    HeroChip(text: "Free to watch")
                }
                .padding(.top, 18)
                HStack(spacing: 10) {
                    Button("Browse schools") { nav.tab = .schools }.buttonStyle(SiteButtonStyle(kind: .primary))
                    Button("Full schedule") { nav.tab = .schedule }.buttonStyle(SiteButtonStyle(kind: .glass))
                }
                .padding(.top, 20)
            }
            .frame(maxWidth: 640, alignment: .leading)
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
                nextUpCard
            } else {
                LazyVGrid(columns: Wide.list(sizeClass, minimum: 320), spacing: 12) {
                    ForEach(liveCameras, id: \.1.id) { school, stream in
                        LiveCameraCard(school: school, stream: stream) {
                            nav.playing = PlayRequest(account: school.account, kind: "live", id: stream.id, title: "\(school.name) · \(stream.label)")
                        }
                    }
                }
            }
        }
    }

    /// "No games are on right now. Next up: <orange link to the school>."
    @ViewBuilder private var nextUpCard: some View {
        let next = store.upcoming().first { ($0.start ?? .distantPast) > Date() }
        Group {
            if let next, let start = next.start {
                NavigationLink(value: Route.school(next.school)) {
                    (Text("No games are on right now. Next up: ").foregroundStyle(Palette.text)
                     + Text("\(next.title) \(next.gender) \(next.sport), \(Formatting.when(start))").foregroundStyle(Palette.orangeText)
                     + Text(".").foregroundStyle(Palette.text))
                        .font(.inter(16)).lineSpacing(3).multilineTextAlignment(.leading)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
                .buttonStyle(.plain)
            } else {
                Text("No games are on right now. Check back soon.").font(.inter(16)).foregroundStyle(Palette.text)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
        .padding(18).strivCard()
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
                                MatchupCard(event: e, showDay: true).frame(width: 250)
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
            SectionHeader(title: "Schools on Striv", trailing: "\(store.schools.count) schools")
            LazyVGrid(columns: Wide.grid(sizeClass, minimum: 200), spacing: 12) {
                ForEach(store.schools) { s in
                    NavigationLink(value: Route.school(s.slug)) {
                        SchoolCard(school: s, isLive: store.liveSchools.contains(s))
                    }.buttonStyle(.plain)
                }
            }
        }
    }
}

/// A camera that's on air, like the site's live cards: LIVE tag, school and camera, red Watch button.
struct LiveCameraCard: View {
    let school: School
    let stream: LiveStream
    let watch: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack(spacing: 12) {
                LogoRing(url: school.logo, color: SchoolColors.shared.color(slug: school.slug, name: school.name), size: 48, name: school.name)
                VStack(alignment: .leading, spacing: 5) {
                    LiveBadge()
                    Text(school.name).font(.heading(17)).tracking(-0.3).foregroundStyle(Palette.text).lineLimit(1)
                    Text(stream.label).font(.inter(13)).foregroundStyle(Palette.muted).lineLimit(1)
                }
                Spacer(minLength: 0)
            }
            Button(action: watch) {
                Label("Watch", systemImage: "play.fill")
            }
            .buttonStyle(SiteButtonStyle(kind: .live, fullWidth: true))
            .accessibilityLabel("Watch \(school.name), \(stream.label), live now")
        }
        .padding(16).strivCard()
        .overlay(alignment: .top) {
            Palette.live.frame(height: 5).clipShape(UnevenRoundedRectangle(topLeadingRadius: 18, topTrailingRadius: 18))
        }
    }
}

/// Lays chips out left to right and wraps them onto new lines, like the site's chip row.
struct FlowChips: Layout {
    var spacing: CGFloat = 8
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let width = proposal.width ?? .infinity
        var x: CGFloat = 0, y: CGFloat = 0, row: CGFloat = 0, widest: CGFloat = 0
        for v in subviews {
            let s = v.sizeThatFits(.unspecified)
            if x > 0 && x + s.width > width { y += row + spacing; x = 0; row = 0 }
            x += s.width + spacing; row = max(row, s.height); widest = max(widest, x - spacing)
        }
        return CGSize(width: proposal.width ?? widest, height: y + row)
    }
    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        var x = bounds.minX, y = bounds.minY, row: CGFloat = 0
        for v in subviews {
            let s = v.sizeThatFits(.unspecified)
            if x > bounds.minX && x + s.width > bounds.maxX { y += row + spacing; x = bounds.minX; row = 0 }
            v.place(at: CGPoint(x: x, y: y), proposal: ProposedViewSize(s))
            x += s.width + spacing; row = max(row, s.height)
        }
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
