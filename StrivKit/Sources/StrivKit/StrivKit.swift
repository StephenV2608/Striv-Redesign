import Foundation

public enum StrivKit {
    public static let baseURL = URL(string: "https://striv.tv")!
    /// The redesigned site, where schools add their own games. Any of its pages carries every school's games;
    /// the Schools page is the smallest. (When the redesign replaces striv.tv, point this at striv.tv.)
    public static let redesignScheduleURL = URL(string: "https://strivrefreshed.wpcomstaging.com/schools/")!
    public static let scheduleDays = 14
    public static let maxVideosPerSchool = 40
    /// How often the iPhone app re-reads the whole site. (The Apple TV app passes 15 minutes, like the Roku app.)
    public static let fullRefreshInterval: TimeInterval = 3600
    /// A refresh where some pages failed is tried again after this long (or sooner, if the refresh interval is shorter).
    public static let incompleteRetryInterval: TimeInterval = 15 * 60
    public static let channelRefreshInterval: TimeInterval = 300
    public static let liveCheckInterval: TimeInterval = 90
}
