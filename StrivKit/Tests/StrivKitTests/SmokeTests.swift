import XCTest
@testable import StrivKit

final class SmokeTests: XCTestCase {
    func testBaseURL() {
        XCTAssertEqual(StrivKit.baseURL.absoluteString, "https://striv.tv")
    }
}
