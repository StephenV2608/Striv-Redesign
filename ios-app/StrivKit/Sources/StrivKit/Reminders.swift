import Foundation

public struct Reminder: Equatable, Sendable {
    public let id: String
    public let fireDate: Date
    public let event: Event
}

/// iOS keeps at most 64 pending local notifications per app; stay under it.
public let maxReminders = 60
public let reminderLead: TimeInterval = 15 * 60

/// Reminders 15 minutes before every upcoming game involving a starred school — whether it's on that
/// school's channel or the school is playing on someone else's channel. Soonest first, capped at 60.
public func reminderPlan(events: [Event], schools: [School], favorites: Set<String>, now: Date) -> [Reminder] {
    guard !favorites.isEmpty else { return [] }
    let starredNames = Set(schools.filter { favorites.contains($0.slug) }.map { normalize($0.name) })
    return events
        .filter { e in
            favorites.contains(e.school) || starredNames.contains(normalize(e.homeName)) || starredNames.contains(normalize(e.awayName))
        }
        .compactMap { e -> Reminder? in
            guard let start = e.start else { return nil }
            let fire = start.addingTimeInterval(-reminderLead)
            guard fire > now else { return nil }
            return Reminder(id: "game-" + e.id, fireDate: fire, event: e)
        }
        .sorted { $0.fireDate < $1.fireDate }
        .reduce(into: [Reminder]()) { out, r in if !out.contains(where: { $0.id == r.id }) { out.append(r) } }
        .prefix(maxReminders)
        .map { $0 }
}

private func normalize(_ s: String) -> String {
    s.lowercased().trimmingCharacters(in: .whitespaces)
}
