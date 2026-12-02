import XCTest
@testable import StrivKit

func fixture(_ name: String) throws -> String {
    let url = try XCTUnwrap(Bundle.module.url(forResource: "Fixtures/\(name)", withExtension: "html"))
    return try String(contentsOf: url, encoding: .utf8)
}

func centralDate(_ y: Int, _ mo: Int, _ d: Int, _ h: Int, _ mi: Int) -> Date {
    var c = Calendar(identifier: .gregorian); c.timeZone = central
    return c.date(from: DateComponents(year: y, month: mo, day: d, hour: h, minute: mi))!
}

private func eventHTML(classes: String = "basketball ", away: String? = "Mead Raiders", home: String? = "JCC Thunderbirds",
                       logo: String = "/wp-content/x.png", time: String = "6:00 PM") -> String {
    var s = "<div class=\"upcoming-event \(classes)\"><a class=\"wrapper schools\" href=\"https://striv.tv/channel/jcc/\">"
    if let away { s += "<span class=\"school1\"><img src=\"\(logo)\" />\(away)</span>" }
    if let home { s += "<span class=\"school2 home\"><img src=\"\(logo)\" />\(home)</span>" }
    s += "</a><span class=\"level\">Girls</span><span class=\"time\">\(time)</span></div>"
    return s
}

final class ParserTests: XCTestCase {
    func testSchoolList() throws {
        let list = parseSchoolList(try fixture("schools"))
        XCTAssertGreaterThanOrEqual(list.count, 20)
        XCTAssertTrue(list.contains { $0.slug == "milford" })
        XCTAssertEqual(Set(list.map(\.slug)).count, list.count)
    }

    func testMilfordChannel() throws {
        let c = parseChannelPage(try fixture("channel_milford"))
        XCTAssertNotNil(c.account.range(of: "^[0-9a-f]{32}$", options: .regularExpression))
        XCTAssertFalse(c.live.isEmpty)
        XCTAssertFalse(c.live[0].label.isEmpty)
        XCTAssertFalse(c.videos.isEmpty)
        XCTAssertLessThanOrEqual(c.videos.count, 40)
        for v in c.videos { XCTAssertEqual(v.id.count, 36); XCTAssertTrue(v.thumb.hasPrefix("http")) }
        XCTAssertFalse(c.logo.isEmpty)
    }

    func testChannelBanner() throws {
        let c = parseChannelPage(try fixture("channel_milford"))
        XCTAssertEqual(c.banner, "https://striv.tv/wp-content/uploads/2025/10/Latest-1-1800x350.png")
        let rel = parseChannelPage(#"<div id="title-area" class="cover-photo" style="background-image: url(/wp-content/uploads/2016/06/Default.png);">"#)
        XCTAssertEqual(rel.banner, "https://striv.tv/wp-content/uploads/2016/06/Default.png")
        XCTAssertNil(parseChannelPage("<html></html>").banner)
    }

    func testEmptyChannel() {
        let c = parseChannelPage("<html><body><p>Nothing here</p></body></html>")
        XCTAssertTrue(c.live.isEmpty)
        XCTAssertTrue(c.videos.isEmpty)
    }

    func testExtraStreamWithEmptyLabel() {
        let acct = String(repeating: "a", count: 32)
        let id1 = "11111111-1111-1111-1111-111111111111", id2 = "22222222-2222-2222-2222-222222222222"
        let html = """
        <div id="big-player"><h2>Main Gym</h2><iframe src="https://iframe.dacast.com/live/\(acct)/\(id1)"></iframe><!-- /#big-player -->
        <div class="stream-container"><h2></h2><iframe src="https://iframe.dacast.com/live/\(acct)/\(id2)"></iframe></div>
        """
        let c = parseChannelPage(html)
        XCTAssertEqual(c.live.map(\.label), ["Main Gym", "Stream 2"])
        XCTAssertEqual(c.account, acct)
    }

    func testScheduleTimes() {
        func start(_ t: String) -> Date? { parseSchedulePage(eventHTML(time: t), dateKey: "2026-12-04").first?.start }
        XCTAssertEqual(start("6:00 PM"), centralDate(2026, 12, 4, 18, 0))
        XCTAssertEqual(start("6:00"), centralDate(2026, 12, 4, 18, 0))
        XCTAssertEqual(start("10:30"), centralDate(2026, 12, 4, 22, 30))
        XCTAssertEqual(start("9:30"), centralDate(2026, 12, 4, 21, 30))
        XCTAssertEqual(start("11:00"), centralDate(2026, 12, 4, 11, 0))
        XCTAssertEqual(start("12:00 AM"), centralDate(2026, 12, 4, 0, 0))
    }

    func testScheduleTitlesSportAndLogo() throws {
        let both = try XCTUnwrap(parseSchedulePage(eventHTML(classes: "not-varsity basketball "), dateKey: "2026-12-04").first)
        XCTAssertEqual(both.title, "Mead Raiders at JCC Thunderbirds")
        XCTAssertEqual(both.sport, "Basketball")
        XCTAssertEqual(both.gender, "Girls")
        XCTAssertEqual(both.school, "jcc")
        XCTAssertEqual(both.homeLogo, "https://striv.tv/wp-content/x.png")
        let homeOnly = try XCTUnwrap(parseSchedulePage(eventHTML(away: nil), dateKey: "2026-12-04").first)
        XCTAssertEqual(homeOnly.title, "JCC Thunderbirds")
        let neither = try XCTUnwrap(parseSchedulePage(eventHTML(away: nil, home: nil), dateKey: "2026-12-04").first)
        XCTAssertEqual(neither.title, "Basketball")
    }

    func testScheduleFixture() throws {
        let events = parseSchedulePage(try fixture("upcoming"), dateKey: "2026-12-04")
        XCTAssertGreaterThanOrEqual(events.count, 1)
        XCTAssertTrue(events.allSatisfy { $0.start != nil })
    }
}
