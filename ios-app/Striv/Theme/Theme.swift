import SwiftUI
import UIKit

extension UIColor {
    convenience init(hex: String) {
        var s = hex.trimmingCharacters(in: .whitespaces)
        if s.hasPrefix("#") { s.removeFirst() }
        let v = UInt64(s, radix: 16) ?? 0xF98315
        self.init(red: CGFloat((v >> 16) & 0xFF) / 255, green: CGFloat((v >> 8) & 0xFF) / 255,
                  blue: CGFloat(v & 0xFF) / 255, alpha: 1)
    }
}

extension Color {
    init(hex: String) { self.init(uiColor: UIColor(hex: hex)) }

    /// A color that switches with the light/dark appearance.
    static func dynamic(light: String, dark: String) -> Color {
        Color(uiColor: UIColor { $0.userInterfaceStyle == .dark ? UIColor(hex: dark) : UIColor(hex: light) })
    }
}

/// Every color in the app, from the redesigned striv.tv's stylesheets
/// (striv-site.css for light, striv-dark.css for its dark mode).
enum Palette {
    static let orange = Color(hex: "#F98315")
    static let orange2 = Color(hex: "#FF6A3D")
    static let orangeText = Color.dynamic(light: "#C45F00", dark: "#FF9A3D")
    static let eyebrowOnDark = Color(hex: "#FFAD5C")
    static let live = Color(hex: "#E5252A")
    static let bg = Color.dynamic(light: "#EEF0F4", dark: "#0E0F14")
    static let card = Color.dynamic(light: "#FFFFFF", dark: "#1B1C24")
    static let text = Color.dynamic(light: "#16161F", dark: "#ECECF1")
    static let muted = Color.dynamic(light: "#6B6B7D", dark: "#A1A1B3")
    static let heroDark = Color(hex: "#111117")
    static let chip = Color.dynamic(light: "#F3F4F7", dark: "#24252E")
    static let purple = Color(hex: "#7B4DFF")
    static let dotIdle = Color(hex: "#B9BCC6")
    /// rgba(20,20,40,.09) on light, rgba(255,255,255,.09) on dark.
    static let cardBorder = Color(uiColor: UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(white: 1, alpha: 0.09) : UIColor(red: 20 / 255, green: 20 / 255, blue: 40 / 255, alpha: 0.09) })
    /// The site's orange button: #F98315 → #FF6A3D.
    static let buttonGradient = LinearGradient(colors: [orange, orange2], startPoint: .leading, endPoint: .trailing)
}

extension Font {
    /// Headings. The redesigned site uses Inter for everything, headings in its heaviest weight.
    static func heading(_ size: CGFloat, _ weight: Font.Weight = .bold) -> Font {
        .custom("Inter-Bold", size: size, relativeTo: .title)
    }

    static func inter(_ size: CGFloat, _ weight: Font.Weight = .regular) -> Font {
        let name: String
        switch weight {
        case .bold, .heavy, .black: name = "Inter-Bold"
        case .semibold, .medium: name = "Inter-SemiBold"
        default: name = "Inter-Regular"
        }
        return .custom(name, size: size, relativeTo: .body)
    }
}
