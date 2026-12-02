import Foundation

// Ports of the Roku app's StrivParse.brs. If striv.tv's HTML changes, change these regexes.

private func re(_ pattern: String) -> NSRegularExpression { try! NSRegularExpression(pattern: pattern) }

private extension NSRegularExpression {
    func allMatches(_ s: String) -> [[String]] {
        matches(in: s, range: NSRange(s.startIndex..., in: s)).map { m in
            (0..<m.numberOfRanges).map { i in Range(m.range(at: i), in: s).map { String(s[$0]) } ?? "" }
        }
    }
    func firstGroups(_ s: String) -> [String]? { allMatches(s).first }
}

private let reSchool = re(#"<a class="searchable" href="(https://striv\.tv/channel/([^/"]+)/)"[^>]*>([^<]+)</a>"#)
private let reBanner = re(#"<div id="title-area"[^>]*background-image:\s*url\(['"]?([^'")]+)['"]?\)"#)
private let reOGImage = re(#"<meta property="og:image" content="([^"]+)""#)
private let reIframe = re(#"iframe\.dacast\.com/live/([0-9a-f]{32})/([0-9a-f-]{36})"#)
private let reBigPlayer = re(#"<div id="big-player">\s*<h2>([^<]*)</h2>([\s\S]*?)<!-- /#big-player -->"#)
private let reExtra = re(#"<div class=["']stream-container["']>\s*<h2>([^<]*)</h2>([\s\S]*?)</div>"#)
private let reVod = re(#"<a class="ondemand-thumb dacast[^"]*"[^>]*media_id="([0-9a-f-]{36})"[^>]*title="([^"]*)"[^>]*description="([^"]*)"[^>]*>\s*<img class="thumb[^"]*" src="([^"]+)""#)
private let reBlock = re(#"<div class="upcoming-event ([^"]*)">([\s\S]*?)</div>"#)
private let reSlug = re(#"href="https://striv\.tv/channel/([^/"]+)/""#)
private let reAway = re(#"<span class="school1"><img src="([^"]*)"\s*/?>([^<]*)</span>"#)
private let reHome = re(#"<span class="school2[^"]*"><img src="([^"]*)"\s*/?>([^<]*)</span>"#)
private let reLevel = re(#"<span class="level">([^<]*)</span>"#)
private let reTime = re(#"<span class="time">\s*(\d{1,2}):(\d{2})\s*([AaPp][Mm])?"#)

/// /schools/ -> schools in page order, de-duplicated by slug.
public func parseSchoolList(_ html: String) -> [(slug: String, name: String, url: String)] {
    var seen = Set<String>()
    var out: [(slug: String, name: String, url: String)] = []
    for g in reSchool.allMatches(html) where seen.insert(g[2]).inserted {
        out.append((slug: g[2], name: cleanText(g[3]), url: g[1]))
    }
    return out
}

/// /channel/<slug>/ -> logo, cover banner, Dacast account, live cameras and up to 40 replays.
public func parseChannelPage(_ html: String) -> (logo: String, banner: String?, account: String, live: [LiveStream], videos: [Video]) {
    let logo = reOGImage.firstGroups(html)?[1] ?? ""
    let banner = reBanner.firstGroups(html).map { absURL($0[1].trimmingCharacters(in: .whitespaces)) }
    var account = ""
    var live: [LiveStream] = []
    var seen = Set<String>()

    if let big = reBigPlayer.firstGroups(html), let f = reIframe.firstGroups(big[2]) {
        account = f[1]
        let label = cleanText(big[1])
        live.append(LiveStream(id: f[2], label: label.isEmpty ? "Main Stream" : label))
        seen.insert(f[2])
    }
    for g in reExtra.allMatches(html) {
        guard let f = reIframe.firstGroups(g[2]), !seen.contains(f[2]) else { continue }
        if account.isEmpty { account = f[1] }
        let label = cleanText(g[1])
        live.append(LiveStream(id: f[2], label: label.isEmpty ? "Stream \(live.count + 1)" : label))
        seen.insert(f[2])
    }

    var videos: [Video] = []
    for g in reVod.allMatches(html) {
        if videos.count >= StrivKit.maxVideosPerSchool { break }
        let title = cleanText(g[2])
        videos.append(Video(id: g[1], title: title, description: cleanText(g[3]), thumb: g[4], sport: sportOf(title)))
    }
    return (logo, banner, account, live, videos)
}

/// /upcoming-events/?date=YYYY-MM-DD -> events on that day.
public func parseSchedulePage(_ html: String, dateKey: String) -> [Event] {
    reBlock.allMatches(html).compactMap { g in
        guard let slug = reSlug.firstGroups(g[2])?[1] else { return nil }
        return parseEventBlock(classes: g[1], inner: g[2], slug: slug, dateKey: dateKey)
    }
}

private func parseEventBlock(classes: String, inner: String, slug: String, dateKey: String) -> Event {
    let sportClass = classes.split(separator: " ").first { !$0.isEmpty && $0 != "not-varsity" }
    let sport = sportClass.map { $0.prefix(1).uppercased() + $0.dropFirst() } ?? "Event"
    var ev = Event(school: slug, title: "", sport: sport, gender: "", homeName: "", homeLogo: "",
                   awayName: "", awayLogo: "", start: nil)
    if let h = reHome.firstGroups(inner) { ev.homeName = cleanText(h[2]); ev.homeLogo = absURL(h[1]) }
    if let a = reAway.firstGroups(inner) { ev.awayName = cleanText(a[2]); ev.awayLogo = absURL(a[1]) }
    if let l = reLevel.firstGroups(inner) { ev.gender = cleanText(l[1]) }
    if let t = reTime.firstGroups(inner), var h = Int(t[1]), let m = Int(t[2]) {
        let ampm = t[3].uppercased()
        if ampm == "PM" && h < 12 { h += 12 }
        if ampm == "AM" && h == 12 { h = 0 }
        if ampm.isEmpty && h < 11 { h += 12 }  // same rule as the Roku app
        ev.start = centralWallClock(dateKey: dateKey, hour: h, minute: m)
    }
    if !ev.awayName.isEmpty && !ev.homeName.isEmpty {
        ev.title = "\(ev.awayName) at \(ev.homeName)"
    } else if !ev.homeName.isEmpty {
        ev.title = ev.homeName
    } else {
        ev.title = sport
    }
    return ev
}

/// "YYYY-MM-DD" + hour/minute in Central time -> Date.
public func centralWallClock(dateKey: String, hour: Int, minute: Int) -> Date? {
    let parts = dateKey.split(separator: "-").compactMap { Int($0) }
    guard parts.count == 3 else { return nil }
    var cal = Calendar(identifier: .gregorian); cal.timeZone = central
    return cal.date(from: DateComponents(year: parts[0], month: parts[1], day: parts[2], hour: hour, minute: minute))
}

public func absURL(_ u: String) -> String {
    u.hasPrefix("/") ? StrivKit.baseURL.absoluteString + u : u
}
