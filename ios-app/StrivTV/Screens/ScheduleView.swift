import SwiftUI
import StrivKit

/// The next two weeks of games, one row per day, in the website's card style.
struct ScheduleView: View {
    @Environment(FeedStore.self) private var store

    var body: some View {
        let events = store.upcoming()
        let days = Dictionary(grouping: events) { Formatting.dayKey($0.start ?? .distantFuture) }
        ScrollView {
            VStack(alignment: .leading, spacing: 40) {
                SiteHero(height: 330) {
                    Eyebrow(text: "Schedule")
                    Text("Upcoming games").font(.inter(64, .bold)).foregroundStyle(.white)
                    HStack(spacing: 14) {
                        HeroChip(text: "events", bold: "\(events.count)")
                        HeroChip(text: "Next two weeks")
                        HeroChip(text: "All times Central")
                    }
                }
                if days.isEmpty {
                    Text("No games are scheduled in the next two weeks.").font(.inter(28)).foregroundStyle(Site.muted)
                        .padding(28).frame(maxWidth: .infinity, alignment: .leading).siteCard()
                }
                ForEach(days.keys.sorted(), id: \.self) { day in
                    VStack(alignment: .leading, spacing: 0) {
                        Text(Formatting.dayHeader(day)).font(.inter(22, .bold)).kerning(1.6).foregroundStyle(Site.muted)
                        ScrollView(.horizontal) {
                            LazyHStack(spacing: 40) {
                                ForEach(days[day] ?? []) { e in
                                    NavigationLink(value: TVRoute.school(e.school)) { MatchupTile(event: e, showDay: false) }
                                        .buttonStyle(SiteCardButtonStyle())
                                }
                            }
                            .padding(.vertical, 30)
                        }
                        .scrollClipDisabled()
                    }
                    .focusSection()
                }
            }
            .padding(.top, 20).padding(.bottom, 60)
        }
        .scrollClipDisabled()
        .siteBackground()
    }
}
