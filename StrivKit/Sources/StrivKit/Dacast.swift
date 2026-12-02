import Foundation

public let notLiveMessage = "This stream isn't live right now. Check the schedule for the next broadcast."
public let unavailableMessage = "This video isn't available right now. Please try again later."

public enum PlaybackResult: Equatable, Sendable {
    case ok(URL)
    case error(String)
}

public func dacastAccessURL(account: String, kind: String, id: String) -> URL {
    var c = URLComponents(string: "https://playback.dacast.com/content/access")!
    c.queryItems = [URLQueryItem(name: "contentId", value: "\(account)-\(kind)-\(id)"),
                    URLQueryItem(name: "provider", value: "universe")]
    return c.url!
}

/// First non-comment line of a master playlist, made absolute against the master URL.
public func firstVariantURL(master: String, body: String) -> String? {
    for raw in body.split(whereSeparator: \.isNewline) {
        let line = raw.trimmingCharacters(in: .whitespaces)
        guard !line.isEmpty, !line.hasPrefix("#") else { continue }
        if line.hasPrefix("http") { return line }
        var base = master
        if let q = base.firstIndex(of: "?") { base = String(base[..<q]) }
        if let slash = base.lastIndex(of: "/") { base = String(base[...slash]) }
        return base + line
    }
    return nil
}

private func hasSegments(_ body: String) -> Bool { body.contains("#EXTINF") }

public struct Dacast: Sendable {
    let client: HTTPClient
    public init(client: HTTPClient) { self.client = client }

    private func hlsURL(account: String, kind: String, id: String) async -> String? {
        guard let (code, body) = try? await client.get(dacastAccessURL(account: account, kind: kind, id: id), timeout: 15),
              code == 200,
              let obj = try? JSONSerialization.jsonObject(with: Data(body.utf8)) as? [String: Any],
              let hls = obj["hls"] as? String, !hls.isEmpty else { return nil }
        return hls
    }

    /// True when the live playlist behind `hls` has real video segments right now.
    private func isOnAir(hls: String) async -> Bool {
        guard let url = URL(string: hls), let (code, body) = try? await client.get(url, timeout: 10),
              code == 200 else { return false }
        if hasSegments(body) { return true }
        guard let v = firstVariantURL(master: hls, body: body), let vurl = URL(string: v),
              let (vcode, vbody) = try? await client.get(vurl, timeout: 10) else { return false }
        return vcode == 200 && hasSegments(vbody)
    }

    public func resolve(account: String, kind: String, id: String) async -> PlaybackResult {
        guard let hls = await hlsURL(account: account, kind: kind, id: id), let url = URL(string: hls) else {
            return .error(unavailableMessage)
        }
        if kind == "live", !(await isOnAir(hls: hls)) { return .error(notLiveMessage) }
        return .ok(url)
    }

    /// Is this one camera broadcasting right now? (Used when playback stalls.)
    public func isLive(account: String, id: String) async -> Bool {
        guard let hls = await hlsURL(account: account, kind: "live", id: id) else { return false }
        return await isOnAir(hls: hls)
    }

    /// Which of these live streams are broadcasting now. Failures count as "not live".
    public func liveStreamIDs(_ streams: [(account: String, id: String)]) async -> Set<String> {
        let pairs = streams.map { [$0.account, $0.id] }
        let results = await concurrentMap(pairs, limit: 8) { p -> String? in
            guard let hls = await hlsURL(account: p[0], kind: "live", id: p[1]) else { return nil }
            return await isOnAir(hls: hls) ? p[1] : nil
        }
        return Set(results.compactMap { $0 })
    }
}
