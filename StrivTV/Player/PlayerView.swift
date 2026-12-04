import SwiftUI
import AVKit
import StrivKit

/// Full-screen player using Apple's tvOS player (Siri Remote scrubbing, info panel, audio routes).
struct PlayerView: View {
    let request: PlayRequest
    @Environment(FeedStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    @State private var controller = PlayerController()

    var body: some View {
        ZStack {
            Color.black.ignoresSafeArea()
            switch controller.state {
            case .resolving:
                ProgressView()
            case .failed(let message):
                VStack(spacing: 36) {
                    Image(systemName: request.kind == "live" ? "video.slash" : "exclamationmark.triangle")
                        .font(.system(size: 90)).foregroundStyle(.white.opacity(0.7))
                    Text(message).font(.inter(34, .semibold)).foregroundStyle(.white)
                        .multilineTextAlignment(.center).frame(maxWidth: 1100)
                    Button("Back") { dismiss() }.font(.inter(30, .bold))
                }
            case .playing:
                if let player = controller.player {
                    SystemPlayer(player: player).ignoresSafeArea()
                }
            }
        }
        .task { await controller.load(request, dacast: store.dacast, prefs: store.prefs) }
        .onDisappear { controller.stop(prefs: store.prefs) }
    }
}

private struct SystemPlayer: UIViewControllerRepresentable {
    let player: AVPlayer

    func makeUIViewController(context: Context) -> AVPlayerViewController {
        let vc = AVPlayerViewController()
        vc.player = player
        vc.videoGravity = .resizeAspect
        return vc
    }

    func updateUIViewController(_ vc: AVPlayerViewController, context: Context) {
        if vc.player !== player { vc.player = player }
    }
}
