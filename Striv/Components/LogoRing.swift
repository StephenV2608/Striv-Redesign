import SwiftUI

/// School logo on a white disc inside a ring of the school's color.
/// The white disc keeps dark-on-transparent logos visible in dark mode.
struct LogoRing: View {
    let url: String
    let color: Color
    var size: CGFloat = 56
    var name: String = ""

    var body: some View {
        ZStack {
            Circle().fill(.white)
            AsyncImage(url: URL(string: url)) { phase in
                if let image = phase.image {
                    image.resizable().scaledToFit().padding(size * 0.14)
                } else {
                    Text(initials(name))
                        .font(.heading(size * 0.34, .heavy))
                        .foregroundStyle(color)
                }
            }
        }
        .frame(width: size, height: size)
        .overlay(Circle().strokeBorder(color, lineWidth: max(2, size * 0.06)))
        .accessibilityHidden(true)
    }
}

#Preview {
    HStack { LogoRing(url: "", color: .red, name: "Milford Eagles"); LogoRing(url: "", color: .blue, size: 36, name: "Crete") }
        .padding().background(Palette.bg)
}
