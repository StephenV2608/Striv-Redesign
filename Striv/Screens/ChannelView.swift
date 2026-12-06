import SwiftUI
import StrivKit

struct ChannelView: View {
    let slug: String
    @Environment(FeedStore.self) private var store
    @Environment(AppNav.self) private var nav

    private enum Section: String, CaseIterable { case live = "Live stream", replays = "On-demand", schedule = "Schedule" }
    @Environment(\.horizontalSizeClass) private var sizeClass

    var body: some View {
        if let school = store.school(slug) {
            content(school)
        } else {
            ContentUnavailableView("School not found", systemImage: "building.columns",
                                   description: Text("This school isn't on Striv right now."))
        }
    }

    private func content(_ school: School) -> some View {
        let color = SchoolColors.shared.color(slug: school.slug, name: school.name)
        let events = store.upcoming(school: slug)
        let favorite = store.prefs.favorites.contains(slug)
        return ScrollViewReader { proxy in
            ScrollView {
                VStack(alignment: .leading, spacing: 28) {
                    OfflineBanner()
                    hero(school, color: color, eventCount: events.count, proxy: proxy)
                    liveSection(school, events: events).id(Section.live)
                    if !school.videos.isEmpty { replaySection(school).id(Section.replays) }
                    scheduleSection(events).id(Section.schedule)
                }
                .readableWidth()
                .padding(.horizontal, 16).padding(.bottom, 24)
            }
        }
        .siteBackground()
        .refreshable { await store.refresh(force: true); await store.openSchool(slug) }
        .task(id: slug) { await store.openSchool(slug) }
        .navigationTitle(school.name)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button { store.prefs.toggleFavorite(slug) } label: {
                    Image(systemName: favorite ? "star.fill" : "star")
                }
                .tint(favorite ? Palette.orange : Palette.text)
                .accessibilityLabel(favorite ? "Remove from My schools" : "Add to My schools")
            }
        }
    }

    // MARK: Hero

    @ViewBuilder
    private func hero(_ school: School, color: Color, eventCount: Int, proxy: ScrollViewProxy) -> some View {
        if let banner = school.banner, let url = URL(string: banner) {
            bannerHeader(school, url: url, color: color, eventCount: eventCount, proxy: proxy)
        } else {
            HeroCard(tint: color) {
                VStack(alignment: .leading, spacing: 14) {
                    HStack(spacing: 14) {
                        LogoRing(url: school.logo, color: color, size: 72, name: school.name)
                        VStack(alignment: .leading, spacing: 4) {
                            eyebrow
                            Text(school.name).font(.heading(26, .heavy)).foregroundStyle(.white)
                                .lineLimit(2).minimumScaleFactor(0.8)
                        }
                    }
                    chips(school, eventCount: eventCount, onDark: true)
                    jumpPills(school, onDark: true, proxy: proxy)
                }
            }
        }
    }

    /// The school's own striv.tv cover banner, shown whole (it's artwork with the school's name in it),
    /// with the logo overlapping its bottom edge — like the school's page on striv.tv.
    private func bannerHeader(_ school: School, url: URL, color: Color, eventCount: Int, proxy: ScrollViewProxy) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Color(hex: "#101018")
                .aspectRatio(1800 / 350, contentMode: .fit)
                .overlay {
                    AsyncImage(url: url) { phase in
                        if let image = phase.image {
                            image.resizable().scaledToFill()
                        } else {
                            LinearGradient(colors: [color.opacity(0.8), Color(hex: "#101018")], startPoint: .leading, endPoint: .trailing)
                        }
                    }
                }
                .clipped()
                .accessibilityLabel("\(school.name) banner")
            VStack(alignment: .leading, spacing: 14) {
                HStack(alignment: .bottom, spacing: 12) {
                    LogoRing(url: school.logo, color: color, size: 76, name: school.name)
                        .background(Circle().fill(Palette.card).padding(-4))
                        .padding(.top, -38)
                    VStack(alignment: .leading, spacing: 2) {
                        eyebrow
                        Text(school.name).font(.heading(24, .heavy)).foregroundStyle(Palette.text)
                            .lineLimit(2).minimumScaleFactor(0.8)
                    }
                    .padding(.top, 8)
                }
                chips(school, eventCount: eventCount, onDark: false)
                jumpPills(school, onDark: false, proxy: proxy)
            }
            .padding(16)
        }
        .clipShape(RoundedRectangle(cornerRadius: 22, style: .continuous))
        .strivCard(radius: 22)
    }

    private var eyebrow: some View {
        Text("STRIV SCHOOLS NETWORK").font(.inter(10, .bold)).kerning(1.1).foregroundStyle(Palette.orangeText)
    }

    private func chips(_ school: School, eventCount: Int, onDark: Bool) -> some View {
        HStack(spacing: 8) {
            PillChip(label: school.videos.isEmpty ? "No videos yet" : videoCountLabel(school.videos.count),
                     onDark: onDark, systemImage: "play.rectangle")
            PillChip(label: eventCount == 1 ? "1 upcoming game" : "\(eventCount) upcoming games", onDark: onDark, systemImage: "calendar")
        }
    }

    private func jumpPills(_ school: School, onDark: Bool, proxy: ScrollViewProxy) -> some View {
        HStack(spacing: 8) {
            ForEach(Section.allCases, id: \.self) { s in
                if s != .replays || !school.videos.isEmpty {
                    PillChip(label: s.rawValue, selected: s == .live, onDark: onDark) {
                        withAnimation { proxy.scrollTo(s, anchor: .top) }
                    }
                }
            }
        }
    }

    // MARK: Live

    @ViewBuilder
    private func liveSection(_ school: School, events: [Event]) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            let anyLive = school.live.contains { store.liveIDs.contains($0.id) }
            SectionHeader(title: "Live stream", dot: anyLive)
            if school.live.isEmpty {
                VStack(alignment: .leading, spacing: 6) {
                    Text("No live streams right now").font(.heading(17, .bold)).foregroundStyle(Palette.text)
                    if let next = events.first(where: { ($0.start ?? .distantPast) > Date() }), let start = next.start {
                        Text("Next game: \(next.title), \(Formatting.when(start)).").font(.inter(14)).foregroundStyle(Palette.muted)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(16).strivCard()
            } else {
                LazyVGrid(columns: Wide.list(sizeClass, minimum: 360), spacing: 12) {
                ForEach(school.live) { stream in
                    let isLive = store.liveIDs.contains(stream.id)
                    Button {
                        nav.playing = PlayRequest(account: school.account, kind: "live", id: stream.id,
                                                  title: "\(school.name) · \(stream.label)")
                    } label: {
                        HStack(spacing: 14) {
                            ZStack {
                                RoundedRectangle(cornerRadius: 12, style: .continuous)
                                    .fill(isLive ? Palette.live.opacity(0.14) : Palette.chip)
                                Image(systemName: isLive ? "video.fill" : "video.slash")
                                    .foregroundStyle(isLive ? Palette.live : Palette.muted)
                            }
                            .frame(width: 52, height: 52)
                            VStack(alignment: .leading, spacing: 4) {
                                if isLive { LiveBadge() }
                                Text(stream.label).font(.heading(17, .bold)).foregroundStyle(Palette.text)
                                Text(isLive ? "Broadcasting now — tap to watch" : "Not live right now")
                                    .font(.inter(13)).foregroundStyle(Palette.muted)
                            }
                            Spacer()
                            Image(systemName: "play.circle.fill").font(.system(size: 30))
                                .foregroundStyle(isLive ? Palette.orange : Palette.muted.opacity(0.5))
                        }
                        .padding(14).strivCard()
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(isLive ? "Watch \(stream.label), live now" : "\(stream.label), not live right now")
                }
                }
            }
        }
    }

    // MARK: Replays

    private func replaySection(_ school: School) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            SectionHeader(title: "On-demand")
            LazyVGrid(columns: Wide.grid(sizeClass, minimum: 240), alignment: .leading, spacing: 16) {
                ForEach(school.videos.prefix(sizeClass == .regular ? 8 : 6)) { v in
                    Button { play(v, school) } label: { VideoTile(video: v) }.buttonStyle(.plain)
                }
            }
            if school.videos.count > (sizeClass == .regular ? 8 : 6) {
                NavigationLink(value: Route.allVideos(school.slug)) {
                    Text("Show all \(videoCountLabel(school.videos.count))")
                        .font(.inter(15, .bold)).foregroundStyle(Palette.orangeText)
                        .frame(maxWidth: .infinity).padding(.vertical, 12)
                        .background(Capsule().strokeBorder(Palette.orange.opacity(0.5), lineWidth: 1.5))
                }
            }
        }
    }

    private func play(_ v: Video, _ school: School) {
        nav.playing = PlayRequest(account: school.account, kind: "vod", id: v.id, title: v.title)
    }

    // MARK: Schedule

    private func scheduleSection(_ events: [Event]) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            SectionHeader(title: "Coming up")
            if events.isEmpty {
                Text("No games on the schedule for the next two weeks.")
                    .font(.inter(14)).foregroundStyle(Palette.muted)
                    .frame(maxWidth: .infinity, alignment: .leading).padding(16).strivCard()
            } else {
                EventDayList(events: events, linkToSchool: false)
            }
        }
    }
}

/// Events grouped under day headers.
struct EventDayList: View {
    let events: [Event]
    var linkToSchool = true

    @Environment(\.horizontalSizeClass) private var sizeClass

    var body: some View {
        let groups = Dictionary(grouping: events) { Formatting.dayKey($0.start ?? .distantFuture) }
        LazyVStack(alignment: .leading, spacing: 12, pinnedViews: []) {
            ForEach(groups.keys.sorted(), id: \.self) { day in
                DayHeader(text: Formatting.dayHeader(day)).padding(.top, 6)
                // One column on iPhone; side-by-side game cards on iPad.
                LazyVGrid(columns: Wide.list(sizeClass, minimum: 300), spacing: 12) {
                    ForEach(groups[day]!) { e in
                        if linkToSchool {
                            NavigationLink(value: Route.school(e.school)) { MatchupCard(event: e) }.buttonStyle(.plain)
                        } else {
                            MatchupCard(event: e)
                        }
                    }
                }
            }
        }
    }
}

struct AllVideosView: View {
    let slug: String
    @Environment(FeedStore.self) private var store
    @Environment(AppNav.self) private var nav
    @State private var sport = "All"
    @Environment(\.horizontalSizeClass) private var sizeClass

    var body: some View {
        let school = store.school(slug)
        let videos = school?.videos ?? []
        let sports = ["All"] + Array(Set(videos.map(\.sport))).sorted()
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                if sports.count > 2 {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            ForEach(sports, id: \.self) { s in
                                PillChip(label: s == "All" ? "All videos" : s, selected: s == sport) { sport = s }
                            }
                        }.padding(.horizontal, 16)
                    }.padding(.horizontal, -16)
                }
                LazyVGrid(columns: Wide.grid(sizeClass, minimum: 240), alignment: .leading, spacing: 16) {
                    ForEach(videos.filter { sport == "All" || $0.sport == sport }) { v in
                        Button {
                            nav.playing = PlayRequest(account: school?.account ?? "", kind: "vod", id: v.id, title: v.title)
                        } label: { VideoTile(video: v) }.buttonStyle(.plain)
                    }
                }
            }
            .readableWidth()
            .padding(16)
        }
        .siteBackground()
        .navigationTitle("On-demand")
        .navigationBarTitleDisplayMode(.inline)
    }
}
