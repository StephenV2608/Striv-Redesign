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
            Text("LIVE").font(.inter(11, .bold)).kerning(0.6)
        }
        .padding(.horizontal, 8).padding(.vertical, 4)
        .foregroundStyle(.white)
        .background(Capsule().fill(Palette.live))
    }
}

struct SectionHeader: View {
    let title: String
    var trailing: String? = nil
    var dot = false
    var action: (() -> Void)? = nil

    var body: some View {
        HStack(alignment: .firstTextBaseline) {
            if dot { Circle().fill(Palette.live).frame(width: 9, height: 9).alignmentGuide(.firstTextBaseline) { $0[.bottom] - 1 } }
            Text(title).font(.outfit(22, .bold)).foregroundStyle(Palette.text)
            Spacer()
            if let trailing {
                Button(trailing) { action?() }
                    .font(.inter(14, .semibold)).foregroundStyle(Palette.orangeText)
                    .disabled(action == nil)
            }
        }
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isHeader)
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
        SectionHeader(title: "Live now", trailing: "See all", dot: true)
        DayHeader(text: "FRIDAY, DECEMBER 4")
    }.padding().background(Palette.bg)
}
