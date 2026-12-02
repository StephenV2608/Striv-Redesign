import Foundation

public enum StrivKit {
    public static let baseURL = URL(string: "https://striv.tv")!
    public static let scheduleDays = 14
    public static let maxVideosPerSchool = 40
    public static let fullRefreshInterval: TimeInterval = 3600
    public static let channelRefreshInterval: TimeInterval = 300
    public static let liveCheckInterval: TimeInterval = 90
}
