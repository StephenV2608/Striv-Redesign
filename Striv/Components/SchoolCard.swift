import SwiftUI
import StrivKit

/// A school, styled like the site's school grid (.hm-school): logo in a ring of the school's color,
/// name centered underneath. The app adds a star for My schools and a LIVE tag when it's on air.
struct SchoolCard: View {
    let school: School
    var isLive = false
    var favorite = false
    var onToggleFavorite: (() -> Void)? = nil

    var body: some View {
        let color = SchoolColors.shared.color(slug: school.slug, name: school.name)
        VStack(spacing: 10) {
            LogoRing(url: school.logo, color: color, size: 66, name: school.name)
            Text(school.name).font(.inter(15, .bold)).foregroundStyle(Palette.text)
                .multilineTextAlignment(.center).lineLimit(2)
                .frame(minHeight: 38, alignment: .top)
            if isLive { LiveBadge() }
        }
        .padding(.horizontal, 10).padding(.top, 20).padding(.bottom, 14)
        .frame(maxWidth: .infinity)
        .overlay(alignment: .topTrailing) {
            if let onToggleFavorite {
                Button(action: onToggleFavorite) {
                    Image(systemName: favorite ? "star.fill" : "star")
                        .font(.system(size: 15, weight: .semibold))
                        .foregroundStyle(favorite ? Palette.orange : Palette.muted.opacity(0.7))
                        .frame(width: 40, height: 40)
                }
                .buttonStyle(.plain)
                .accessibilityLabel(favorite ? "Remove \(school.name) from My schools" : "Add \(school.name) to My schools")
            }
        }
        .strivCard()
        .overlay {
            if isLive { RoundedRectangle(cornerRadius: 18, style: .continuous).strokeBorder(Palette.live.opacity(0.5), lineWidth: 1.5) }
        }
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
