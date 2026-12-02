import SwiftUI

/// White rounded card with a soft shadow (light) or a thin border (dark).
struct StrivCard: ViewModifier {
    var radius: CGFloat = 20
    @Environment(\.colorScheme) private var scheme

    func body(content: Content) -> some View {
        content
            .background(Palette.card, in: RoundedRectangle(cornerRadius: radius, style: .continuous))
            .overlay {
                if scheme == .dark {
                    RoundedRectangle(cornerRadius: radius, style: .continuous).strokeBorder(Palette.cardBorder, lineWidth: 1)
                }
            }
            .shadow(color: scheme == .dark ? .clear : Color.black.opacity(0.06), radius: 12, x: 0, y: 4)
    }
}

extension View {
    func strivCard(radius: CGFloat = 20) -> some View { modifier(StrivCard(radius: radius)) }
}
