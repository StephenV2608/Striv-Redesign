import Foundation

public struct FeedUnavailable: Error {}

public extension Feed {
    /// Full refresh is due when the feed is older than an hour.
    func isStale(now: Date) -> Bool { now.timeIntervalSince(generated) > StrivKit.fullRefreshInterval }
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
    public func fetchFull() async throws -> Feed {
        let base = StrivKit.baseURL.absoluteString
        guard let listHTML = await page(base + "/schools/", timeout: 20) else { throw FeedUnavailable() }
        let list = parseSchoolList(listHTML)
        guard !list.isEmpty else { throw FeedUnavailable() }
        let fetchedAt = now()
        let client = self.client

        let keys = nextDateKeys(StrivKit.scheduleDays, from: fetchedAt)
        let schedulePages = await concurrentMap(keys, limit: 7) { key -> [Event] in
            guard let u = URL(string: base + "/upcoming-events/?date=" + key),
                  let (code, body) = try? await client.get(u, timeout: 20), code == 200 else { return [] }
            return parseSchedulePage(body, dateKey: key)
        }

        let urls = list.map(\.url)
        let channelPages = await concurrentMap(urls, limit: 8) { url -> String? in
            guard let u = URL(string: url), let (code, body) = try? await client.get(u, timeout: 25), code == 200 else { return nil }
            return body
        }

        var schools: [School] = []
        for (i, entry) in list.enumerated() {
            guard let html = channelPages[i] else { continue }
            let d = parseChannelPage(html)
            schools.append(School(slug: entry.slug, name: entry.name, url: entry.url, logo: d.logo, account: d.account,
                                  live: d.live, videos: d.videos, channelFetched: fetchedAt))
        }
        guard !schools.isEmpty else { throw FeedUnavailable() }
        let account = schools.first { !$0.account.isEmpty }?.account ?? ""
        for i in schools.indices where schools[i].account.isEmpty { schools[i].account = account }
        schools.sort { $0.name.localizedCaseInsensitiveCompare($1.name) == .orderedAscending }

        let feed = Feed(generated: fetchedAt, dacastAccount: account, schools: schools, events: schedulePages.flatMap { $0 })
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
        out.schools[i].account = d.account.isEmpty ? feed.dacastAccount : d.account
        out.schools[i].live = d.live
        out.schools[i].videos = d.videos
        out.schools[i].channelFetched = now()
        save(out)
        return out
    }
}
