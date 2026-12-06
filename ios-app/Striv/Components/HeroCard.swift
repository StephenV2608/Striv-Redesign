import SwiftUI

/// Dark rounded hero with the striv.tv website's hero photo, darkened with the same gradient the site uses
/// (rgba(10,10,18) at .92 bottom → .75 → .55 top, photo focused at 70% / 35%). Optional school tint.
struct HeroCard<Content: View>: View {
    var tint: Color? = nil
    @ViewBuilder var content: Content

    var body: some View {
        content
            .padding(22)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background {
                ZStack {
                    Color(hex: "#101018")
                    FocusedPhoto(name: "Hero", focus: UnitPoint(x: 0.7, y: 0.35))
                    let shade = Color(red: 10 / 255, green: 10 / 255, blue: 18 / 255)
                    LinearGradient(stops: [.init(color: shade.opacity(0.92), location: 0),
                                           .init(color: shade.opacity(0.75), location: 0.6),
                                           .init(color: shade.opacity(0.55), location: 1)],
                                   startPoint: .bottom, endPoint: .top)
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

/// A photo that fills its frame, keeping `focus` (like CSS background-position) in view.
private struct FocusedPhoto: View {
    let name: String
    let focus: UnitPoint

    var body: some View {
        GeometryReader { geo in
            if let ui = UIImage(named: name) {
                let scale = max(geo.size.width / ui.size.width, geo.size.height / ui.size.height)
                let w = ui.size.width * scale, h = ui.size.height * scale
                Image(uiImage: ui).resizable().frame(width: w, height: h)
                    .offset(x: -(w - geo.size.width) * focus.x, y: -(h - geo.size.height) * focus.y)
            }
        }
        .clipped()
    }
}

#Preview {
    HeroCard { Text("Watch your school live").font(.heading(30, .heavy)).foregroundStyle(.white) }.padding()
}
