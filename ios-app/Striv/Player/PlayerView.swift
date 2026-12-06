import SwiftUI
import AVKit
import StrivKit

/// Full-screen player. Apple's AVPlayerViewController gives full screen, rotation, picture-in-picture and AirPlay.
struct PlayerView: View {
    let request: PlayRequest
    @Environment(FeedStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    @State private var controller = PlayerController()
    @Environment(\.verticalSizeClass) private var vSize

    var body: some View {
        ZStack {
            Color.black.ignoresSafeArea()
            switch controller.state {
            case .resolving:
                ProgressView().tint(.white).controlSize(.large)
            case .failed(let message):
                VStack(spacing: 18) {
                    Image(systemName: request.kind == "live" ? "video.slash" : "exclamationmark.triangle")
                        .font(.system(size: 40)).foregroundStyle(.white.opacity(0.7))
                    Text(message).font(.inter(17, .semibold)).foregroundStyle(.white).multilineTextAlignment(.center)
                    Button { dismiss() } label: {
                        Text("Back").font(.inter(16, .bold)).foregroundStyle(.white)
                            .frame(minWidth: 140).padding(.vertical, 12)
                            .background(Capsule().fill(Palette.orange))
                    }
                }
                .padding(32)
            case .playing:
                if let player = controller.player {
                    if vSize == .compact {
                        // Landscape: the video fills the screen.
                        SystemPlayer(player: player).ignoresSafeArea()
                    } else {
                        VStack(alignment: .leading, spacing: 0) {
                            Spacer().frame(height: 64)
                            SystemPlayer(player: player).aspectRatio(16 / 9, contentMode: .fit)
                            VStack(alignment: .leading, spacing: 8) {
                                if request.kind == "live" { LiveBadge() }
                                Text(request.title).font(.heading(20, .bold)).foregroundStyle(.white)
                                Label("Turn your phone sideways for full screen", systemImage: "rotate.right")
                                    .font(.inter(13)).foregroundStyle(.white.opacity(0.6))
                            }
                            .padding(20)
                            Spacer()
                        }
                    }
                }
            }
        }
        .overlay(alignment: .topLeading) {
            if controller.state != .playing || vSize != .compact {
                Button { dismiss() } label: {
                    Image(systemName: "xmark").font(.system(size: 16, weight: .bold)).foregroundStyle(.white)
                        .frame(width: 40, height: 40).background(Circle().fill(.white.opacity(0.15)))
                }
                .padding(16)
                .accessibilityLabel("Close")
            }
        }
        .statusBarHidden()
        .task {
            UIApplication.shared.isIdleTimerDisabled = true
            await controller.load(request, dacast: store.dacast, prefs: store.prefs)
        }
        .onDisappear {
            controller.stop(prefs: store.prefs)
            UIApplication.shared.isIdleTimerDisabled = false
        }
    }
}

/// Wraps AVPlayerViewController (native full screen, PiP, AirPlay, scrubbing).
private struct SystemPlayer: UIViewControllerRepresentable {
    let player: AVPlayer

    func makeUIViewController(context: Context) -> AVPlayerViewController {
        let vc = AVPlayerViewController()
        vc.player = player
        vc.allowsPictureInPicturePlayback = true
        vc.canStartPictureInPictureAutomaticallyFromInline = true
        vc.entersFullScreenWhenPlaybackBegins = false
        vc.exitsFullScreenWhenPlaybackEnds = false
        vc.videoGravity = .resizeAspect
        return vc
    }

    func updateUIViewController(_ vc: AVPlayerViewController, context: Context) {
        if vc.player !== player { vc.player = player }
    }
}
