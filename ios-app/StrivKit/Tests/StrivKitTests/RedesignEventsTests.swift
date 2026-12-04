import XCTest
@testable import StrivKit

/// Games schools add on the redesigned site (strivrefreshed.wpcomstaging.com) aren't on striv.tv's schedule pages;
/// they come from the `window.STRIV_DEMO_SCHOOLS` data on every redesign page.
final class RedesignEventsTests: XCTestCase {
    func testParsesEveryRedesignEvent() throws {
        let events = parseRedesignEvents(try fixture("redesign_schools"))
        XCTAssertEqual(events.count, 14)
        XCTAssertEqual(Set(events.map(\.school)), ["crete", "elmwood-murdock", "kearney", "milford"])

        let girls = try XCTUnwrap(events.first { $0.school == "milford" && $0.gender == "Girls" })
        XCTAssertEqual(girls.start, centralDate(2026, 12, 4, 18, 0))
        XCTAssertEqual(girls.sport, "Basketball")
        XCTAssertEqual(girls.awayName, "Seward Bluejays")
        XCTAssertEqual(girls.homeName, "Milford Eagles")
        XCTAssertEqual(girls.title, "Seward Bluejays at Milford Eagles")
        XCTAssertEqual(girls.awayLogo, "https://striv.tv/wp-content/uploads/school-logos/Logo-SEW.png")
        XCTAssertFalse(girls.homeLogo.isEmpty)
    }

    func testEventWithoutOpponent() throws {
        let concert = try XCTUnwrap(parseRedesignEvents(try fixture("redesign_schools")).first { $0.sport == "Concert" })
        XCTAssertEqual(concert.school, "milford")
        XCTAssertEqual(concert.awayName, "")
        XCTAssertEqual(concert.title, "Milford Eagles")
        XCTAssertEqual(concert.start, centralDate(2026, 12, 14, 19, 0))
    }

    func testPageWithoutDataGivesNothing() {
        XCTAssertEqual(parseRedesignEvents("<html><body>nothing here</body></html>"), [])
        XCTAssertEqual(parseRedesignEvents("<script>window.STRIV_DEMO_SCHOOLS=[{broken</script>"), [])
    }

    func testMergeAddsNewGamesAndSkipsOnesStrivAlreadyHas() {
        func ev(_ school: String, _ away: String, _ h: Int) -> Event {
            Event(school: school, title: "\(away) at Home", sport: "Basketball", gender: "", homeName: "Home",
                  homeLogo: "", awayName: away, awayLogo: "", start: centralDate(2026, 12, 4, h, 0))
        }
        let striv = [ev("milford", "Seward Bluejays", 18)]
        let redesign = [ev("milford", "seward bluejays ", 18), ev("milford", "Seward Bluejays", 19), ev("crete", "Waverly", 18)]
        let merged = mergeEvents(striv, redesign: redesign)
        XCTAssertEqual(merged.count, 3)
        XCTAssertEqual(merged.filter { $0.school == "milford" }.count, 2)
    }
}
