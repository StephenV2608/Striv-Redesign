import XCTest
@testable import StrivKit

final class DacastTests: XCTestCase {
    let notLive = "This stream isn't live right now. Check the schedule for the next broadcast."
    let unavailable = "This video isn't available right now. Please try again later."

    func access(_ kind: String, _ id: String) -> String { dacastAccessURL(account: "acct", kind: kind, id: id).absoluteString }

    func testAccessURL() {
        XCTAssertEqual(dacastAccessURL(account: "abc", kind: "live", id: "x").absoluteString,
                       "https://playback.dacast.com/content/access?contentId=abc-live-x&provider=universe")
    }

    func testFirstVariantURL() {
        XCTAssertEqual(firstVariantURL(master: "https://h/a/master.m3u8?t=1", body: "#EXTM3U\n#EXT-X-STREAM-INF:x\nv1.m3u8"),
                       "https://h/a/v1.m3u8")
        XCTAssertEqual(firstVariantURL(master: "https://h/a/master.m3u8", body: "#EXTM3U\nhttps://cdn/v.m3u8"), "https://cdn/v.m3u8")
        XCTAssertNil(firstVariantURL(master: "https://h/a/master.m3u8", body: "#EXTM3U\n"))
    }

    func testResolveVod() async {
        let c = StubHTTPClient()
        c.on(access("vod", "v1"), body: #"{"hls":"https://h/v.m3u8"}"#)
        let r = await Dacast(client: c).resolve(account: "acct", kind: "vod", id: "v1")
        XCTAssertEqual(r, .ok(URL(string: "https://h/v.m3u8")!))
    }

    func testResolveLiveOnAir() async {
        let c = StubHTTPClient()
        c.on(access("live", "s1"), body: #"{"hls":"https://h/a/master.m3u8"}"#)
        c.on("https://h/a/master.m3u8", body: "#EXTM3U\n#EXT-X-STREAM-INF:x\nv1.m3u8")
        c.on("https://h/a/v1.m3u8", body: "#EXTM3U\n#EXTINF:2,\nseg1.ts")
        let r = await Dacast(client: c).resolve(account: "acct", kind: "live", id: "s1")
        XCTAssertEqual(r, .ok(URL(string: "https://h/a/master.m3u8")!))
    }

    func testResolveLiveOffAir() async {
        let c = StubHTTPClient()
        c.on(access("live", "s1"), body: #"{"hls":"https://h/a/master.m3u8"}"#)
        c.on("https://h/a/master.m3u8", body: "#EXTM3U\n#EXT-X-STREAM-INF:x\nv1.m3u8")
        // variant 404 (unrouted)
        let r = await Dacast(client: c).resolve(account: "acct", kind: "live", id: "s1")
        XCTAssertEqual(r, .error(notLive))

        let c2 = StubHTTPClient()
        c2.on(access("live", "s1"), body: #"{"hls":"https://h/a/master.m3u8"}"#)
        c2.on("https://h/a/master.m3u8", body: "#EXTM3U\n#EXT-X-STREAM-INF:x\nv1.m3u8")
        c2.on("https://h/a/v1.m3u8", body: "#EXTM3U\n")
        let r2 = await Dacast(client: c2).resolve(account: "acct", kind: "live", id: "s1")
        XCTAssertEqual(r2, .error(notLive))
    }

    func testResolveUnavailable() async {
        let c = StubHTTPClient()
        c.on(access("vod", "v1"), status: 500, body: "oops")
        let r = await Dacast(client: c).resolve(account: "acct", kind: "vod", id: "v1")
        XCTAssertEqual(r, .error(unavailable))

        let c2 = StubHTTPClient()
        c2.on(access("vod", "v1"), body: "{}")
        let r2 = await Dacast(client: c2).resolve(account: "acct", kind: "vod", id: "v1")
        XCTAssertEqual(r2, .error(unavailable))
    }

    func testLiveStreamIDs() async {
        let c = StubHTTPClient()
        c.on(access("live", "on"), body: #"{"hls":"https://h/on/master.m3u8"}"#)
        c.on("https://h/on/master.m3u8", body: "#EXTM3U\nv.m3u8")
        c.on("https://h/on/v.m3u8", body: "#EXTM3U\n#EXTINF:2,\ns.ts")
        c.on(access("live", "off"), body: #"{"hls":"https://h/off/master.m3u8"}"#)
        c.on("https://h/off/master.m3u8", body: "#EXTM3U\nv.m3u8")
        c.on(access("live", "boom"), body: nil) // network error
        let ids = await Dacast(client: c).liveStreamIDs([("acct", "on"), ("acct", "off"), ("acct", "boom")])
        XCTAssertEqual(ids, ["on"])
    }

    func testIsLive() async {
        let c = StubHTTPClient()
        c.on(access("live", "on"), body: #"{"hls":"https://h/on/v.m3u8"}"#)
        c.on("https://h/on/v.m3u8", body: "#EXTM3U\n#EXTINF:2,\ns.ts")
        let d = Dacast(client: c)
        let on = await d.isLive(account: "acct", id: "on")
        let off = await d.isLive(account: "acct", id: "off")
        XCTAssertTrue(on)
        XCTAssertFalse(off)
    }
}
