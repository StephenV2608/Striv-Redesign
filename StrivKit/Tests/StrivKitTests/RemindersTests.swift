import XCTest
@testable import StrivKit

final class RemindersTests: XCTestCase {
    let now = centralDate(2026, 12, 4, 12, 0)
    let schools = [
        School(slug: "milford", name: "Milford Eagles", url: "", logo: "", account: "", live: [], videos: []),
        School(slug: "crete", name: "Crete Cardinals", url: "", logo: "", account: "", live: [], videos: []),
    ]

    func ev(_ school: String, home: String, away: String, at h: Int, _ m: Int = 0, day: Int = 4) -> Event {
        Event(school: school, title: "\(away) at \(home)", sport: "Basketball", gender: "Girls", homeName: home,
              homeLogo: "", awayName: away, awayLogo: "", start: centralDate(2026, 12, day, h, m))
    }

    func testRemindsFifteenMinutesBeforeStarredSchoolsGames() {
        let events = [ev("milford", home: "Milford Eagles", away: "Seward", at: 18),
                      ev("jcc", home: "JCC", away: "Mead", at: 18)]
        let plan = reminderPlan(events: events, schools: schools, favorites: ["milford"], now: now)
        XCTAssertEqual(plan.count, 1)
        XCTAssertEqual(plan[0].fireDate, centralDate(2026, 12, 4, 17, 45))
        XCTAssertEqual(plan[0].event.school, "milford")
    }

    func testMatchesStarredSchoolPlayingAwayOnAnotherChannel() {
        let events = [ev("jcc", home: "JCC Thunderbirds", away: "Crete Cardinals", at: 19)]
        let plan = reminderPlan(events: events, schools: schools, favorites: ["crete"], now: now)
        XCTAssertEqual(plan.count, 1)
    }

    func testSkipsGamesWhoseReminderTimeHasPassed() {
        let events = [ev("milford", home: "Milford Eagles", away: "Seward", at: 12, 10),   // fires 11:55, past
                      ev("milford", home: "Milford Eagles", away: "York", at: 12, 30)]    // fires 12:15
        let plan = reminderPlan(events: events, schools: schools, favorites: ["milford"], now: now)
        XCTAssertEqual(plan.map(\.event.awayName), ["York"])
    }

    func testSoonestFirstCappedAndUniqueIDs() {
        let events = (0..<80).map { i in ev("milford", home: "Milford Eagles", away: "Team \(i)", at: 13 + i % 10, i % 60, day: 5 + i / 10) }
        let plan = reminderPlan(events: events, schools: schools, favorites: ["milford"], now: now)
        XCTAssertEqual(plan.count, 60)
        XCTAssertEqual(plan.map(\.fireDate), plan.map(\.fireDate).sorted())
        XCTAssertEqual(Set(plan.map(\.id)).count, 60)
    }

    func testNoFavoritesNoReminders() {
        let plan = reminderPlan(events: [ev("milford", home: "Milford Eagles", away: "Seward", at: 18)],
                                schools: schools, favorites: [], now: now)
        XCTAssertTrue(plan.isEmpty)
    }

    func testRemindersSettingPersistsAndDefaultsOn() {
        let d = UserDefaults(suiteName: "rem-\(UUID().uuidString)")!
        XCTAssertTrue(Prefs(defaults: d).remindersEnabled)
        Prefs(defaults: d).remindersEnabled = false
        XCTAssertFalse(Prefs(defaults: d).remindersEnabled)
    }
}
