import Foundation

// Schools add their own games on the redesigned site (StrivKit.redesignURL). Those games are not on striv.tv's
// schedule pages; every redesign page carries them in `window.STRIV_DEMO_SCHOOLS = [ {slug, events: [...]}, ... ]`.

private struct RedesignSchool: Decodable {
    let slug: String
    let events: [RedesignEvent]?
}

private struct RedesignEvent: Decodable {
    struct Team: Decodable { let name: String?; let logo: String? }
    let sort: String?        // "2026-12-04 18:00" (Central wall clock)
    let activity: String?    // "Basketball", "Concert"
    let gender: String?
    let home: Team?
    let away: Team?
}

/// The JSON array that follows `marker` in `html`, cut at its matching bracket.
func embeddedJSONArray(after marker: String, in html: String) -> Data? {
    guard let m = html.range(of: marker), let open = html[m.upperBound...].firstIndex(of: "[") else { return nil }
    var depth = 0, inString = false, escaped = false
    var i = open
    while i < html.endIndex {
        let ch = html[i]
        if inString {
            if escaped { escaped = false } else if ch == "\\" { escaped = true } else if ch == "\"" { inString = false }
        } else if ch == "\"" {
            inString = true
        } else if ch == "[" || ch == "{" {
            depth += 1
        } else if ch == "]" || ch == "}" {
            depth -= 1
            if depth == 0 { return Data(html[open...i].utf8) }
        }
        i = html.index(after: i)
    }
    return nil
}

/// Every game on the redesigned site. Empty if the page has no (or broken) data.
public func parseRedesignEvents(_ html: String) -> [Event] {
    guard let data = embeddedJSONArray(after: "window.STRIV_DEMO_SCHOOLS", in: html),
          let schools = try? JSONDecoder().decode([RedesignSchool].self, from: data) else { return [] }
    return schools.flatMap { school in
        (school.events ?? []).compactMap { e -> Event? in
            guard let start = redesignStart(e.sort) else { return nil }
            let home = cleanText(e.home?.name ?? ""), away = cleanText(e.away?.name ?? "")
            let sport = cleanText(e.activity ?? "")
            let title = !home.isEmpty && !away.isEmpty ? "\(away) at \(home)" : !home.isEmpty ? home : sport
            return Event(school: school.slug, title: title, sport: sport.isEmpty ? "Event" : sport,
                         gender: cleanText(e.gender ?? ""), homeName: home, homeLogo: absURL(e.home?.logo ?? ""),
                         awayName: away, awayLogo: absURL(e.away?.logo ?? ""), start: start)
        }
    }
}

/// "2026-12-04 18:00" in Central time.
private func redesignStart(_ sort: String?) -> Date? {
    guard let parts = sort?.split(separator: " "), parts.count == 2 else { return nil }
    let hm = parts[1].split(separator: ":").compactMap { Int($0) }
    guard hm.count == 2 else { return nil }
    return centralWallClock(dateKey: String(parts[0]), hour: hm[0], minute: hm[1])
}

/// striv.tv's games plus the redesigned site's, without listing a game twice
/// (same school, same start, same opponent).
public func mergeEvents(_ striv: [Event], redesign: [Event]) -> [Event] {
    func key(_ e: Event) -> String {
        "\(e.school)|\(e.start?.timeIntervalSince1970 ?? 0)|\(e.awayName.lowercased().trimmingCharacters(in: .whitespaces))"
    }
    var seen = Set(striv.map(key))
    var out = striv
    for e in redesign where seen.insert(key(e)).inserted { out.append(e) }
    return out
}
