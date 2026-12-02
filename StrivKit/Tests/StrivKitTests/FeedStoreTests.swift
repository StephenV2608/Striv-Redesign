import XCTest
@testable import StrivKit

@MainActor
final class FeedStoreTests: XCTestCase {
    var cacheURL: URL!
    var defaults: UserDefaults!
    let now = centralDate(2026, 12, 2, 10, 0)

    override func setUp() async throws {
        cacheURL = FileManager.default.temporaryDirectory.appendingPathComponent("store-\(UUID().uuidString).json")
        defaults = UserDefaults(suiteName: "test-\(UUID().uuidString)")!
    }
    override func tearDown() async throws { try? FileManager.default.removeItem(at: cacheURL) }

    func writeCache(generated: Date) throws {
        var feed = ModelTests.sampleFeed()
        feed.generated = generated
        try JSONEncoder.striv.encode(feed).write(to: cacheURL)
    }

    func makeStore(_ client: StubHTTPClient) -> FeedStore {
        let now = self.now
        return FeedStore(repository: FeedRepository(client: client, cacheURL: cacheURL, now: { now }),
                         dacast: Dacast(client: client), prefs: Prefs(defaults: defaults), now: { now })
    }

    func strivRequests(_ c: StubHTTPClient) -> [String] { c.requested.filter { $0.hasPrefix("https://striv.tv") } }

    func testCacheAndFailingFetchIsOffline() async throws {
        try writeCache(generated: now.addingTimeInterval(-7200))
        let c = StubHTTPClient(); c.failAll()
        let store = makeStore(c)
        await store.start()
        XCTAssertEqual(store.status, .offline)
        XCTAssertEqual(store.feed?.schools.first?.slug, "milford")
    }

    func testFirstLaunchOfflineIsError() async {
        let c = StubHTTPClient(); c.failAll()
        let store = makeStore(c)
        await store.start()
        XCTAssertEqual(store.status, .error)
        XCTAssertNil(store.feed)
    }

    func testFreshCacheSkipsNetwork() async throws {
        try writeCache(generated: now.addingTimeInterval(-600))
        let c = StubHTTPClient()
        let store = makeStore(c)
        await store.start()
        XCTAssertEqual(store.status, .ready)
        XCTAssertEqual(strivRequests(c), [])
    }

    func testStaleCacheFetches() async throws {
        try writeCache(generated: now.addingTimeInterval(-7200))
        let c = StubHTTPClient()
        c.on("https://striv.tv/schools/", body: try fixture("schools"))
        c.onPrefix("https://striv.tv/channel/", body: try fixture("channel_milford"))
        c.onPrefix("https://striv.tv/upcoming-events/", body: try fixture("upcoming"))
        let store = makeStore(c)
        await store.start()
        XCTAssertEqual(store.status, .ready)
        XCTAssertGreaterThan(store.feed?.schools.count ?? 0, 20)
    }

    func testForcedRefreshAlwaysFetches() async throws {
        try writeCache(generated: now.addingTimeInterval(-60))
        let c = StubHTTPClient(); c.failAll()
        let store = makeStore(c)
        await store.start()
        XCTAssertEqual(strivRequests(c), [])
        await store.refresh(force: true)
        XCTAssertTrue(strivRequests(c).contains("https://striv.tv/schools/"))
        XCTAssertEqual(store.status, .offline)
    }

    func testSearchAndLiveSchools() async throws {
        let store = makeStore(StubHTTPClient())
        var feed = ModelTests.sampleFeed()
        feed.schools.append(School(slug: "crete", name: "Crete Cardinals", url: "", logo: "", account: "", live: [], videos: []))
        store.feed = feed
        XCTAssertEqual(store.search("crete").map(\.slug), ["crete"])
        XCTAssertEqual(store.search("mil").map(\.slug), ["milford"])
        XCTAssertEqual(store.search("eag").map(\.slug), ["milford"])
        XCTAssertEqual(store.search("  ").count, 2)
        store.liveIDs = ["s1"]
        XCTAssertEqual(store.liveSchools.map(\.slug), ["milford"])
    }

    func testUpcomingDropsOldAndSorts() {
        let store = makeStore(StubHTTPClient())
        func ev(_ title: String, _ offset: TimeInterval, school: String = "milford") -> Event {
            Event(school: school, title: title, sport: "Basketball", gender: "", homeName: "", homeLogo: "",
                  awayName: "", awayLogo: "", start: now.addingTimeInterval(offset))
        }
        var feed = ModelTests.sampleFeed()
        feed.events = [ev("later", 7200), ev("old", -4 * 3600), ev("justStarted", -3600), ev("other", 60, school: "crete")]
        store.feed = feed
        XCTAssertEqual(store.upcoming().map(\.title), ["justStarted", "other", "later"])
        XCTAssertEqual(store.upcoming(school: "milford").map(\.title), ["justStarted", "later"])
    }

    func testPrefsPersist() {
        let a = Prefs(defaults: defaults)
        a.toggleFavorite("milford")
        a.appearance = .dark
        a.saveResumePosition("v1", 120)
        let b = Prefs(defaults: defaults)
        XCTAssertEqual(b.favorites, ["milford"])
        XCTAssertEqual(b.appearance, .dark)
        XCTAssertEqual(b.resumePosition("v1"), 120)
        b.toggleFavorite("milford")
        b.saveResumePosition("v1", nil)
        XCTAssertEqual(Prefs(defaults: defaults).favorites, [])
        XCTAssertNil(Prefs(defaults: defaults).resumePosition("v1"))
    }

    func testResumeChecksLiveImmediately() async throws {
        try writeCache(generated: now.addingTimeInterval(-60))
        let c = StubHTTPClient()
        let store = makeStore(c)
        await store.start()
        let before = c.requested.filter { $0.contains("playback.dacast.com") }.count
        store.setActive(true)
        try await Task.sleep(for: .seconds(0.3))
        store.setActive(false)
        XCTAssertGreaterThan(c.requested.filter { $0.contains("playback.dacast.com") }.count, before)
    }

    func testCancelledFirstLoadIsNotAnError() async throws {
        let c = StubHTTPClient()
        c.on("https://striv.tv/schools/", body: try fixture("schools"))
        c.delay = 0.3
        let store = makeStore(c)
        let task = Task { await store.refresh(force: true) }
        try await Task.sleep(for: .seconds(0.1))
        task.cancel()
        await task.value
        XCTAssertNotEqual(store.status, .error)
        XCTAssertFalse(store.isRefreshing)
    }
}
