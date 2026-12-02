import SwiftUI

enum Tab: Hashable { case home, schools, schedule }

enum Route: Hashable { case school(String), allVideos(String) }

struct PlayRequest: Identifiable, Hashable {
    let account: String
    let kind: String   // "live" | "vod"
    let id: String
    let title: String
}

/// Cross-screen navigation state: selected tab, the Schools search text, and the video being played.
@Observable
final class AppNav {
    var tab: Tab = .home
    var schoolsQuery = ""
    var playing: PlayRequest?
    var showMore = false
    /// A school page to open on the current tab (from a tapped reminder, or the -school debug argument).
    var pendingSchool: String?
}
