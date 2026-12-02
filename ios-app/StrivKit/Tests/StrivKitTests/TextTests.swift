import XCTest
@testable import StrivKit

final class TextTests: XCTestCase {
    func testCleanTextCollapsesWhitespaceAndEntities() {
        XCTAssertEqual(cleanText("  Alma&nbsp;\n Cardinals "), "Alma Cardinals")
    }
    func testHtmlDecode() {
        XCTAssertEqual(htmlDecode("Bergan &amp; Co&#8217;s"), "Bergan & Co's")
    }
    func testSportOf() {
        XCTAssertEqual(sportOf("GBB vs Crete"), "Basketball")
        XCTAssertEqual(sportOf("Varsity VB"), "Volleyball")
        XCTAssertEqual(sportOf("Spring Show Choir"), "Music & Arts")
        XCTAssertEqual(sportOf("2026 Commencement"), "Graduation")
        XCTAssertEqual(sportOf("Board meeting"), "Other")
    }
}
