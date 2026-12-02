import Foundation
@testable import StrivKit

struct StubError: Error {}

/// Serves canned responses by URL. Unknown URLs -> 404. A response of `nil` body throws (network failure).
final class StubHTTPClient: HTTPClient, @unchecked Sendable {
    private let lock = NSLock()
    private var routes: [(match: (String) -> Bool, status: Int, body: String?, exact: Bool)] = []
    private(set) var requested: [String] = []
    /// Seconds every request waits before answering (to test cancellation).
    var delay: Double = 0

    func on(_ url: String, status: Int = 200, body: String?) {
        lock.withLock { routes.append(({ $0 == url }, status, body, true)) }
    }
    func onPrefix(_ prefix: String, status: Int = 200, body: String?) {
        lock.withLock { routes.append(({ $0.hasPrefix(prefix) }, status, body, false)) }
    }
    func failAll() { lock.withLock { routes.append(({ _ in true }, 0, nil, false)) } }

    var requestCount: Int { lock.withLock { requested.count } }

    func get(_ url: URL, timeout: TimeInterval) async throws -> (Int, String) {
        let s = url.absoluteString
        // Exact URLs win over prefixes; otherwise first registered wins.
        let route: (match: (String) -> Bool, status: Int, body: String?, exact: Bool)? = lock.withLock {
            requested.append(s)
            return routes.first { $0.exact && $0.match(s) } ?? routes.first { $0.match(s) }
        }
        if delay > 0 { try await Task.sleep(for: .seconds(delay)) }
        guard let route else { return (404, "") }
        guard let body = route.body else { throw StubError() }
        return (route.status, body)
    }
}
