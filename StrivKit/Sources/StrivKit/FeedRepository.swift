import Foundation

public struct FeedUnavailable: Error {}

public extension Feed {
    /// Full refresh is due when the feed is older than `interval` (an hour unless the app asks for less).
    func isStale(now: Date, interval: TimeInterval = StrivKit.fullRefreshInterval) -> Bool {
        now.timeIntervalSince(generated) > interval
    }
}

public extension School {
    /// A school's own page is re-read when opened if our copy is older than 5 minutes.
    func channelIsStale(now: Date) -> Bool {
        guard let channelFetched else { return true }
        return now.timeIntervalSince(channelFetched) > StrivKit.channelRefreshInterval
    }
}

/// Next `days` dates in Central time as YYYY-MM-DD, starting today.
public func nextDateKeys(_ days: Int, from now: Date) -> [String] {
    var cal = Calendar(identifier: .gregorian); cal.timeZone = central
    let f = DateFormatter(); f.calendar = cal; f.timeZone = central; f.dateFormat = "yyyy-MM-dd"
    f.locale = Locale(identifier: "en_US_POSIX")
    let start = cal.startOfDay(for: now)
    return (0..<days).map { f.string(from: cal.date(byAdding: .day, value: $0, to: start)!) }
}

/// "YYYY-MM-DD" of a date in Central time.
func dateKey(of date: Date) -> String {
    var cal = Calendar(identifier: .gregorian); cal.timeZone = central
    let c = cal.dateComponents([.year, .month, .day], from: date)
    return String(format: "%04d-%02d-%02d", c.year!, c.month!, c.day!)
}

public actor FeedRepository {
    let client: HTTPClient
    let cacheURL: URL
    let now: @Sendable () -> Date

    public init(client: HTTPClient, cacheURL: URL, now: @escaping @Sendable () -> Date = { Date() }) {
        self.client = client; self.cacheURL = cacheURL; self.now = now
    }

    public func loadCached() -> Feed? {
        guard let data = try? Data(contentsOf: cacheURL),
              let feed = try? JSONDecoder.striv.decode(Feed.self, from: data),
              !feed.schools.isEmpty else { return nil }
        return feed
    }

    public func save(_ feed: Feed) {
        guard let data = try? JSONEncoder.striv.encode(feed) else { return }
        try? FileManager.default.createDirectory(at: cacheURL.deletingLastPathComponent(), withIntermediateDirectories: true)
        try? data.write(to: cacheURL, options: .atomic)
    }

    private func page(_ url: String, timeout: TimeInterval) async -> String? {
        guard let u = URL(string: url), let (code, body) = try? await client.get(u, timeout: timeout), code == 200 else { return nil }
        return body
    }

    /// Reads the school list, every channel page and 14 days of schedule. ~40 requests.
    /// Pages that fail keep their part of `previous`; an incomplete refresh is due again after 15 minutes.
    /// Throws `CancellationError` (and saves nothing) if the task is cancelled.
    public func fetchFull(previous: Feed? = nil) async throws -> Feed {
        let base = StrivKit.baseURL.absoluteString
        let listHTML = await page(base + "/schools/", timeout: 20)
        try Task.checkCancellation()
        guard let listHTML else { throw FeedUnavailable() }
        let list = parseSchoolList(listHTML)
        guard !list.isEmpty else { throw FeedUnavailable() }
        let fetchedAt = now()
        let client = self.client
        var complete = true

        let keys = nextDateKeys(StrivKit.scheduleDays, from: fetchedAt)
        let schedulePages = await concurrentMap(keys, limit: 7) { key -> [Event]? in
            guard let u = URL(string: base + "/upcoming-events/?date=" + key),
                  let (code, body) = try? await client.get(u, timeout: 20), code == 200 else { return nil }
            return parseSchedulePage(body, dateKey: key)
        }
        try Task.checkCancellation()

        // Games schools added on the redesigned site (one page). If it's down, striv.tv's games still show.
        let redesignHTML = await page(StrivKit.redesignScheduleURL.absoluteString, timeout: 20)
        try Task.checkCancellation()

        let urls = list.map(\.url)
        let channelPages = await concurrentMap(urls, limit: 8) { url -> String? in
            guard let u = URL(string: url), let (code, body) = try? await client.get(u, timeout: 25), code == 200 else { return nil }
            return body
        }
        try Task.checkCancellation()

        var schools: [School] = []
        for (i, entry) in list.enumerated() {
            guard let html = channelPages[i] else {
                complete = false
                if let old = previous?.schools.first(where: { $0.slug == entry.slug }) { schools.append(old) }
                continue
            }
            let d = parseChannelPage(html)
            schools.append(School(slug: entry.slug, name: entry.name, url: entry.url, logo: d.logo, banner: d.banner, account: d.account,
                                  live: d.live, videos: d.videos, channelFetched: fetchedAt))
        }
        guard !schools.isEmpty else { throw FeedUnavailable() }
        let account = schools.first { !$0.account.isEmpty }?.account ?? ""
        for i in schools.indices where schools[i].account.isEmpty { schools[i].account = account }
        schools.sort { $0.name.localizedCaseInsensitiveCompare($1.name) == .orderedAscending }

        var events: [Event] = []
        for (i, key) in keys.enumerated() {
            if let page = schedulePages[i] {
                events += page
            } else {
                complete = false
                events += (previous?.events ?? []).filter { e in e.start.map { dateKey(of: $0) == key } ?? false }
            }
        }

        if let redesignHTML {
            let known = Set(schools.map(\.slug))
            events = mergeEvents(events, redesign: parseRedesignEvents(redesignHTML).filter { known.contains($0.school) })
        }

        let generated = complete ? fetchedAt : fetchedAt.addingTimeInterval(-(StrivKit.fullRefreshInterval - StrivKit.incompleteRetryInterval))
        let feed = Feed(generated: generated, dacastAccount: account, schools: schools, events: events)
        save(feed)
        return feed
    }

    /// Re-reads one school's channel page and returns the feed with that school replaced.
    public func refreshChannel(_ slug: String, in feed: Feed) async throws -> Feed {
        guard let i = feed.schools.firstIndex(where: { $0.slug == slug }),
              let html = await page(feed.schools[i].url, timeout: 20) else { throw FeedUnavailable() }
        let d = parseChannelPage(html)
        var out = feed
        out.schools[i].logo = d.logo.isEmpty ? out.schools[i].logo : d.logo
        out.schools[i].banner = d.banner ?? out.schools[i].banner
        out.schools[i].account = d.account.isEmpty ? feed.dacastAccount : d.account
        out.schools[i].live = d.live
        out.schools[i].videos = d.videos
        out.schools[i].channelFetched = now()
        save(out)
        return out
    }
}
