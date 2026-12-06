import SwiftUI

struct PillChip: View {
    let label: String
    var selected = false
    var onDark = false
    var systemImage: String? = nil
    var action: (() -> Void)? = nil

    var body: some View {
        let content = HStack(spacing: 6) {
            if let systemImage { Image(systemName: systemImage).font(.system(size: 11, weight: .bold)) }
            Text(label).font(.inter(13, .semibold)).lineLimit(1)
        }
        .padding(.horizontal, 12).padding(.vertical, 7)
        .foregroundStyle(selected ? .white : onDark ? .white.opacity(0.9) : Palette.text)
        .background(Capsule().fill(selected ? Palette.orange : onDark ? .white.opacity(0.12) : Palette.chip))
        .overlay(Capsule().strokeBorder(onDark && !selected ? .white.opacity(0.18) : .clear, lineWidth: 1))

        if let action {
            Button(action: action) { content }.buttonStyle(.plain)
                .accessibilityAddTraits(selected ? .isSelected : [])
        } else {
            content
        }
    }
}

struct LiveBadge: View {
    var body: some View {
        HStack(spacing: 5) {
            Circle().fill(.white).frame(width: 6, height: 6)
            Text("LIVE").font(.inter(12, .bold)).kerning(0.5)
        }
        .padding(.horizontal, 10).padding(.vertical, 4)
        .foregroundStyle(.white)
        .background(Capsule().fill(Palette.live))
    }
}

/// Section title like the site's ("● Live now", "Coming up   Full schedule →", "Schools on Striv   27 schools").
struct SectionHeader: View {
    let title: String
    var trailing: String? = nil
    /// nil = no dot; false = gray dot (nothing live); true = red pulsing dot.
    var dot: Bool? = nil
    var action: (() -> Void)? = nil

    var body: some View {
        HStack(alignment: .center, spacing: 10) {
            if let dot { LiveDot(on: dot) }
            Text(title).font(.heading(23)).tracking(-0.6).foregroundStyle(Palette.text)
            Spacer()
            if let trailing {
                if let action {
                    Button(action: action) {
                        HStack(spacing: 4) { Text(trailing); Image(systemName: "arrow.right").font(.system(size: 12, weight: .bold)) }
                    }
                    .font(.inter(14, .bold)).foregroundStyle(Palette.orangeText)
                } else {
                    Text(trailing).font(.inter(14, .semibold)).foregroundStyle(Palette.muted)
                }
            }
        }
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isHeader)
    }
}

/// The site's live dot: gray when nothing is live, red with a pulse when something is.
struct LiveDot: View {
    let on: Bool
    @State private var pulse = false
    var body: some View {
        Circle().fill(on ? Palette.live : Palette.dotIdle).frame(width: 12, height: 12)
            .background {
                if on {
                    Circle().stroke(Palette.live.opacity(pulse ? 0 : 0.5), lineWidth: pulse ? 10 : 0)
                        .frame(width: 12, height: 12)
                        .animation(.easeOut(duration: 1.6).repeatForever(autoreverses: false), value: pulse)
                        .onAppear { pulse = true }
                }
            }
            .accessibilityHidden(true)
    }
}

/// Chip on the dark hero: "**27** schools".
struct HeroChip: View {
    var bold: String? = nil
    let text: String
    var body: some View {
        HStack(spacing: 4) {
            if let bold { Text(bold).font(.inter(13, .bold)).foregroundStyle(.white) }
            Text(text).font(.inter(13)).foregroundStyle(.white.opacity(0.85))
        }
        .padding(.horizontal, 12).padding(.vertical, 6)
        .background(Capsule().fill(.white.opacity(0.08)))
        .overlay(Capsule().strokeBorder(.white.opacity(0.14), lineWidth: 1))
    }
}

/// Small uppercase gray date header ("FRIDAY, DECEMBER 4").
struct DayHeader: View {
    let text: String
    var body: some View {
        Text(text).font(.inter(12, .bold)).kerning(0.8).foregroundStyle(Palette.muted)
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityAddTraits(.isHeader)
    }
}

#Preview {
    VStack(spacing: 16) {
        HStack { PillChip(label: "27 schools"); PillChip(label: "Basketball", selected: true) }
        LiveBadge()
        SectionHeader(title: "Live now", dot: false)
        DayHeader(text: "FRIDAY, DECEMBER 4")
    }.padding().background(Palette.bg)
}
