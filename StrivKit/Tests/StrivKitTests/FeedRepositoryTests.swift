import XCTest
@testable import StrivKit

final class FeedRepositoryTests: XCTestCase {
    var cacheURL: URL!
    let now = centralDate(2026, 12, 2, 10, 0)

    override func setUp() {
        cacheURL = FileManager.default.temporaryDirectory.appendingPathComponent("feed-\(UUID().uuidString).json")
    }
    override func tearDown() { try? FileManager.default.removeItem(at: cacheURL) }

    func makeClient() throws -> (StubHTTPClient, [(slug: String, name: String, url: String)]) {
        let schoolsHTML = try fixture("schools")
        let list = parseSchoolList(schoolsHTML)
        let c = StubHTTPClient()
        c.on("https://striv.tv/schools/", body: schoolsHTML)
        // first school's channel fails, second has no streams (empty account), rest are Milford's page
        c.on(list[0].url, status: 500, body: "err")
        c.on(list[1].url, body: "<html></html>")
        c.onPrefix("https://striv.tv/channel/", body: try fixture("channel_milford"))
        c.onPrefix("https://striv.tv/upcoming-events/", body: try fixture("upcoming"))
        return (c, list)
    }

    func makeRepo(_ c: HTTPClient) -> FeedRepository {
        FeedRepository(client: c, cacheURL: cacheURL, now: { [now] in now })
    }

    func testFetchFull() async throws {
        let (c, list) = try makeClient()
        let feed = try await makeRepo(c).fetchFull()

        XCTAssertEqual(feed.schools.count, list.count - 1)
        XCTAssertFalse(feed.schools.contains { $0.slug == list[0].slug })
        let names = feed.schools.map(\.name)
        XCTAssertEqual(names, names.sorted { $0.localizedCaseInsensitiveCompare($1) == .orderedAscending })
        let emptyOne = try XCTUnwrap(feed.schools.first { $0.slug == list[1].slug })
        XCTAssertEqual(emptyOne.account, feed.dacastAccount)
        XCTAssertFalse(feed.dacastAccount.isEmpty)
        XCTAssertTrue(feed.schools.allSatisfy { $0.channelFetched == now })
        // one channel page failed, so the refresh is incomplete and due again after 15 minutes
        XCTAssertEqual(feed.generated, now.addingTimeInterval(-45 * 60))

        let schedule = c.requested.filter { $0.contains("upcoming-events/?date=") }
        XCTAssertEqual(schedule.count, 14)
        XCTAssertTrue(schedule.contains("https://striv.tv/upcoming-events/?date=2026-12-02"))
        XCTAssertTrue(schedule.contains("https://striv.tv/upcoming-events/?date=2026-12-15"))
        XCTAssertFalse(feed.events.isEmpty)
        XCTAssertTrue(FileManager.default.fileExists(atPath: cacheURL.path))
    }

    func testFetchFullAddsGamesFromTheRedesignedSite() async throws {
        let (c, _) = try makeClient()
        c.on(StrivKit.redesignScheduleURL.absoluteString, body: try fixture("redesign_schools"))
        let feed = try await makeRepo(c).fetchFull()
        XCTAssertTrue(c.requested.contains(StrivKit.redesignScheduleURL.absoluteString))
        let milford = feed.events.filter { $0.school == "milford" && $0.awayName == "Seward Bluejays" }
        XCTAssertEqual(milford.count, 2)
        // only schools that exist in the school list
        let slugs = Set(feed.schools.map(\.slug))
        XCTAssertTrue(feed.events.allSatisfy { slugs.contains($0.school) })
    }

    func testRedesignSiteDownStillRefreshes() async throws {
        let (c, _) = try makeClient()
        c.on(StrivKit.redesignScheduleURL.absoluteString, status: 500, body: "err")
        let feed = try await makeRepo(c).fetchFull()
        XCTAssertFalse(feed.events.isEmpty)
        XCTAssertFalse(feed.events.contains { $0.awayName == "Seward Bluejays" })
    }

    func testCacheRoundTrip() async throws {
        let (c, _) = try makeClient()
        let repo = makeRepo(c)
        let before = await repo.loadCached()
        XCTAssertNil(before)
        let feed = try await repo.fetchFull()
        let after = await repo.loadCached()
        XCTAssertEqual(after, feed)
        try "not json".write(to: cacheURL, atomically: true, encoding: .utf8)
        let corrupt = await repo.loadCached()
        XCTAssertNil(corrupt)
    }

    func testSchoolListFailureThrows() async {
        let c = StubHTTPClient()
        c.failAll()
        do { _ = try await makeRepo(c).fetchFull(); XCTFail("expected throw") } catch { XCTAssertTrue(error is FeedUnavailable) }
    }

    func testStaleness() {
        let feed = Feed(generated: now, dacastAccount: "", schools: [], events: [])
        XCTAssertFalse(feed.isStale(now: now.addingTimeInterval(3599)))
        XCTAssertTrue(feed.isStale(now: now.addingTimeInterval(3601)))
        var s = School(slug: "a", name: "A", url: "", logo: "", account: "", live: [], videos: [])
        XCTAssertTrue(s.channelIsStale(now: now))
        s.channelFetched = now
        XCTAssertFalse(s.channelIsStale(now: now.addingTimeInterval(299)))
        XCTAssertTrue(s.channelIsStale(now: now.addingTimeInterval(301)))
    }

    func testRefreshChannel() async throws {
        let base = ModelTests.sampleFeed()
        var feed = base
        feed.schools.append(School(slug: "crete", name: "Crete", url: "https://striv.tv/channel/crete/", logo: "",
                                   account: "acct", live: [], videos: []))
        let c = StubHTTPClient()
        c.on("https://striv.tv/channel/milford/", body: try fixture("channel_milford"))
        let updated = try await makeRepo(c).refreshChannel("milford", in: feed)
        let m = try XCTUnwrap(updated.schools.first { $0.slug == "milford" })
        XCTAssertGreaterThan(m.videos.count, 1)
        XCTAssertEqual(m.channelFetched, now)
        XCTAssertEqual(updated.schools.first { $0.slug == "crete" }, feed.schools[1])
        XCTAssertEqual(c.requested, ["https://striv.tv/channel/milford/"])
    }

    func testCancelledFetchThrowsAndSavesNothing() async throws {
        let (c, _) = try makeClient()
        c.delay = 0.3
        let repo = makeRepo(c)
        let task = Task { try await repo.fetchFull() }
        try await Task.sleep(for: .seconds(0.1))
        task.cancel()
        do { _ = try await task.value; XCTFail("expected cancellation") } catch { XCTAssertTrue(error is CancellationError) }
        XCTAssertFalse(FileManager.default.fileExists(atPath: cacheURL.path))
    }

    func testFailedChannelKeepsPreviousSchoolAndRetriesSooner() async throws {
        let (c, list) = try makeClient()
        let failing = list[0]
        let previous = Feed(generated: now.addingTimeInterval(-7200), dacastAccount: "acct",
                            schools: [School(slug: failing.slug, name: failing.name, url: failing.url, logo: "old",
                                             account: "acct", live: [], videos: [])], events: [])
        let feed = try await makeRepo(c).fetchFull(previous: previous)
        XCTAssertEqual(feed.schools.first { $0.slug == failing.slug }?.logo, "old")
        // incomplete refresh: due again after 15 minutes, not an hour
        XCTAssertTrue(feed.isStale(now: now.addingTimeInterval(15 * 60 + 1)))
        XCTAssertFalse(feed.isStale(now: now.addingTimeInterval(60)))
    }

    func testFailedScheduleDayKeepsPreviousEventsForThatDay() async throws {
        let (c, _) = try makeClient()
        c.on("https://striv.tv/upcoming-events/?date=2026-12-03", status: 500, body: "err")
        // re-register prefix after the specific failure (first match wins)
        let old = Event(school: "jcc", title: "Old game", sport: "Basketball", gender: "", homeName: "", homeLogo: "",
                        awayName: "", awayLogo: "", start: centralDate(2026, 12, 3, 18, 0))
        let previous = Feed(generated: now.addingTimeInterval(-7200), dacastAccount: "acct", schools: [], events: [old])
        let feed = try await makeRepo(c).fetchFull(previous: previous)
        XCTAssertTrue(feed.events.contains(old))
    }
}
