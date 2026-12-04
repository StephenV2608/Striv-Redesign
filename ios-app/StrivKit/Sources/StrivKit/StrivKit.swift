import Foundation

public enum StrivKit {
    public static let baseURL = URL(string: "https://striv.tv")!
    public static let scheduleDays = 14
    public static let maxVideosPerSchool = 40
    /// How often the iPhone app re-reads the whole site. (The Apple TV app passes 15 minutes, like the Roku app.)
    public static let fullRefreshInterval: TimeInterval = 3600
    /// A refresh where some pages failed is tried again after this long (or sooner, if the refresh interval is shorter).
    public static let incompleteRetryInterval: TimeInterval = 15 * 60
    public static let channelRefreshInterval: TimeInterval = 300
    public static let liveCheckInterval: TimeInterval = 90
}
