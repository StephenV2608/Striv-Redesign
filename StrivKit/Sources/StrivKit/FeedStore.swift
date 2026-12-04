import Foundation
import Observation

public enum LoadStatus: Sendable { case loading, ready, offline, error }

/// App state: the feed, what's live, and when to refresh (see design doc "Data behavior").
@MainActor
@Observable
public final class FeedStore {
    public var feed: Feed?
    public var status: LoadStatus = .loading
    public var liveIDs: Set<String> = []
    public var isRefreshing = false
    #if DEBUG
    /// Debug only: stream IDs to show as live regardless of Dacast (for previewing the live look).
    public var forcedLive: Set<String> = []
    #endif
    public let prefs: Prefs

    @ObservationIgnored let repository: FeedRepository
    @ObservationIgnored public let dacast: Dacast
    @ObservationIgnored let now: () -> Date
    /// How old the saved site copy may get before it's re-read (an hour on iPhone, 15 minutes on Apple TV).
    @ObservationIgnored public let refreshInterval: TimeInterval
    /// When the last full read of striv.tv finished (complete or not), so a partial one isn't retried every tick.
    @ObservationIgnored private var lastFetched: Date?
    @ObservationIgnored private var liveLoop: Task<Void, Never>?
    @ObservationIgnored private var started = false

    public init(repository: FeedRepository, dacast: Dacast, prefs: Prefs,
                refreshInterval: TimeInterval = StrivKit.fullRefreshInterval, now: @escaping () -> Date = { Date() }) {
        self.repository = repository; self.dacast = dacast; self.prefs = prefs; self.now = now
        self.refreshInterval = refreshInterval
    }

    /// Show the cache at once, then refresh if it's older than `refreshInterval`.
    public func start() async {
        guard !started else { return }
        started = true
        if let cached = await repository.loadCached() {
            feed = cached
            status = .ready
        }
        await refresh(force: false)
        await checkLive()
    }

    /// `force` = pull-to-refresh / Retry. Otherwise only fetches when the feed is stale.
    public func refresh(force: Bool) async {
        if !force, let feed {
            if !feed.isStale(now: now(), interval: refreshInterval) { return }
            // A partial refresh comes back already "stale"; wait before trying again.
            let retry = min(refreshInterval, StrivKit.incompleteRetryInterval)
            if let lastFetched, now().timeIntervalSince(lastFetched) < retry { return }
        }
        if isRefreshing { return }
        isRefreshing = true
        defer { isRefreshing = false }
        if feed == nil { status = .loading }
        do {
            feed = try await repository.fetchFull(previous: feed)
            lastFetched = now()
            status = .ready
        } catch is CancellationError {
            // Interrupted (e.g. the app went to the background): not a failure. Try again next time.
        } catch {
            status = feed == nil ? .error : .offline
        }
        if force { await checkLive() }
    }

    /// Re-reads one school's page when it's opened, if our copy is older than 5 minutes.
    public func openSchool(_ slug: String) async {
        guard let feed, let school = feed.schools.first(where: { $0.slug == slug }),
              school.channelIsStale(now: now()) else { return }
        if let updated = try? await repository.refreshChannel(slug, in: feed) {
            // keep any newer full refresh that landed meanwhile, but take this school's page
            if var current = self.feed, let i = current.schools.firstIndex(where: { $0.slug == slug }),
               let s = updated.schools.first(where: { $0.slug == slug }) {
                current.schools[i] = s
                self.feed = current
            }
            await checkLive()
        }
    }

    /// Asks Dacast (not striv.tv) which cameras are on air.
    public func checkLive() async {
        guard let feed else { return }
        #if DEBUG
        defer { liveIDs.formUnion(forcedLive) }
        #endif
        let streams = feed.schools.flatMap { s in s.live.map { (account: s.account, id: $0.id) } }
        guard !streams.isEmpty else { liveIDs = []; return }
        liveIDs = await dacast.liveStreamIDs(streams)
    }

    /// Foreground: refresh if stale and re-check live streams now and every 90 s. Background: stop the live checks.
    /// Refreshes run in their own task so leaving the app briefly doesn't cut a refresh off halfway.
    public func setActive(_ active: Bool) {
        liveLoop?.cancel()
        liveLoop = nil
        guard active else { return }
        let wasStarted = started
        Task { [weak self] in
            if wasStarted { await self?.refresh(force: false) } else { await self?.start() }
        }
        liveLoop = Task { [weak self] in
            if wasStarted { await self?.checkLive() }
            while !Task.isCancelled {
                try? await Task.sleep(for: .seconds(StrivKit.liveCheckInterval))
                if Task.isCancelled { break }
                await self?.checkLive()
                Task { [weak self] in await self?.refresh(force: false) }
            }
        }
    }

    // MARK: Queries

    public var schools: [School] { feed?.schools ?? [] }

    public var liveSchools: [School] {
        schools.filter { s in s.live.contains { liveIDs.contains($0.id) } }
    }

    public func school(_ slug: String) -> School? { schools.first { $0.slug == slug } }

    /// Games from 3 hours ago onward, soonest first.
    public func upcoming(school: String? = nil) -> [Event] {
        let cutoff = now().addingTimeInterval(-3 * 3600)
        return (feed?.events ?? [])
            .filter { e in (school == nil || e.school == school) && (e.start.map { $0 >= cutoff } ?? false) }
            .sorted { ($0.start ?? .distantFuture) < ($1.start ?? .distantFuture) }
    }

    /// Every word typed must start a word of the school's name.
    public func search(_ query: String) -> [School] {
        let tokens = query.lowercased().split(whereSeparator: { $0.isWhitespace || $0.isPunctuation })
        guard !tokens.isEmpty else { return schools }
        return schools.filter { s in
            let words = s.name.lowercased().split(whereSeparator: { $0.isWhitespace || $0.isPunctuation })
            return tokens.allSatisfy { t in words.contains { $0.hasPrefix(t) } }
        }
    }
}
