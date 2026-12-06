import SwiftUI

/// The site's card: white (dark: #1B1C24), 18 px corners, hairline border and a soft shadow
/// (box-shadow: 0 1px 2px rgba(20,20,40,.04), 0 6px 18px rgba(20,20,40,.05)).
struct StrivCard: ViewModifier {
    var radius: CGFloat = 18
    @Environment(\.colorScheme) private var scheme

    func body(content: Content) -> some View {
        content
            .background(Palette.card, in: RoundedRectangle(cornerRadius: radius, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: radius, style: .continuous).strokeBorder(Palette.cardBorder, lineWidth: 1))
            .shadow(color: Color(red: 20 / 255, green: 20 / 255, blue: 40 / 255).opacity(scheme == .dark ? 0 : 0.04), radius: 1, x: 0, y: 1)
            .shadow(color: scheme == .dark ? .black.opacity(0.25) : Color(red: 20 / 255, green: 20 / 255, blue: 40 / 255).opacity(0.05),
                    radius: 9, x: 0, y: 6)
    }
}

extension View {
    func strivCard(radius: CGFloat = 18) -> some View { modifier(StrivCard(radius: radius)) }

    /// The site's page background: light gray with a soft orange glow top-left and purple bottom-right.
    func siteBackground() -> some View { background(SiteBackground()) }
}

struct SiteBackground: View {
    @Environment(\.colorScheme) private var scheme
    var body: some View {
        ZStack {
            Palette.bg
            RadialGradient(colors: [Palette.orange.opacity(scheme == .dark ? 0.10 : 0.13), .clear],
                           center: UnitPoint(x: 0.1, y: 0), startRadius: 0, endRadius: 420)
            RadialGradient(colors: [Palette.purple.opacity(scheme == .dark ? 0.10 : 0.08), .clear],
                           center: .bottomTrailing, startRadius: 0, endRadius: 480)
        }
        .ignoresSafeArea()
    }
}

/// The site's buttons (.hm-btn): orange gradient with an orange glow, or a glassy outline on the dark hero,
/// or solid red "Watch" on live cards. 12 px corners, 15 pt bold.
struct SiteButtonStyle: ButtonStyle {
    enum Kind { case primary, glass, live }
    var kind: Kind = .primary
    var fullWidth = false

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.inter(15, .bold))
            .foregroundStyle(.white)
            .padding(.horizontal, 18).padding(.vertical, 12)
            .frame(maxWidth: fullWidth ? .infinity : nil)
            .background(background, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 12, style: .continuous)
                .strokeBorder(.white.opacity(kind == .glass ? 0.22 : 0), lineWidth: 1))
            .shadow(color: glow, radius: 11, x: 0, y: 8)
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
            .animation(.easeOut(duration: 0.15), value: configuration.isPressed)
    }

    private var background: AnyShapeStyle {
        switch kind {
        case .primary: AnyShapeStyle(Palette.buttonGradient)
        case .glass: AnyShapeStyle(Color.white.opacity(0.10))
        case .live: AnyShapeStyle(Palette.live)
        }
    }
    private var glow: Color {
        switch kind {
        case .primary: Palette.orange.opacity(0.35)
        case .glass: .clear
        case .live: Palette.live.opacity(0.3)
        }
    }
}

// MARK: iPad

/// iPad support. iPhone layouts are unchanged; on a wide (regular-width) screen the content is centered at
/// a comfortable width and grids add columns instead of stretching two huge cards across the screen.
enum Wide {
    static let maxContentWidth: CGFloat = 1100

    /// Two equal columns on iPhone (as before); as many columns of at least `minimum` points as fit on iPad.
    static func grid(_ sizeClass: UserInterfaceSizeClass?, minimum: CGFloat, spacing: CGFloat = 12) -> [GridItem] {
        sizeClass == .regular
            ? [GridItem(.adaptive(minimum: minimum), spacing: spacing, alignment: .top)]
            : [GridItem(.flexible(), spacing: spacing), GridItem(.flexible(), spacing: spacing)]
    }

    /// One full-width column on iPhone (a plain list); a grid of cards on iPad.
    static func list(_ sizeClass: UserInterfaceSizeClass?, minimum: CGFloat, spacing: CGFloat = 12) -> [GridItem] {
        sizeClass == .regular
            ? [GridItem(.adaptive(minimum: minimum), spacing: spacing, alignment: .top)]
            : [GridItem(.flexible(), spacing: spacing)]
    }
}

extension View {
    /// Caps the page's width on iPad and centers it. No effect on iPhone, which is narrower than the cap.
    func readableWidth() -> some View {
        frame(maxWidth: Wide.maxContentWidth, alignment: .leading).frame(maxWidth: .infinity)
    }
}
