import SwiftUI
import StrivKit

struct LoadErrorView: View {
    @Environment(FeedStore.self) private var store

    var body: some View {
        VStack(spacing: 18) {
            StrivWordmark(height: 40)
            Image(systemName: "wifi.exclamationmark").font(.system(size: 34)).foregroundStyle(Palette.muted)
            Text("We couldn't load Striv right now. Check your connection and try again.")
                .font(.inter(16)).foregroundStyle(Palette.text).multilineTextAlignment(.center)
            Button {
                Task { await store.refresh(force: true) }
            } label: {
                Text(store.isRefreshing ? "Trying…" : "Retry").font(.inter(16, .bold))
                    .frame(minWidth: 140).padding(.vertical, 12)
                    .background(Capsule().fill(Palette.orange)).foregroundStyle(.white)
            }
            .disabled(store.isRefreshing)
        }
        .padding(32)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Palette.bg.ignoresSafeArea())
    }
}
