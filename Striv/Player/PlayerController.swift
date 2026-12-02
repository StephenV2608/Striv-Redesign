import AVFoundation
import Observation
@preconcurrency import StrivKit

@MainActor
@Observable
final class PlayerController {
    enum State: Equatable { case resolving, playing, failed(String) }

    var state: State = .resolving
    private(set) var player: AVPlayer?
    @ObservationIgnored private var request: PlayRequest?
    @ObservationIgnored private var timeObserver: Any?
    @ObservationIgnored private var observations: [NSKeyValueObservation] = []
    @ObservationIgnored private var notes: [NSObjectProtocol] = []
    @ObservationIgnored private var lastSaved: Double = 0

    func load(_ req: PlayRequest, dacast: Dacast, prefs: Prefs) async {
        request = req
        switch await dacast.resolve(account: req.account, kind: req.kind, id: req.id) {
        case .error(let message):
            state = .failed(message)
        case .ok(let url):
            start(url, req: req, prefs: prefs)
        }
    }

    private func start(_ url: URL, req: PlayRequest, prefs: Prefs) {
        let item = AVPlayerItem(url: url)
        let player = AVPlayer(playerItem: item)
        player.allowsExternalPlayback = true   // AirPlay
        self.player = player

        // A stream that fails or ends mid-watch shows a message instead of a frozen/black frame.
        let failMessage = req.kind == "live" ? notLiveMessage : unavailableMessage
        observations.append(item.observe(\.status) { [weak self] item, _ in
            if item.status == .failed { Task { @MainActor in self?.fail(failMessage) } }
        })
        notes.append(NotificationCenter.default.addObserver(forName: AVPlayerItem.failedToPlayToEndTimeNotification,
                                                            object: item, queue: .main) { [weak self] _ in
            Task { @MainActor in self?.fail(failMessage) }
        })
        notes.append(NotificationCenter.default.addObserver(forName: AVPlayerItem.didPlayToEndTimeNotification,
                                                            object: item, queue: .main) { [weak self] _ in
            Task { @MainActor in
                if req.kind == "vod" { prefs.saveResumePosition(req.id, nil) } else { self?.fail(notLiveMessage) }
            }
        })

        if req.kind == "vod" {
            if let resume = prefs.resumePosition(req.id), resume > 5 {
                player.seek(to: CMTime(seconds: resume, preferredTimescale: 600))
            }
            timeObserver = player.addPeriodicTimeObserver(forInterval: CMTime(seconds: 10, preferredTimescale: 1),
                                                          queue: .main) { [weak self] time in
                Task { @MainActor in self?.savePosition(time.seconds, prefs: prefs) }
            }
        }
        state = .playing
        player.play()
    }

    private func savePosition(_ seconds: Double, prefs: Prefs) {
        guard let req = request, req.kind == "vod", seconds.isFinite, abs(seconds - lastSaved) >= 5 else { return }
        lastSaved = seconds
        prefs.saveResumePosition(req.id, seconds)
    }

    private func fail(_ message: String) {
        player?.pause()
        state = .failed(message)
    }

    func stop(prefs: Prefs) {
        if let req = request, req.kind == "vod", let p = player {
            let t = p.currentTime().seconds
            let duration = p.currentItem?.duration.seconds ?? .nan
            if t.isFinite && t > 5 {
                // Near the end counts as finished.
                if duration.isFinite && t > duration - 15 { prefs.saveResumePosition(req.id, nil) } else { prefs.saveResumePosition(req.id, t) }
            }
        }
        if let timeObserver { player?.removeTimeObserver(timeObserver) }
        timeObserver = nil
        notes.forEach(NotificationCenter.default.removeObserver)
        notes = []
        observations = []
        player?.pause()
        player = nil
    }
}
