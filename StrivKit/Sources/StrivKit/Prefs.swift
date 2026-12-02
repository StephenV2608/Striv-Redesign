import Foundation
import Observation

public enum Appearance: String, CaseIterable, Sendable {
    case system, light, dark
}

/// Things saved on the phone: favorite schools, replay positions, appearance.
@Observable
public final class Prefs {
    @ObservationIgnored let defaults: UserDefaults

    public var favorites: Set<String> {
        didSet { defaults.set(Array(favorites).sorted(), forKey: "favorites") }
    }
    public var appearance: Appearance {
        didSet { defaults.set(appearance.rawValue, forKey: "appearance") }
    }
    /// Remind 15 minutes before starred schools' games. On by default.
    public var remindersEnabled: Bool {
        didSet { defaults.set(remindersEnabled, forKey: "remindersEnabled") }
    }

    public init(defaults: UserDefaults = .standard) {
        self.defaults = defaults
        favorites = Set(defaults.stringArray(forKey: "favorites") ?? [])
        appearance = Appearance(rawValue: defaults.string(forKey: "appearance") ?? "") ?? .system
        remindersEnabled = defaults.object(forKey: "remindersEnabled") as? Bool ?? true
    }

    public func toggleFavorite(_ slug: String) {
        if favorites.contains(slug) { favorites.remove(slug) } else { favorites.insert(slug) }
    }

    public func resumePosition(_ videoID: String) -> Double? {
        (defaults.dictionary(forKey: "resume") as? [String: Double])?[videoID]
    }

    /// Pass nil to forget the position (e.g. the video finished).
    public func saveResumePosition(_ videoID: String, _ seconds: Double?) {
        var all = (defaults.dictionary(forKey: "resume") as? [String: Double]) ?? [:]
        all[videoID] = seconds
        defaults.set(all, forKey: "resume")
    }
}
