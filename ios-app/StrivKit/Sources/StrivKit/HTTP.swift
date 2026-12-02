import Foundation

public protocol HTTPClient: Sendable {
    /// Returns (status code, body). Throws on network failure.
    func get(_ url: URL, timeout: TimeInterval) async throws -> (Int, String)
}

public struct URLSessionHTTPClient: HTTPClient {
    let session: URLSession
    /// When true every request fails, to exercise offline behaviour (launch argument `-offline`).
    let forceOffline: Bool

    public init(session: URLSession = .shared, forceOffline: Bool = false) {
        self.session = session
        self.forceOffline = forceOffline
    }

    public func get(_ url: URL, timeout: TimeInterval) async throws -> (Int, String) {
        if forceOffline { throw URLError(.notConnectedToInternet) }
        var req = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: timeout)
        req.setValue("Striv-iOS/4.0", forHTTPHeaderField: "User-Agent")
        let (data, resp) = try await session.data(for: req)
        let code = (resp as? HTTPURLResponse)?.statusCode ?? 0
        return (code, String(decoding: data, as: UTF8.self))
    }
}

/// Runs `body` over `items` with at most `limit` in flight, keeping input order.
func concurrentMap<T: Sendable, R: Sendable>(_ items: [T], limit: Int, _ body: @escaping @Sendable (T) async -> R) async -> [R] {
    await withTaskGroup(of: (Int, R).self) { group in
        var results = [R?](repeating: nil, count: items.count)
        var next = 0
        func add() { let i = next; next += 1; let item = items[i]; group.addTask { (i, await body(item)) } }
        while next < min(limit, items.count) { add() }
        for await (i, r) in group {
            results[i] = r
            if next < items.count { add() }
        }
        return results.map { $0! }
    }
}
