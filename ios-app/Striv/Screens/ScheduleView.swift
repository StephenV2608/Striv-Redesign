import SwiftUI
import StrivKit

struct ScheduleView: View {
    @Environment(FeedStore.self) private var store
    @State private var query = ""
    @State private var sport = "All sports"

    var body: some View {
        let all = store.upcoming()
        let sports = ["All sports"] + Array(Set(all.map(\.sport))).sorted()
        let shown = filtered(all)
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                OfflineBanner()
                Text("All times are Central. Tap a game to go to the school's page and watch.")
                    .font(.inter(14)).foregroundStyle(Palette.muted)
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(sports, id: \.self) { s in
                            PillChip(label: s, selected: s == sport) { withAnimation { sport = s } }
                        }
                    }
                    .padding(.horizontal, 16).padding(.vertical, 2)
                }
                .padding(.horizontal, -16)
                if shown.isEmpty {
                    Text(all.isEmpty ? "No games on the schedule for the next two weeks." : "No games match your search.")
                        .font(.inter(15)).foregroundStyle(Palette.muted)
                        .frame(maxWidth: .infinity).padding(.top, 40)
                } else {
                    EventDayList(events: shown)
                }
            }
            .readableWidth()
            .padding(16)
        }
        .refreshable { await store.refresh(force: true) }
        .navigationTitle("Schedule")
        .searchable(text: $query, placement: .navigationBarDrawer(displayMode: .always), prompt: "Search for a school or team…")
    }

    private func filtered(_ events: [Event]) -> [Event] {
        let q = query.trimmingCharacters(in: .whitespaces).lowercased()
        return events.filter { e in
            (sport == "All sports" || e.sport == sport)
                && (q.isEmpty || e.homeName.lowercased().contains(q) || e.awayName.lowercased().contains(q)
                    || e.title.lowercased().contains(q) || (store.school(e.school)?.name.lowercased().contains(q) ?? false))
        }
    }
}
