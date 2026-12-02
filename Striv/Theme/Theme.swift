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

/// Every color in the app. Light values from the striv.tv redesign; dark values from the design doc.
enum Palette {
    static let orange = Color(hex: "#F98315")
    static let orangeText = Color.dynamic(light: "#C45F00", dark: "#FF9A3D")
    static let live = Color.dynamic(light: "#E5322D", dark: "#FF453A")
    static let bg = Color.dynamic(light: "#EEF0F4", dark: "#0B0B10")
    static let card = Color.dynamic(light: "#FFFFFF", dark: "#17171F")
    static let cardBorder = Color.dynamic(light: "#E3E5EB", dark: "#26262F")
    static let text = Color.dynamic(light: "#16161F", dark: "#F2F2F5")
    static let muted = Color.dynamic(light: "#6B6B7D", dark: "#9A9AAB")
    static let heroDark = Color(hex: "#111117")
    static let chip = Color.dynamic(light: "#F3F4F7", dark: "#22222C")
}

extension Font {
    static func outfit(_ size: CGFloat, _ weight: Font.Weight = .bold) -> Font {
        let name: String
        switch weight {
        case .heavy, .black: name = "Outfit-ExtraBold"
        case .semibold: name = "Outfit-SemiBold"
        default: name = "Outfit-Bold"
        }
        return .custom(name, size: size, relativeTo: .title)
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
