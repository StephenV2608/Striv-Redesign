import SwiftUI

/// The striv.tv redesign's look, sized for a TV: light gray page with soft orange/purple glows,
/// white rounded cards with a hairline border, Inter headings, orange gradient buttons.
enum Site {
    static let page = Color(hex: "#EEF0F4")
    static let ink = Color(hex: "#16161F")
    static let muted = Color(hex: "#6B6B7D")
    static let orangeText = Color(hex: "#C45F00")
    static let live = Color(hex: "#E5252A")
    static let hairline = Color(red: 20 / 255, green: 20 / 255, blue: 40 / 255).opacity(0.09)
    static let heroDark = Color(hex: "#111117")
    static let buttonGradient = LinearGradient(colors: [Color(hex: "#F98315"), Color(hex: "#FF6A3D")],
                                               startPoint: .leading, endPoint: .trailing)
    static let cardRadius: CGFloat = 26
    static let heroRadius: CGFloat = 36
}

/// The website's page background.
struct SiteBackground: View {
    var body: some View {
        ZStack {
            Site.page
            RadialGradient(colors: [Color(hex: "#F98315").opacity(0.13), .clear],
                           center: UnitPoint(x: 0.12, y: 0), startRadius: 0, endRadius: 950)
            RadialGradient(colors: [Color(hex: "#7B4DFF").opacity(0.09), .clear],
                           center: .bottomTrailing, startRadius: 0, endRadius: 1050)
        }
        .ignoresSafeArea()
    }
}

extension View {
    func siteBackground() -> some View { background(SiteBackground()) }

    /// White card with the site's hairline border and soft shadow.
    func siteCard(radius: CGFloat = Site.cardRadius) -> some View {
        background(.white, in: RoundedRectangle(cornerRadius: radius, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: radius, style: .continuous).strokeBorder(Site.hairline, lineWidth: 1.5))
    }
}

/// Focus look for cards: lifts, grows a little, gets an orange outline and a deeper shadow.
struct SiteCardButtonStyle: ButtonStyle {
    var radius: CGFloat = Site.cardRadius
    func makeBody(configuration: Configuration) -> some View { FocusBody(configuration: configuration, radius: radius) }

    private struct FocusBody: View {
        let configuration: Configuration
        let radius: CGFloat
        @Environment(\.isFocused) private var focused
        var body: some View {
            configuration.label
                .clipShape(RoundedRectangle(cornerRadius: radius, style: .continuous))
                .overlay(RoundedRectangle(cornerRadius: radius, style: .continuous)
                    .strokeBorder(Color(hex: "#F98315"), lineWidth: focused ? 5 : 0))
                .shadow(color: Color(red: 20 / 255, green: 20 / 255, blue: 40 / 255).opacity(focused ? 0.22 : 0.06),
                        radius: focused ? 34 : 14, x: 0, y: focused ? 22 : 6)
                .scaleEffect(configuration.isPressed ? 1.02 : focused ? 1.07 : 1)
                .animation(.easeOut(duration: 0.18), value: focused)
        }
    }
}

/// The website's buttons: orange gradient (primary), dark glass (on photos), white, or live red.
struct SitePillButtonStyle: ButtonStyle {
    enum Kind { case primary, glass, white, live }
    var kind: Kind = .primary
    func makeBody(configuration: Configuration) -> some View { FocusBody(configuration: configuration, kind: kind) }

    private struct FocusBody: View {
        let configuration: Configuration
        let kind: Kind
        @Environment(\.isFocused) private var focused
        var body: some View {
            configuration.label
                .font(.inter(28, .bold))
                .foregroundStyle(foreground)
                .padding(.horizontal, 34).padding(.vertical, 18)
                .background(background, in: RoundedRectangle(cornerRadius: 20, style: .continuous))
                .overlay(RoundedRectangle(cornerRadius: 20, style: .continuous)
                    .strokeBorder(.white, lineWidth: focused && kind != .white ? 4 : 0))
                .overlay(RoundedRectangle(cornerRadius: 20, style: .continuous)
                    .strokeBorder(Color(hex: "#F98315"), lineWidth: focused && kind == .white ? 4 : 0))
                .shadow(color: shadow.opacity(focused ? 0.55 : 0.3), radius: focused ? 26 : 14, x: 0, y: focused ? 14 : 8)
                .scaleEffect(configuration.isPressed ? 1.03 : focused ? 1.1 : 1)
                .animation(.easeOut(duration: 0.16), value: focused)
        }

        private var foreground: Color { kind == .white ? Site.ink : .white }
        private var shadow: Color {
            switch kind {
            case .primary: Color(hex: "#F98315")
            case .live: Site.live
            default: .black
            }
        }
        private var background: AnyShapeStyle {
            switch kind {
            case .primary: AnyShapeStyle(Site.buttonGradient)
            case .glass: AnyShapeStyle(Color.white.opacity(focused ? 0.28 : 0.14))
            case .white: AnyShapeStyle(Color.white)
            case .live: AnyShapeStyle(Site.live)
            }
        }
    }
}

/// Small translucent chip on the dark hero ("27 schools").
struct HeroChip: View {
    let text: String
    var bold: String? = nil
    var body: some View {
        HStack(spacing: 8) {
            if let bold { Text(bold).font(.inter(22, .bold)) }
            Text(text).font(.inter(22))
        }
        .foregroundStyle(.white.opacity(0.92))
        .padding(.horizontal, 18).padding(.vertical, 9)
        .background(Capsule().fill(.white.opacity(0.12)))
        .overlay(Capsule().strokeBorder(.white.opacity(0.18), lineWidth: 1.5))
    }
}

/// Rounded dark photo card at the top of a page, like the site's page heroes.
struct SiteHero<Content: View>: View {
    var height: CGFloat = 470
    @ViewBuilder let content: () -> Content
    var body: some View {
        ZStack(alignment: .leading) {
            Image("Hero").resizable().scaledToFill()
                .frame(height: height).frame(maxWidth: .infinity).clipped()
                .overlay(LinearGradient(colors: [Site.heroDark.opacity(0.94), Site.heroDark.opacity(0.7), Site.heroDark.opacity(0.25)],
                                        startPoint: .leading, endPoint: .trailing))
            VStack(alignment: .leading, spacing: 18) { content() }
                .padding(.horizontal, 64)
        }
        .frame(height: height)
        .clipShape(RoundedRectangle(cornerRadius: Site.heroRadius, style: .continuous))
        .shadow(color: .black.opacity(0.18), radius: 30, x: 0, y: 16)
    }
}

struct Eyebrow: View {
    let text: String
    var body: some View {
        Text(text.uppercased()).font(.inter(20, .bold)).kerning(2.4).foregroundStyle(Color(hex: "#F98315"))
    }
}
