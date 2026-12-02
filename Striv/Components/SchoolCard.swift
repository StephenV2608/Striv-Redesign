import SwiftUI
import StrivKit

struct SchoolCard: View {
    let school: School
    var isLive = false
    var favorite = false
    var onToggleFavorite: (() -> Void)? = nil

    var body: some View {
        let color = SchoolColors.shared.color(slug: school.slug, name: school.name)
        VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .top) {
                LogoRing(url: school.logo, color: color, size: 48, name: school.name)
                Spacer()
                if let onToggleFavorite {
                    Button(action: onToggleFavorite) {
                        Image(systemName: favorite ? "star.fill" : "star")
                            .font(.system(size: 17, weight: .semibold))
                            .foregroundStyle(favorite ? Palette.orange : Palette.muted)
                            .frame(width: 32, height: 32)
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(favorite ? "Remove \(school.name) from My schools" : "Add \(school.name) to My schools")
                }
            }
            Text(school.name).font(.outfit(16, .bold)).foregroundStyle(Palette.text)
                .lineLimit(2).multilineTextAlignment(.leading)
                .frame(maxWidth: .infinity, minHeight: 40, alignment: .topLeading)
            HStack(spacing: 6) {
                if isLive { LiveBadge() }
                Text(videoCountLabel(school.videos.count))
                    .font(.inter(12, .semibold)).foregroundStyle(Palette.muted)
            }
        }
        .padding(14)
        .strivCard(radius: 18)
    }
}

/// "40+ videos" when we hit the 40-video cap (striv.tv may have more).
func videoCountLabel(_ n: Int) -> String {
    switch n {
    case 0: "Channel"
    case 1: "1 video"
    case StrivKit.maxVideosPerSchool...: "\(n)+ videos"
    default: "\(n) videos"
    }
}
