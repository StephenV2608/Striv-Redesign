import SwiftUI
import StrivKit

struct VideoTile: View {
    let video: Video

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Color.black.opacity(0.08)
                .aspectRatio(16 / 9, contentMode: .fit)
                .overlay {
                    AsyncImage(url: URL(string: video.thumb)) { $0.resizable().scaledToFill() } placeholder: {
                        Image(systemName: "play.rectangle").font(.title2).foregroundStyle(Palette.muted)
                    }
                }
                .overlay(alignment: .bottomLeading) {
                    Image(systemName: "play.fill").font(.system(size: 11, weight: .bold)).foregroundStyle(.white)
                        .frame(width: 26, height: 26).background(Circle().fill(.black.opacity(0.55))).padding(8)
                }
                .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
            Text(video.title).font(.inter(13, .semibold)).foregroundStyle(Palette.text).lineLimit(2)
                .frame(maxWidth: .infinity, alignment: .leading)
            Text(video.sport).font(.inter(11, .semibold)).foregroundStyle(Palette.muted)
        }
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isButton)
    }
}
