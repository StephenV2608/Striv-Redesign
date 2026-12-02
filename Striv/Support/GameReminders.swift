import Foundation
import UserNotifications
import StrivKit

/// Local "game starts in 15 minutes" reminders for starred schools. No server needed:
/// the phone schedules them from the schedule it already has.
@MainActor
@Observable
final class GameReminders: NSObject, UNUserNotificationCenterDelegate {
    private let center = UNUserNotificationCenter.current()
    var authorization: UNAuthorizationStatus = .notDetermined
    @ObservationIgnored weak var nav: AppNav?

    override init() {
        super.init()
        center.delegate = self
    }

    func refreshAuthorization() async {
        authorization = await center.notificationSettings().authorizationStatus
    }

    /// Replaces all pending game reminders with the current plan.
    /// Asks for permission the first time someone has a starred school with reminders on.
    func sync(feed: Feed?, favorites: Set<String>, enabled: Bool) async {
        let pending = await center.pendingNotificationRequests().map(\.identifier).filter { $0.hasPrefix("game-") }
        center.removePendingNotificationRequests(withIdentifiers: pending)
        guard enabled, !favorites.isEmpty, let feed else { return }

        await refreshAuthorization()
        if authorization == .notDetermined {
            _ = try? await center.requestAuthorization(options: [.alert, .sound, .badge])
            await refreshAuthorization()
        }
        guard authorization == .authorized || authorization == .provisional || authorization == .ephemeral else { return }

        for r in reminderPlan(events: feed.events, schools: feed.schools, favorites: favorites, now: Date()) {
            let content = UNMutableNotificationContent()
            content.title = r.event.title
            let sport = r.event.gender.isEmpty ? r.event.sport : "\(r.event.gender) \(r.event.sport)"
            if let start = r.event.start {
                content.body = "Starts at \(Formatting.time(start)) · \(sport). Tap to watch on Striv."
            }
            content.sound = .default
            content.userInfo = ["school": r.event.school]
            let comps = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: r.fireDate)
            let trigger = UNCalendarNotificationTrigger(dateMatching: comps, repeats: false)
            try? await center.add(UNNotificationRequest(identifier: r.id, content: content, trigger: trigger))
        }
    }

    // Show reminders even while the app is open.
    nonisolated func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification)
        async -> UNNotificationPresentationOptions { [.banner, .sound] }

    // Tapping a reminder opens that school's page.
    nonisolated func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse) async {
        guard let slug = response.notification.request.content.userInfo["school"] as? String else { return }
        await MainActor.run {
            nav?.tab = .home
            nav?.pendingSchool = slug
        }
    }
}
