import SwiftUI

/// Dark rounded hero with the Striv background photo and a gradient; optional school tint.
struct HeroCard<Content: View>: View {
    var tint: Color? = nil
    @ViewBuilder var content: Content

    var body: some View {
        content
            .padding(22)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background {
                ZStack {
                    Palette.heroDark
                    Image("Hero").resizable().scaledToFill().opacity(0.9)
                    LinearGradient(colors: [Palette.heroDark.opacity(0.2), Palette.heroDark.opacity(0.85)],
                                   startPoint: .topTrailing, endPoint: .bottomLeading)
                    if let tint {
                        LinearGradient(colors: [tint.opacity(0.55), .clear], startPoint: .topLeading, endPoint: .bottomTrailing)
                    }
                }
            }
            .clipShape(RoundedRectangle(cornerRadius: 24, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 24, style: .continuous).strokeBorder(.white.opacity(0.08), lineWidth: 1))
            .environment(\.colorScheme, .dark)
    }
}

#Preview {
    HeroCard { Text("Watch your school live").font(.outfit(30, .heavy)).foregroundStyle(.white) }.padding()
}
