import Foundation
import StrivKit

/// Dates are shown in Central time, like striv.tv.
enum Formatting {
    private static func formatter(_ format: String) -> DateFormatter {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US")
        f.timeZone = central
        f.dateFormat = format
        return f
    }
    private static let timeF = formatter("h:mm a")
    private static let dayF = formatter("EEEE, MMMM d")
    private static let shortDayF = formatter("EEE, MMM d")
    private static let numericF = formatter("M/d")
    private static var cal: Calendar { var c = Calendar(identifier: .gregorian); c.timeZone = central; return c }

    /// "12/8", like the site's game cards.
    static func shortDate(_ d: Date) -> String { numericF.string(from: d) }

    /// "6:00 PM"
    static func time(_ d: Date) -> String { timeF.string(from: d) }

    /// "TODAY · TUESDAY, DECEMBER 1" or "FRIDAY, DECEMBER 4"
    static func dayHeader(_ d: Date, today: Date = Date()) -> String {
        let s = dayF.string(from: d).uppercased()
        return cal.isDate(d, inSameDayAs: today) ? "TODAY · \(s)" : s
    }

    /// "Fri, Dec 4 · 6:00 PM", or "Today · 6:00 PM"
    static func when(_ d: Date, today: Date = Date()) -> String {
        let day = cal.isDate(d, inSameDayAs: today) ? "Today"
            : cal.isDate(d, inSameDayAs: cal.date(byAdding: .day, value: 1, to: today)!) ? "Tomorrow"
            : shortDayF.string(from: d)
        return "\(day) · \(time(d))"
    }

    /// Start of the Central day, for grouping.
    static func dayKey(_ d: Date) -> Date { cal.startOfDay(for: d) }
}
