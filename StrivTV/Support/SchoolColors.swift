import SwiftUI

/// School accent colors — the same list the striv.tv redesign uses (Resources/school-colors.json).
final class SchoolColors {
    static let shared = SchoolColors()
    private var accent: [String: String] = [:]
    private var channels: [String: String] = [:]
    private var names: [String: String] = [:]

    private init() {
        guard let url = Bundle.main.url(forResource: "school-colors", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let obj = try? JSONSerialization.jsonObject(with: data) as? [String: [String: String]] else { return }
        accent = obj["accent"] ?? [:]
        channels = obj["channels"] ?? [:]
        names = obj["names"] ?? [:]
    }

    func abbr(slug: String? = nil, name: String? = nil) -> String? {
        if let slug, let a = channels[slug] { return a }
        if let name, let a = names[name.lowercased()] { return a }
        return nil
    }

    func color(slug: String? = nil, name: String? = nil) -> Color {
        guard let a = abbr(slug: slug, name: name), let hex = accent[a] else { return Palette.orange }
        return Color(hex: hex)
    }

    /// Abbreviation from an event logo URL (".../Logo-JCC.png" → "JCC").
    func abbr(logoURL: String) -> String? {
        guard let r = logoURL.range(of: #"Logo-([^./?]+)\."#, options: .regularExpression) else { return nil }
        return String(logoURL[r].dropFirst(5).dropLast()).uppercased()
    }

    /// Event logos look like ".../Logo-JCC.png" — the part after "Logo-" is the abbreviation.
    func color(logoURL: String, fallbackSlug: String? = nil) -> Color {
        if let r = logoURL.range(of: #"Logo-([^./?]+)\."#, options: .regularExpression) {
            let abbr = logoURL[r].dropFirst(5).dropLast()
            if let hex = accent[abbr.uppercased()] { return Color(hex: hex) }
        }
        return color(slug: fallbackSlug)
    }
}

func initials(_ name: String) -> String {
    let words = name.split(separator: " ").filter { $0.first?.isLetter == true }
    return String(words.prefix(2).compactMap(\.first)).uppercased()
}
