import SwiftUI
import StrivKit

/// One scheduled game: away team at home team, sport and time.
struct MatchupCard: View {
    let event: Event
    var showDay = false

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .firstTextBaseline) {
                Text(sportLine).font(.inter(12, .semibold)).foregroundStyle(Palette.muted).lineLimit(1)
                Spacer(minLength: 8)
                if let start = event.start {
                    Text(showDay ? Formatting.when(start) : Formatting.time(start))
                        .font(.inter(14, .bold)).foregroundStyle(Palette.orangeText).lineLimit(1)
                }
            }
            if !event.awayName.isEmpty {
                team(event.awayName, logo: event.awayLogo, suffix: event.homeName.isEmpty ? nil : "at")
            }
            if !event.homeName.isEmpty {
                team(event.homeName, logo: event.homeLogo, suffix: nil)
            } else if event.awayName.isEmpty {
                Text(event.title).font(.outfit(16, .bold)).foregroundStyle(Palette.text)
            }
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .strivCard(radius: 18)
        .accessibilityElement(children: .combine)
    }

    var sportLine: String {
        let g = event.gender.trimmingCharacters(in: .whitespaces)
        return g.isEmpty ? event.sport : "\(g) \(event.sport)"
    }

    func team(_ name: String, logo: String, suffix: String?) -> some View {
        HStack(spacing: 10) {
            LogoRing(url: logo, color: SchoolColors.shared.color(logoURL: logo, fallbackSlug: event.school), size: 34, name: name)
            Text(name).font(.inter(15, .semibold)).foregroundStyle(Palette.text).lineLimit(1)
            if let suffix { Text(suffix).font(.inter(13)).foregroundStyle(Palette.muted) }
        }
    }
}

#Preview {
    MatchupCard(event: Event(school: "jcc", title: "Mead at JCC", sport: "Basketball", gender: "Girls",
                             homeName: "JCC Thunderbirds", homeLogo: "", awayName: "Mead Raiders", awayLogo: "", start: Date()))
        .padding().background(Palette.bg)
}
