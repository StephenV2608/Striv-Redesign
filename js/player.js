// The big screen: plays a Striv live camera or replay (Dacast HLS via hls.js) as a video texture.
// States: loading | playing | paused | ended | error (with `message`).
import * as THREE from "three";
import { SCREEN_SIZES } from "./venue-specs.js";
import { STYLE } from "./ui-panel.js";

const HLS_JS = "https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js";
const SIZE_KEY = "striv-vr-screen-size";
let hlsP = null;
function loadHlsJs() {
  if (window.Hls) return Promise.resolve(window.Hls);
  return hlsP || (hlsP = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = HLS_JS; s.onload = () => resolve(window.Hls); s.onerror = reject;
    document.head.appendChild(s);
  }));
}

// Notices a "playing" video whose time has stopped moving (a live feed that silently stalls).
export function createStallWatch(stallMs = 15000) {
  let lastTime = null, since = 0;
  return {
    update({ playing, time, now }) {
      if (!playing) { lastTime = null; return false; }
      if (lastTime === null || time !== lastTime) { lastTime = time; since = now; return false; }
      return now - since > stallMs;
    },
    reset() { lastTime = null; }
  };
}

export function createPlayer(stage, { resolve = (...a) => window.Striv.resolvePlayback(...a),
  isOnAir = (...a) => window.Striv.isOnAir(...a), retryDelayMs = 3000, useHlsJs = true, stallMs = 15000 } = {}) {
  const video = document.createElement("video");
  video.crossOrigin = "anonymous";
  video.playsInline = true;
  video.preload = "auto";

  // Outer group: the viewer's size choice. Inner group: the venue's screen width.
  const screenMesh = new THREE.Group();
  screenMesh.name = "screen";
  const inner = new THREE.Group();
  screenMesh.add(inner);
  const aspect = 9 / 16;
  const vtex = new THREE.VideoTexture(video);
  vtex.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1, aspect),
    new THREE.MeshBasicMaterial({ map: vtex, toneMapped: false }));
  face.name = "screen-face";
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.03, aspect + 0.03, 0.02), new THREE.MeshBasicMaterial({ color: "#050507" }));
  bezel.position.z = -0.012;
  // Message layer (loading / errors), drawn on a canvas in front of the video.
  const msgCanvas = document.createElement("canvas");
  msgCanvas.width = 1024; msgCanvas.height = 576;
  const msgTex = new THREE.CanvasTexture(msgCanvas);
  msgTex.colorSpace = THREE.SRGBColorSpace;
  const msg = new THREE.Mesh(new THREE.PlaneGeometry(1, aspect), new THREE.MeshBasicMaterial({ map: msgTex, transparent: true, toneMapped: false }));
  msg.position.z = 0.002;
  inner.add(bezel, face, msg);

  const fns = [];
  let hls = null, token = 0, retries = 0, retryTimer = null;
  const MAX_RETRIES = 3;
  const stall = createStallWatch(stallMs);
  const p = {
    screenMesh, face, video, state: "idle", message: "", req: null,
    size: localStorage.getItem(SIZE_KEY) || "normal",
    onState(fn) { fns.push(fn); },

    attach(anchor, spec) {
      inner.scale.setScalar(spec.screen.widthNormal);
      anchor.add(screenMesh);
    },
    // retry = true when the player restarts a dropped live stream itself (keeps the retry count).
    play(req, { retry = false } = {}) {
      p.stop();
      p.req = req;
      const my = ++token;
      if (!retry) retries = 0;
      stall.reset();
      setState("loading");
      resolve(req.account, req.kind, req.id).then((res) => {
        if (my !== token) return;
        if (!res || !res.ok) return fail((res && res.message) || window.Striv.UNAVAILABLE);
        return start(res.url, my);
      }).catch(() => { if (my === token) fail(window.Striv.UNAVAILABLE); });
    },
    pause() { video.pause(); },
    resume() { if (p.state === "ended") video.currentTime = 0; video.play().catch(() => {}); },
    seek(sec) {
      if (!p.req || p.req.kind === "live" || !isFinite(video.duration)) return;
      video.currentTime = Math.max(0, Math.min(video.duration - 1, video.currentTime + sec));
    },
    setVolume(v) { video.volume = Math.max(0, Math.min(1, v)); video.muted = v === 0; },
    get volume() { return video.muted ? 0 : video.volume; },
    setSize(name) {
      if (!SCREEN_SIZES[name]) return;
      p.size = name;
      screenMesh.scale.setScalar(SCREEN_SIZES[name]);
      try { localStorage.setItem(SIZE_KEY, name); } catch { /* ignore */ }
    },
    stop() {
      token++;
      clearTimeout(retryTimer);
      p.req = null;
      if (hls) { try { hls.destroy(); } catch { /* ignore */ } hls = null; }
      video.pause(); video.removeAttribute("src"); try { video.load(); } catch { /* ignore */ }
      if (p.state !== "idle") setState("idle");
    }
  };
  p.setSize(p.size);

  function drawMessage(title, sub) {
    const c = msgCanvas.getContext("2d");
    c.clearRect(0, 0, 1024, 576);
    if (title) {
      c.fillStyle = "rgba(10,10,14,0.88)"; c.fillRect(0, 0, 1024, 576);
      c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle";
      c.font = `700 40px ${STYLE.font}`;
      wrap(c, title, 512, sub ? 250 : 288, 860, 50);
      if (sub) { c.fillStyle = STYLE.muted; c.font = `400 28px ${STYLE.font}`; c.fillText(sub, 512, 380); }
    }
    msgTex.needsUpdate = true;
    msg.visible = !!title;
  }
  function wrap(c, text, x, y, maxW, lh) {
    const words = text.split(" "), lines = [];
    let line = "";
    for (const w of words) { const t = line ? line + " " + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    lines.push(line);
    lines.forEach((l, i) => c.fillText(l, x, y + (i - (lines.length - 1) / 2) * lh));
  }

  function setState(s, message = "") {
    p.state = s; p.message = message;
    if (s === "loading") drawMessage("Loading…");
    else if (s === "error") drawMessage(message, "Use ‹ Lobby to go back.");
    else if (s === "ended") drawMessage(p.req && p.req.kind === "live" ? "The broadcast has ended." : "Replay finished.",
      p.req && p.req.kind === "live" ? "Check the schedule for the next game." : "");
    else drawMessage("");
    fns.forEach((fn) => fn(s));
  }
  function fail(message) { if (hls) { try { hls.destroy(); } catch { /* ignore */ } hls = null; } video.pause(); setState("error", message); }

  // A live stream that drops: start again if the camera is still on air, otherwise it has ended.
  function onPlaybackFailed(my) {
    const req = p.req;
    if (!req || my !== token) return;
    if (req.kind !== "live") return fail(window.Striv.UNAVAILABLE);
    isOnAir(req.account, req.id).then((on) => {
      if (my !== token) return;
      if (!on) { video.pause(); return setState("ended"); }
      if (retries >= MAX_RETRIES) return fail(window.Striv.UNAVAILABLE);   // on air but won't play
      retries++;
      setState("loading");
      retryTimer = setTimeout(() => { if (my === token) p.play(req, { retry: true }); }, retryDelayMs);
    });
  }

  async function start(url, my) {
    let Hls = null;
    if (useHlsJs) { try { Hls = await loadHlsJs(); } catch { /* fall back to native HLS */ } }
    if (my !== token) return;
    if (useHlsJs && Hls && Hls.isSupported()) {
      hls = new Hls({ enableWorker: true, backBufferLength: 60 });
      let recoveries = 0;
      hls.on(Hls.Events.ERROR, (ev, data) => {
        if (!data.fatal) return;
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR && recoveries++ < 3) return hls.startLoad();
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR && recoveries++ < 3) return hls.recoverMediaError();
        onPlaybackFailed(my);
      });
      hls.loadSource(url);
      hls.attachMedia(video);
    } else {
      video.src = url;
    }
    video.play().catch(() => { /* needs a click in flat mode; VR entry counts as one */ });
  }

  video.addEventListener("playing", () => { if (p.req) { retries = 0; setState("playing"); } });
  // Watchdog for a frozen picture (checked about once a second).
  let lastCheck = 0;
  stage.onFrame(() => {
    const now = performance.now();
    if (now - lastCheck < 1000) return;
    lastCheck = now;
    if (stall.update({ playing: p.state === "playing" && !video.paused, time: video.currentTime, now })) {
      stall.reset();
      onPlaybackFailed(token);
    }
  });
  p._failed = () => onPlaybackFailed(token);   // test hook
  video.addEventListener("pause", () => { if (p.req && p.state === "playing") setState("paused"); });
  video.addEventListener("ended", () => { if (p.req) setState("ended"); });
  video.addEventListener("error", () => { if (p.req && !hls) onPlaybackFailed(token); });
  return p;
}
