import SwiftUI
import StrivKit

/// One school, laid out like its striv.tv channel page: dark header with the school's banner,
/// watch-live buttons, then On-demand and Coming up.
struct ChannelView: View {
    let slug: String
    @Environment(FeedStore.self) private var store
    @Environment(TVNav.self) private var nav

    var body: some View {
        Group {
            if let school = store.school(slug) {
                content(school)
            } else {
                Text("This school isn't on Striv right now.").font(.inter(30)).foregroundStyle(Site.muted)
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
            }
        }
        .siteBackground()
        .task(id: slug) { await store.openSchool(slug) }
    }

    private func content(_ school: School) -> some View {
        let color = SchoolColors.shared.color(slug: school.slug, name: school.name)
        let events = store.upcoming(school: slug)
        return ScrollView {
            VStack(alignment: .leading, spacing: 50) {
                header(school, color: color, eventCount: events.count)
                if !school.videos.isEmpty {
                    Shelf(title: "On-demand", trailing: "\(school.videos.count) videos") {
                        ForEach(school.videos) { v in
                            Button {
                                nav.playing = PlayRequest(account: school.account, kind: "vod", id: v.id, title: v.title)
                            } label: { VideoTile(video: v) }
                                .buttonStyle(SiteCardButtonStyle())
                        }
                    }
                }
                if events.isEmpty {
                    VStack(alignment: .leading, spacing: 20) {
                        ShelfTitle(title: "Coming up")
                        Text("No games scheduled in the next two weeks.").font(.inter(26)).foregroundStyle(Site.muted)
                            .padding(28).frame(maxWidth: .infinity, alignment: .leading).siteCard()
                    }
                } else {
                    Shelf(title: "Coming up", trailing: "\(events.count) games") {
                        // Not playable yet; focusable so the row can be scrolled with the remote.
                        ForEach(events) { e in
                            Button {} label: { MatchupTile(event: e) }.buttonStyle(SiteCardButtonStyle())
                        }
                    }
                }
            }
            .padding(.top, 20).padding(.bottom, 60)
        }
        .scrollClipDisabled()
    }

    private func header(_ school: School, color: Color, eventCount: Int) -> some View {
        let favorite = store.prefs.favorites.contains(slug)
        return Site.heroDark
            .frame(height: 460).frame(maxWidth: .infinity)
            .overlay {
                if let banner = school.banner, let url = URL(string: banner) {
                    AsyncImage(url: url) { $0.resizable().scaledToFill() } placeholder: { Color.clear }
                } else {
                    LinearGradient(colors: [Site.heroDark, color.opacity(0.7)], startPoint: .leading, endPoint: .trailing)
                }
            }
            .overlay(LinearGradient(colors: [Site.heroDark.opacity(0.95), Site.heroDark.opacity(0.75), Site.heroDark.opacity(0.1)],
                                    startPoint: .leading, endPoint: .trailing))
            .clipped()
            .overlay(alignment: .leading) {
            VStack(alignment: .leading, spacing: 24) {
                HStack(spacing: 28) {
                    LogoRing(url: school.logo, color: color, size: 130, name: school.name)
                    Text(school.name).font(.inter(60, .bold)).foregroundStyle(.white)
                        .lineLimit(1).minimumScaleFactor(0.6)
                }
                HStack(spacing: 14) {
                    HeroChip(text: "videos", bold: "\(school.videos.count)")
                    HeroChip(text: "upcoming games", bold: "\(eventCount)")
                    OfflineBanner()
                }
                HStack(spacing: 26) {
                    ForEach(school.live) { stream in
                        let isLive = store.liveIDs.contains(stream.id)
                        Button {
                            nav.playing = PlayRequest(account: school.account, kind: "live", id: stream.id,
                                                      title: "\(school.name) · \(stream.label)")
                        } label: {
                            Label(isLive ? "Watch live · \(stream.label)" : stream.label,
                                  systemImage: isLive ? "dot.radiowaves.left.and.right" : "video")
                        }
                        .buttonStyle(SitePillButtonStyle(kind: isLive ? .live : .glass))
                    }
                    Button { store.prefs.toggleFavorite(slug) } label: {
                        Label(favorite ? "In My schools" : "Add to My schools", systemImage: favorite ? "star.fill" : "star")
                    }
                    .buttonStyle(SitePillButtonStyle(kind: favorite ? .primary : .glass))
                }
                .padding(.top, 6)
            }
            .padding(.horizontal, 60)
            }
            .clipShape(RoundedRectangle(cornerRadius: Site.heroRadius, style: .continuous))
        .shadow(color: .black.opacity(0.18), radius: 30, x: 0, y: 16)
        .focusSection()
    }
}
