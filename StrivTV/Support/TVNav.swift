import SwiftUI

enum TVTab: Hashable { case home, schools, schedule, search }

enum TVRoute: Hashable { case school(String) }

struct PlayRequest: Identifiable, Hashable {
    let account: String
    let kind: String   // "live" | "vod"
    let id: String
    let title: String
}

/// Cross-screen navigation: selected tab, each tab's page stack, and the video being played.
@Observable
final class TVNav {
    var tab: TVTab = .home
    var homePath = NavigationPath()
    var schoolsPath = NavigationPath()
    var schedulePath = NavigationPath()
    var searchPath = NavigationPath()
    var playing: PlayRequest?
}
