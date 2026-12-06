// The control bar while watching. It floats in front of the viewer at waist height (the screen is
// 20-70 m away, too far to reach), shows when the viewer points at the screen or presses a
// trigger, and hides after 4 seconds unless the game is paused, over, or failed.
import { createPanel } from "./ui-panel.js";
import { VENUE_IDS } from "./pick-venue.js";

const HIDE_MS = 4000;
const VENUE_NAMES = { basketball: "Basketball", volleyball: "Volleyball", football: "Field", arena: "Arena" };
const SIZE_NAMES = { normal: "Normal", big: "Big", huge: "Huge" };
const SIZES = ["normal", "big", "huge"];
const VOLUMES = [1, 0.5, 0];

export function controlButtons({ kind, state }) {
  if (state === "error") return ["back", "exit"];
  if (state === "ended") return ["back", kind === "live" ? "tryagain" : "replay", "venue", "exit"];
  const out = ["back", state === "paused" ? "play" : "pause"];
  if (kind === "vod") out.push("rewind", "forward");
  out.push("volume", "size", "venue", "recenter", "exit");
  return out;
}

export function createControls(stage, pointer, player, { onBack, onChangeVenue, onExit, onRecenter, venue = () => "arena" }) {
  const W = 2048, H = 400;
  const panel = createPanel({ width_m: 1.5, height_m: 0.293, px: [W, H], curved: true, radius: 1.3, pointer, stage });
  panel.mesh.position.set(0, 0.95, -1.25);
  panel.mesh.rotation.x = -0.45;   // tilted up toward the eyes
  panel.mesh.name = "controls";
  panel.mesh.visible = false;
  stage.ui.add(panel.mesh);

  let lastActivity = 0, active = false;
  const sticky = () => ["paused", "ended", "error", "loading"].includes(player.state);

  const label = {
    back: () => "‹ Lobby", tryagain: () => "↻  Try again", pause: () => "❚❚  Pause", play: () => "▶  Play", replay: () => "↺  Watch again",
    rewind: () => "«  10s", forward: () => "10s  »",
    volume: () => "Sound " + Math.round(player.volume * 100) + "%",
    size: () => "Screen: " + SIZE_NAMES[player.size],
    venue: () => "Venue: " + VENUE_NAMES[venue()],
    recenter: () => "Recenter", exit: () => "Exit VR"
  };

  // Two rows: playback on top, settings below.
  const TOP = ["back", "pause", "play", "replay", "tryagain", "rewind", "forward", "volume"];
  panel.setView((ctx, ui) => {
    if (!player.req) return;
    const ids = controlButtons({ kind: player.req.kind, state: player.state });
    const rows = [ids.filter((id) => TOP.includes(id)), ids.filter((id) => !TOP.includes(id))].filter((r) => r.length);
    rows.forEach((row, r) => {
      let x = 28;
      const y = 28 + r * 186;
      if (r === 0 && player.req.kind === "live" && player.state !== "error") x += ui.liveTag(x, y + 80, 40) + 28;
      // Widths follow label length, so long labels ("Venue: Basketball") get more room.
      const weights = row.map((id) => 4 + label[id]().length), sum = weights.reduce((a, b) => a + b, 0);
      const avail = W - 28 - x - 18 * (row.length - 1);
      row.forEach((id, i) => {
        const w = avail * weights[i] / sum;
        ui.button(id, { x, y, w, h: 160 }, label[id](), { style: id === "back" ? "primary" : "ghost", fontSize: 54 });
        x += w + 18;
      });
    });
  });

  function press(id) {
    if (id === "back") return onBack();
    if (id === "pause") player.pause();
    else if (id === "play" || id === "replay") player.resume();
    else if (id === "tryagain") player.play(player.req);
    else if (id === "rewind") player.seek(-10);
    else if (id === "forward") player.seek(10);
    else if (id === "volume") player.setVolume(VOLUMES[(VOLUMES.indexOf(player.volume) + 1) % VOLUMES.length] ?? 1);
    else if (id === "size") player.setSize(SIZES[(SIZES.indexOf(player.size) + 1) % SIZES.length]);
    else if (id === "venue") onChangeVenue(VENUE_IDS[(VENUE_IDS.indexOf(venue()) + 1) % VENUE_IDS.length]);
    else if (id === "recenter") onRecenter();
    else if (id === "exit") return onExit();
    poke();
    panel.redraw();
  }
  panel.onButton(press);

  function poke() {
    if (!active) return;
    lastActivity = performance.now();
    if (!panel.mesh.visible) { panel.mesh.visible = true; panel.redraw(); }
  }
  // Pointing at the screen, or any trigger press / pinch, brings the bar up.
  if (pointer) {
    pointer.register(player.face, { onHover: poke, onSelect: poke });
    pointer.onAnyActivity(poke);
  }
  player.onState(() => { if (active) { panel.mesh.visible = true; lastActivity = performance.now(); panel.redraw(); } });
  stage.onFrame(() => {
    if (active && panel.mesh.visible && !sticky() && performance.now() - lastActivity > HIDE_MS) panel.mesh.visible = false;
  });

  return {
    panel, press,
    get visible() { return panel.mesh.visible; },
    show() { active = true; panel.mesh.visible = true; lastActivity = performance.now(); panel.redraw(); },
    hide() { active = false; panel.mesh.visible = false; }
  };
}
