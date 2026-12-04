import Foundation
@testable import StrivKit

struct StubError: Error {}

/// Serves canned responses by URL. Unknown URLs -> 404. A response of `nil` body throws (network failure).
final class StubHTTPClient: HTTPClient, @unchecked Sendable {
    private let lock = NSLock()
    private var routes: [(match: (String) -> Bool, status: Int, body: String?, exact: Bool)] = []
    private(set) var requested: [String] = []
    private var prefixLengths: [Int] = []   // per route; 0 for exact and failAll
    /// Seconds every request waits before answering (to test cancellation).
    var delay: Double = 0

    func on(_ url: String, status: Int = 200, body: String?) {
        lock.withLock { routes.append(({ $0 == url }, status, body, true)); prefixLengths.append(0) }
    }
    func onPrefix(_ prefix: String, status: Int = 200, body: String?) {
        lock.withLock { routes.append(({ $0.hasPrefix(prefix) }, status, body, false)); prefixLengths.append(prefix.count) }
    }
    func failAll() { lock.withLock { routes.append(({ _ in true }, 0, nil, false)); prefixLengths.append(0) } }

    var requestCount: Int { lock.withLock { requested.count } }

    func get(_ url: URL, timeout: TimeInterval) async throws -> (Int, String) {
        let s = url.absoluteString
        // Exact URLs win; then the longest matching prefix; failAll() matches last.
        let route: (match: (String) -> Bool, status: Int, body: String?, exact: Bool)? = lock.withLock {
            requested.append(s)
            if let exact = routes.first(where: { $0.exact && $0.match(s) }) { return exact }
            let prefixes = routes.indices.filter { !routes[$0].exact && routes[$0].match(s) }
            guard let best = prefixes.max(by: { prefixLengths[$0] < prefixLengths[$1] }) else { return nil }
            return routes[best]
        }
        if delay > 0 { try await Task.sleep(for: .seconds(delay)) }
        guard let route else { return (404, "") }
        guard let body = route.body else { throw StubError() }
        return (route.status, body)
    }
}
