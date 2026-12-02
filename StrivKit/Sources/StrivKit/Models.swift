import Foundation

public struct LiveStream: Codable, Hashable, Sendable, Identifiable {
    public var id: String
    public var label: String
    public init(id: String, label: String) { self.id = id; self.label = label }
}

public struct Video: Codable, Hashable, Sendable, Identifiable {
    public var id: String
    public var title: String
    public var description: String
    public var thumb: String
    public var sport: String
    public init(id: String, title: String, description: String, thumb: String, sport: String) {
        self.id = id; self.title = title; self.description = description; self.thumb = thumb; self.sport = sport
    }
}

public struct School: Codable, Hashable, Sendable, Identifiable {
    public var slug: String
    public var name: String
    public var url: String
    public var logo: String
    /// The wide cover banner from the school's striv.tv page (1800×350), if it has one.
    public var banner: String?
    public var account: String
    public var live: [LiveStream]
    public var videos: [Video]
    /// When this school's channel page was last read from striv.tv.
    public var channelFetched: Date?
    public var id: String { slug }

    public init(slug: String, name: String, url: String, logo: String, banner: String? = nil, account: String,
                live: [LiveStream], videos: [Video], channelFetched: Date? = nil) {
        self.slug = slug; self.name = name; self.url = url; self.logo = logo; self.banner = banner; self.account = account
        self.live = live; self.videos = videos; self.channelFetched = channelFetched
    }
}

public struct Event: Codable, Hashable, Sendable, Identifiable {
    /// Slug of the school whose channel shows this game.
    public var school: String
    public var title: String
    public var sport: String
    public var gender: String
    public var homeName: String
    public var homeLogo: String
    public var awayName: String
    public var awayLogo: String
    /// Start time (built from a Central wall-clock time).
    public var start: Date?
    public var id: String { "\(school)|\(start?.timeIntervalSince1970 ?? 0)|\(title)|\(gender)" }

    public init(school: String, title: String, sport: String, gender: String, homeName: String, homeLogo: String,
                awayName: String, awayLogo: String, start: Date?) {
        self.school = school; self.title = title; self.sport = sport; self.gender = gender
        self.homeName = homeName; self.homeLogo = homeLogo; self.awayName = awayName; self.awayLogo = awayLogo
        self.start = start
    }
}

public struct Feed: Codable, Equatable, Sendable {
    public var generated: Date
    public var dacastAccount: String
    public var schools: [School]
    public var events: [Event]
    public init(generated: Date, dacastAccount: String, schools: [School], events: [Event]) {
        self.generated = generated; self.dacastAccount = dacastAccount; self.schools = schools; self.events = events
    }
}

public extension JSONEncoder {
    static var striv: JSONEncoder { let e = JSONEncoder(); e.dateEncodingStrategy = .secondsSince1970; return e }
}

public extension JSONDecoder {
    static var striv: JSONDecoder { let d = JSONDecoder(); d.dateDecodingStrategy = .secondsSince1970; return d }
}
