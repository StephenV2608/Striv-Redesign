import XCTest
@testable import StrivKit

final class ModelTests: XCTestCase {
    static func sampleFeed() -> Feed {
        Feed(
            generated: Date(timeIntervalSince1970: 1_800_000_000),
            dacastAccount: "acct",
            schools: [School(slug: "milford", name: "Milford Eagles", url: "https://striv.tv/channel/milford/",
                             logo: "https://striv.tv/l.png", account: "acct",
                             live: [LiveStream(id: "s1", label: "Main Gym")],
                             videos: [Video(id: "v1", title: "GBB vs Crete", description: "d", thumb: "t", sport: "Basketball")],
                             channelFetched: Date(timeIntervalSince1970: 1_800_000_000))],
            events: [Event(school: "milford", title: "Crete at Milford", sport: "Basketball", gender: "Girls",
                           homeName: "Milford", homeLogo: "h", awayName: "Crete", awayLogo: "a",
                           start: Date(timeIntervalSince1970: 1_800_010_000))]
        )
    }

    func testOldCacheWithoutBannerStillDecodes() throws {
        var obj = try JSONSerialization.jsonObject(with: JSONEncoder.striv.encode(Self.sampleFeed())) as! [String: Any]
        var schools = obj["schools"] as! [[String: Any]]
        schools[0].removeValue(forKey: "banner")
        obj["schools"] = schools
        let feed = try JSONDecoder.striv.decode(Feed.self, from: JSONSerialization.data(withJSONObject: obj))
        XCTAssertNil(feed.schools[0].banner)
    }

    func testFeedJSONRoundTrip() throws {
        let feed = Self.sampleFeed()
        let data = try JSONEncoder.striv.encode(feed)
        XCTAssertEqual(try JSONDecoder.striv.decode(Feed.self, from: data), feed)
    }
}
