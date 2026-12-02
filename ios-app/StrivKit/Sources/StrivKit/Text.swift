import Foundation

/// All striv.tv times are Central.
public let central = TimeZone(identifier: "America/Chicago")!

private let entityMap: [(String, String)] = [
    ("&amp;", "&"), ("&#039;", "'"), ("&#39;", "'"), ("&quot;", "\""), ("&lt;", "<"), ("&gt;", ">"),
    ("&#8217;", "'"), ("&#8216;", "'"), ("&#8211;", "-"), ("&#8212;", "-"), ("&#8220;", "\""), ("&#8221;", "\""),
    ("&nbsp;", " "),
]

public func htmlDecode(_ s: String) -> String {
    var out = s
    if out.contains("&") {
        for (from, to) in entityMap { out = out.replacingOccurrences(of: from, with: to) }
    }
    return out.trimmingCharacters(in: .whitespacesAndNewlines)
}

public func cleanText(_ s: String) -> String {
    let collapsed = s.replacingOccurrences(of: "\\s+", with: " ", options: .regularExpression)
    return htmlDecode(collapsed).replacingOccurrences(of: "\\s+", with: " ", options: .regularExpression)
        .trimmingCharacters(in: .whitespaces)
}

/// Same ordered rules as the Roku app's SportRules(): first match wins, case-insensitive.
private let sportRules: [(String, NSRegularExpression)] = [
    ("Football", "football"), ("Volleyball", "volleyball|\\bvb\\b"),
    ("Basketball", "basketball|\\bbb\\b|\\bbbb\\b|\\bgbb\\b"), ("Wrestling", "wrestl"), ("Soccer", "soccer"),
    ("Baseball", "baseball|legion"), ("Softball", "softball"), ("Track & Field", "track|\\bfield\\b"),
    ("Cross Country", "cross ?country|\\bxc\\b"), ("Golf", "golf"), ("Tennis", "tennis"),
    ("Swimming", "swim|dive"), ("Bowling", "bowling"),
    ("Music & Arts", "concert|band|choir|music|musical|play\\b|theat|show choir|art"),
    ("Graduation", "graduat|commencement"),
].map { ($0.0, try! NSRegularExpression(pattern: $0.1, options: .caseInsensitive)) }

public func sportOf(_ title: String) -> String {
    let range = NSRange(title.startIndex..., in: title)
    for (name, re) in sportRules where re.firstMatch(in: title, range: range) != nil { return name }
    return "Other"
}
