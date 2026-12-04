import SwiftUI
import StrivKit

// Card sizes for a 1920×1080 TV screen viewed from the couch.
enum TVSize {
    static let school = CGSize(width: 300, height: 300)
    static let live = CGSize(width: 470, height: 270)
    static let matchup = CGSize(width: 420, height: 270)
    static let video = CGSize(width: 480, height: 350)
}

/// School logo on a white disc inside a ring of the school's color (as on the website's school cards).
struct LogoRing: View {
    let url: String
    let color: Color
    var size: CGFloat = 96
    var name: String = ""

    var body: some View {
        ZStack {
            Circle().fill(.white)
            AsyncImage(url: URL(string: url)) { phase in
                if let image = phase.image {
                    image.resizable().scaledToFit().padding(size * 0.16)
                } else {
                    Text(initials(name)).font(.inter(size * 0.32, .bold)).foregroundStyle(color)
                }
            }
        }
        .frame(width: size, height: size)
        .overlay(Circle().strokeBorder(color, lineWidth: max(3, size * 0.045)))
        .accessibilityHidden(true)
    }
}

/// A plain logo with no ring (the website's live and schedule cards use these).
struct PlainLogo: View {
    let url: String
    var size: CGFloat = 64
    var name: String = ""
    var color: Color = Palette.orange
    var body: some View {
        AsyncImage(url: URL(string: url)) { phase in
            if let image = phase.image {
                image.resizable().scaledToFit()
            } else {
                Text(initials(name)).font(.inter(size * 0.4, .bold)).foregroundStyle(color)
            }
        }
        .frame(width: size, height: size)
        .accessibilityHidden(true)
    }
}

struct LiveBadge: View {
    var body: some View {
        HStack(spacing: 8) {
            Circle().fill(.white).frame(width: 9, height: 9)
            Text("LIVE").font(.inter(19, .bold)).kerning(0.8)
        }
        .padding(.horizontal, 13).padding(.vertical, 5)
        .foregroundStyle(.white)
        .background(Capsule().fill(Site.live))
    }
}

/// Section title in the website's style: bold Inter, optional red live dot, optional count on the right.
struct ShelfTitle: View {
    let title: String
    var dot = false
    var trailing: String? = nil
    var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: 14) {
            if dot { Circle().fill(Site.live).frame(width: 15, height: 15) }
            Text(title).font(.inter(38, .bold)).foregroundStyle(Site.ink)
            Spacer()
            if let trailing { Text(trailing).font(.inter(22)).foregroundStyle(Site.muted) }
        }
        .accessibilityAddTraits(.isHeader)
    }
}

/// A titled horizontal row of focusable cards.
struct Shelf<Content: View>: View {
    let title: String
    var dot = false
    var trailing: String? = nil
    @ViewBuilder let content: () -> Content

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            ShelfTitle(title: title, dot: dot, trailing: trailing)
            ScrollView(.horizontal) {
                LazyHStack(alignment: .top, spacing: 40) { content() }
                    .padding(.vertical, 34)
            }
            .scrollClipDisabled()
        }
        .focusSection()
    }
}

/// White card with a thin stripe of a school's color across the top (website live/schedule cards).
struct StripedCard<Content: View>: View {
    let color: Color
    let size: CGSize
    @ViewBuilder let content: () -> Content
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            color.frame(height: 7)
            VStack(alignment: .leading, spacing: 0) { content() }
                .padding(.horizontal, 24).padding(.top, 18).padding(.bottom, 20)
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        }
        .frame(width: size.width, height: size.height)
        .siteCard()
    }
}

/// Website "Live now" card: LIVE · Streaming now, logo and school, red Watch now bar.
struct LiveTile: View {
    let school: School
    let stream: LiveStream

    var body: some View {
        let color = SchoolColors.shared.color(slug: school.slug, name: school.name)
        StripedCard(color: color, size: TVSize.live) {
            HStack {
                LiveBadge()
                Spacer()
                Text("Streaming now").font(.inter(20, .bold)).foregroundStyle(Site.orangeText)
            }
            Spacer(minLength: 12)
            HStack(spacing: 18) {
                PlainLogo(url: school.logo, size: 72, name: school.name, color: color)
                VStack(alignment: .leading, spacing: 2) {
                    Text(school.name).font(.inter(27, .bold)).foregroundStyle(Site.ink).lineLimit(2)
                    Text(stream.label).font(.inter(20)).foregroundStyle(Site.muted).lineLimit(1)
                }
            }
            Spacer(minLength: 12)
            Label("Watch now", systemImage: "play.fill")
                .font(.inter(23, .bold)).foregroundStyle(.white)
                .frame(maxWidth: .infinity).padding(.vertical, 13)
                .background(Site.live, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        }
        .accessibilityElement(children: .combine)
        .accessibilityLabel("Live: \(school.name), \(stream.label)")
    }
}

/// Website "Schools on Striv" card: ringed logo and name, centered.
struct SchoolTile: View {
    let school: School
    var isLive = false
    var isFavorite = false

    var body: some View {
        let color = SchoolColors.shared.color(slug: school.slug, name: school.name)
        VStack(spacing: 22) {
            LogoRing(url: school.logo, color: color, size: 140, name: school.name)
            Text(school.name)
                .font(.inter(24, .bold)).foregroundStyle(Site.ink)
                .multilineTextAlignment(.center).lineLimit(2).minimumScaleFactor(0.8)
                .frame(height: 64, alignment: .top)
        }
        .padding(.horizontal, 18).padding(.top, 30)
        .frame(width: TVSize.school.width, height: TVSize.school.height, alignment: .top)
        .siteCard()
        .overlay(alignment: .topLeading) { if isLive { LiveBadge().padding(16) } }
        .overlay(alignment: .topTrailing) {
            if isFavorite {
                Image(systemName: "star.fill").font(.system(size: 26)).foregroundStyle(Palette.orange).padding(18)
            }
        }
        .accessibilityElement(children: .combine)
        .accessibilityLabel(isLive ? "Live: \(school.name)" : school.name)
    }
}

/// A replay: thumbnail on top, title underneath, on a white card.
struct VideoTile: View {
    let video: Video
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            ZStack {
                Color(hex: "#1B1B24")
                AsyncImage(url: URL(string: video.thumb)) { $0.resizable().scaledToFill() } placeholder: {
                    Image(systemName: "play.rectangle").font(.system(size: 60)).foregroundStyle(.white.opacity(0.4))
                }
            }
            .frame(width: TVSize.video.width, height: TVSize.video.width * 9 / 16)
            .clipped()
            .overlay(alignment: .bottomLeading) {
                Image(systemName: "play.fill").font(.system(size: 22, weight: .bold)).foregroundStyle(.white)
                    .frame(width: 54, height: 54).background(Circle().fill(Site.buttonGradient)).padding(16)
            }
            Text(video.title)
                .font(.inter(22, .bold)).foregroundStyle(Site.ink)
                .lineLimit(2).padding(.horizontal, 20).padding(.vertical, 14)
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        }
        .frame(width: TVSize.video.width, height: TVSize.video.height)
        .siteCard()
        .accessibilityElement(children: .combine)
    }
}

/// Website "Coming up" card: date and time, away logo at home logo with abbreviations, sport underneath.
struct MatchupTile: View {
    let event: Event
    var showDay = true

    var body: some View {
        let homeColor = SchoolColors.shared.color(logoURL: event.homeLogo.isEmpty ? event.awayLogo : event.homeLogo,
                                                  fallbackSlug: event.school)
        StripedCard(color: homeColor, size: TVSize.matchup) {
            HStack(alignment: .firstTextBaseline) {
                if showDay, let start = event.start {
                    Text(Formatting.shortDate(start)).font(.inter(24, .bold)).foregroundStyle(Site.ink)
                }
                Spacer()
                if let start = event.start {
                    Text(Formatting.time(start)).font(.inter(24, .bold)).foregroundStyle(Site.orangeText)
                }
            }
            Spacer(minLength: 8)
            if event.homeName.isEmpty && event.awayName.isEmpty {
                Text(event.title).font(.inter(26, .bold)).foregroundStyle(Site.ink).lineLimit(2)
                    .frame(maxWidth: .infinity)
            } else {
                HStack(alignment: .center, spacing: 0) {
                    if !event.awayName.isEmpty { team(event.awayName, logo: event.awayLogo) }
                    if !event.awayName.isEmpty && !event.homeName.isEmpty {
                        Text("at").font(.inter(20)).foregroundStyle(Site.muted).frame(width: 50)
                    }
                    if !event.homeName.isEmpty { team(event.homeName, logo: event.homeLogo) }
                }
                .frame(maxWidth: .infinity)
            }
            Spacer(minLength: 8)
            Divider().overlay(Site.hairline)
            HStack(spacing: 10) {
                Image(systemName: sportSymbol).font(.system(size: 18)).foregroundStyle(Site.orangeText)
                Text(sportLine).font(.inter(19)).foregroundStyle(Site.muted).lineLimit(1)
            }
            .padding(.top, 12)
        }
        .accessibilityElement(children: .combine)
        .accessibilityLabel(accessibilityText)
    }

    private func team(_ name: String, logo: String) -> some View {
        let abbr = SchoolColors.shared.abbr(logoURL: logo) ?? SchoolColors.shared.abbr(name: name) ?? initials(name)
        return VStack(spacing: 8) {
            PlainLogo(url: logo, size: 70, name: name, color: SchoolColors.shared.color(logoURL: logo))
            Text(abbr).font(.inter(20, .bold)).foregroundStyle(Site.ink).lineLimit(1)
        }
        .frame(width: 130)
    }

    private var sportLine: String {
        let g = event.gender.trimmingCharacters(in: .whitespaces)
        return g.isEmpty ? event.sport : "\(g) · \(event.sport)"
    }

    private var sportSymbol: String {
        let s = event.sport.lowercased()
        if s.contains("basketball") { return "basketball.fill" }
        if s.contains("football") { return "football.fill" }
        if s.contains("volleyball") { return "volleyball.fill" }
        if s.contains("soccer") { return "soccerball" }
        if s.contains("baseball") || s.contains("softball") { return "baseball.fill" }
        if s.contains("wrestl") { return "figure.wrestling" }
        if s.contains("concert") || s.contains("music") || s.contains("band") || s.contains("choir") { return "music.note" }
        return "sportscourt.fill"
    }

    private var accessibilityText: String {
        var s = event.awayName.isEmpty ? event.title : "\(event.awayName) at \(event.homeName)"
        s += ", \(sportLine)"
        if let start = event.start { s += ", \(Formatting.when(start))" }
        return s
    }
}
