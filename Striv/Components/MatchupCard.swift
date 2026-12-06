import SwiftUI
import StrivKit

/// One game, styled like the site's "Coming up" cards (.hm-event): a stripe fading from the away team's
/// color to the home team's, date and time on top, both teams' logos side by side, then sport and level.
struct MatchupCard: View {
    let event: Event
    /// Show the date next to the time (Home's "Coming up" strip). The Schedule list already groups by day.
    var showDay = false

    private var awayColor: Color { SchoolColors.shared.color(logoURL: event.awayLogo, fallbackSlug: event.school) }
    private var homeColor: Color { SchoolColors.shared.color(logoURL: event.homeLogo, fallbackSlug: event.school) }

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .firstTextBaseline) {
                if showDay, let start = event.start {
                    Text(Formatting.shortDate(start)).font(.inter(15, .bold)).foregroundStyle(Palette.text)
                }
                Spacer(minLength: 8)
                if let start = event.start {
                    Text(Formatting.time(start)).font(.inter(15, .bold)).foregroundStyle(Palette.orangeText)
                }
            }
            HStack(alignment: .top, spacing: 8) {
                if !event.awayName.isEmpty {
                    team(event.awayName, logo: event.awayLogo)
                    Text("at").font(.inter(13)).foregroundStyle(Palette.muted).padding(.top, 18)
                }
                if !event.homeName.isEmpty {
                    team(event.homeName, logo: event.homeLogo)
                } else if event.awayName.isEmpty {
                    Text(event.title).font(.heading(16)).foregroundStyle(Palette.text)
                        .frame(maxWidth: .infinity, minHeight: 56)
                }
            }
            .frame(maxWidth: .infinity)
            Divider().overlay(Palette.cardBorder)
            HStack(spacing: 7) {
                Image(systemName: sportSymbol(event.sport)).font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(Palette.orange)
                Text(sportLine).font(.inter(13)).foregroundStyle(Palette.muted).lineLimit(1)
            }
        }
        .padding(.horizontal, 16).padding(.top, 20).padding(.bottom, 14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .overlay(alignment: .top) {
            LinearGradient(colors: [event.awayName.isEmpty ? homeColor : awayColor, homeColor],
                           startPoint: .leading, endPoint: .trailing)
                .frame(height: 5)
        }
        .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
        .strivCard()
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(accessibilityText)
    }

    private var sportLine: String {
        let g = event.gender.trimmingCharacters(in: .whitespaces)
        return g.isEmpty ? event.sport : "\(g) · \(event.sport)"
    }

    private var accessibilityText: String {
        var s = event.title + ", " + sportLine
        if let start = event.start { s += ", " + Formatting.when(start) }
        return s
    }

    private func team(_ name: String, logo: String) -> some View {
        VStack(spacing: 6) {
            AsyncImage(url: URL(string: logo)) { phase in
                if let image = phase.image {
                    image.resizable().scaledToFit()
                } else {
                    Text(initials(name)).font(.heading(16)).foregroundStyle(SchoolColors.shared.color(logoURL: logo, fallbackSlug: nil))
                }
            }
            .frame(width: 48, height: 48)
            .padding(4)
            .background(Circle().fill(.white))
            Text(teamLabel(name, logo: logo)).font(.inter(13, .semibold)).foregroundStyle(Palette.text)
                .lineLimit(1).minimumScaleFactor(0.8)
        }
        .frame(maxWidth: .infinity)
    }

    /// The site shows each team's abbreviation ("SDA", "ELM-M"), which it takes from the logo file name.
    private func teamLabel(_ name: String, logo: String) -> String {
        if let r = logo.range(of: #"Logo-([^./?]+)\."#, options: .regularExpression) {
            return String(logo[r].dropFirst(5).dropLast())
        }
        return SchoolColors.shared.abbr(name: name) ?? name.split(separator: " ").first.map(String.init) ?? name
    }
}

/// An SF Symbol for a sport name from striv.tv ("Basketball", "Concert", …).
func sportSymbol(_ sport: String) -> String {
    let s = sport.lowercased()
    let map: [(String, String)] = [
        ("basketball", "basketball.fill"), ("volleyball", "volleyball.fill"), ("football", "football.fill"),
        ("wrestl", "figure.wrestling"), ("soccer", "soccerball"), ("softball", "baseball.fill"), ("baseball", "baseball.fill"),
        ("cross", "figure.run"), ("track", "figure.run"), ("golf", "figure.golf"), ("tennis", "tennis.racket"),
        ("swim", "figure.pool.swim"), ("bowling", "figure.bowling"), ("graduat", "graduationcap.fill"),
        ("concert", "music.note"), ("music", "music.note"), ("band", "music.note"), ("choir", "music.mic"),
        ("play", "theatermasks.fill"), ("theat", "theatermasks.fill"), ("art", "theatermasks.fill"),
    ]
    return map.first { s.contains($0.0) }?.1 ?? "sportscourt.fill"
}

#Preview {
    MatchupCard(event: Event(school: "jcc", title: "Mead at JCC", sport: "Basketball", gender: "Girls",
                             homeName: "JCC Thunderbirds", homeLogo: "", awayName: "Mead Raiders", awayLogo: "", start: Date()),
                showDay: true)
        .frame(width: 260).padding().siteBackground()
}
