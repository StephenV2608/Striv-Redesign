import SwiftUI
import StrivKit

/// One scheduled game: away team at home team, sport and time.
struct MatchupCard: View {
    let event: Event
    var showDay = false

    var body: some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 8) {
                if !event.awayName.isEmpty {
                    team(event.awayName, logo: event.awayLogo)
                    Text("at").font(.inter(12, .semibold)).foregroundStyle(Palette.muted).padding(.leading, 4)
                }
                if !event.homeName.isEmpty {
                    team(event.homeName, logo: event.homeLogo)
                } else if event.awayName.isEmpty {
                    Text(event.title).font(.outfit(16, .bold)).foregroundStyle(Palette.text)
                }
            }
            Spacer(minLength: 8)
            VStack(alignment: .trailing, spacing: 6) {
                if let start = event.start {
                    Text(showDay ? Formatting.when(start) : Formatting.time(start))
                        .font(.inter(14, .bold)).foregroundStyle(Palette.orangeText).multilineTextAlignment(.trailing)
                }
                Text(sportLine).font(.inter(12, .semibold)).foregroundStyle(Palette.muted).multilineTextAlignment(.trailing)
            }
        }
        .padding(14)
        .frame(maxWidth: .infinity)
        .strivCard(radius: 18)
        .accessibilityElement(children: .combine)
    }

    var sportLine: String {
        let g = event.gender.trimmingCharacters(in: .whitespaces)
        return g.isEmpty ? event.sport : "\(g) \(event.sport)"
    }

    func team(_ name: String, logo: String) -> some View {
        HStack(spacing: 10) {
            LogoRing(url: logo, color: SchoolColors.shared.color(logoURL: logo, fallbackSlug: event.school), size: 34, name: name)
            Text(name).font(.inter(15, .semibold)).foregroundStyle(Palette.text).lineLimit(1)
        }
    }
}

#Preview {
    MatchupCard(event: Event(school: "jcc", title: "Mead at JCC", sport: "Basketball", gender: "Girls",
                             homeName: "JCC Thunderbirds", homeLogo: "", awayName: "Mead Raiders", awayLogo: "", start: Date()))
        .padding().background(Palette.bg)
}
