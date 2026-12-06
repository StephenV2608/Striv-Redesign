// Floating menu panels: drawn with Canvas 2D in the striv.tv style, shown on a (slightly curved)
// plane, and hit-tested by where the pointer's ray lands on it.
import * as THREE from "three";
import { uvToCanvas } from "./xr-input.js";

export const STYLE = {
  bg: "rgba(17,17,23,0.94)", card: "#1f1f29", cardHover: "#2a2a37", ink: "#ffffff", muted: "#a3a3b5",
  orange: "#F98315", orange2: "#FF6A3D", live: "#E5252A", line: "rgba(255,255,255,0.10)", font: "Inter, Arial, sans-serif"
};

export function hitTest(rects, x, y) {
  for (let i = rects.length - 1; i >= 0; i--) {
    const r = rects[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.id;
  }
  return null;
}

// Only draw images that can't taint the canvas: loaded with crossOrigin="anonymous" (bundled files
// or Dacast thumbnails). Anything else would make the whole panel unusable as a texture.
export function canDraw(img) {
  return !!(img && img.crossOrigin === "anonymous" && img.complete && img.naturalWidth > 0);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
}

function curvedPlane(w, h, radius) {
  const geo = new THREE.PlaneGeometry(w, h, 48, 1);
  if (!radius) return geo;
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) / radius;
    p.setX(i, radius * Math.sin(a));
    p.setZ(i, radius - radius * Math.cos(a));   // edges bend toward the viewer
  }
  geo.computeVertexNormals();
  return geo;
}

export function createPanel({ width_m, height_m, px = [2048, 1024], curved = true, radius = 1.8, pointer, stage }) {
  const [W, H] = px;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const mesh = new THREE.Mesh(curvedPlane(width_m, height_m, curved ? radius : 0),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false }));
  mesh.renderOrder = 10;

  // Each pointer (left/right controller or hand, mouse) has its own hover; hover changes only mark the
  // panel dirty, and it redraws at most once per frame (flush), so two resting pointers stay cheap.
  let view = null, rects = [], dirty = false;
  const hovers = new Map();   // pointer key -> button id
  const isHovered = (id) => { for (const v of hovers.values()) if (v === id) return true; return false; };
  const buttonFns = [];

  const ui = {
    W, H, STYLE,
    text(str, x, y, { size = 40, weight = 600, color = STYLE.ink, align = "left", maxWidth } = {}) {
      ctx.font = `${weight} ${size}px ${STYLE.font}`;
      ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "middle";
      let s = String(str == null ? "" : str);
      if (maxWidth) while (s.length > 1 && ctx.measureText(s).width > maxWidth) s = s.slice(0, -2) + "…";
      ctx.fillText(s, x, y);
    },
    fill(rect, color, r = 0) { ctx.fillStyle = color; roundRect(ctx, rect.x, rect.y, rect.w, rect.h, r); ctx.fill(); },
    // Logo/thumbnail, or a colored tile with letters when it can't be drawn.
    image(img, rect, fallbackText = "", fallbackColor = STYLE.card, { round = 18, contain = false } = {}) {
      ctx.save();
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, round); ctx.clip();
      if (canDraw(img)) {
        if (contain) { ctx.fillStyle = "#fff"; ctx.fillRect(rect.x, rect.y, rect.w, rect.h); }
        const ir = img.naturalWidth / img.naturalHeight, rr = rect.w / rect.h;
        let w = rect.w, h = rect.h;
        if (contain ? ir > rr : ir < rr) h = rect.w / ir; else w = rect.h * ir;
        ctx.drawImage(img, rect.x + (rect.w - w) / 2, rect.y + (rect.h - h) / 2, w, h);
      } else {
        ctx.fillStyle = fallbackColor; ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
        ui.text(fallbackText, rect.x + rect.w / 2, rect.y + rect.h / 2,
          { size: Math.round(rect.h / Math.max(2.4, String(fallbackText).length * 0.7)), weight: 800, align: "center" });
      }
      ctx.restore();
    },
    liveTag(x, y, size = 30) {
      ctx.font = `800 ${size}px ${STYLE.font}`;
      const w = ctx.measureText("LIVE").width + size * 1.6;
      ui.fill({ x, y: y - size * 0.75, w, h: size * 1.5 }, STYLE.live, size * 0.75);
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x + size * 0.55, y, size * 0.2, 0, Math.PI * 2); ctx.fill();
      ui.text("LIVE", x + size * 0.9, y, { size, weight: 800 });
      return w;
    },
    // style: "primary" | "tab" | "card" | "ghost". Records the hit area.
    button(id, rect, label, { style = "card", active = false, sub = "", disabled = false, indent = 0, fontSize = 0 } = {}) {
      const hov = isHovered(id) && !disabled;
      ctx.save();
      if (disabled) ctx.globalAlpha = 0.4;
      const r = style === "card" ? 22 : rect.h / 2;
      if (style === "primary") {
        const g = ctx.createLinearGradient(rect.x, 0, rect.x + rect.w, 0);
        g.addColorStop(0, STYLE.orange); g.addColorStop(1, STYLE.orange2);
        ui.fill(rect, g, r);
        if (hov) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 5; ctx.stroke(); }
        ui.text(label, rect.x + rect.w / 2, rect.y + rect.h / 2, { size: fontSize || Math.round(rect.h * 0.4), weight: 700, align: "center", maxWidth: rect.w - 24 });
      } else if (style === "tab") {
        ui.fill(rect, active ? "#ffffff" : hov ? STYLE.cardHover : "rgba(255,255,255,0.06)", r);
        ui.text(label, rect.x + rect.w / 2, rect.y + rect.h / 2,
          { size: Math.round(rect.h * 0.42), weight: 700, align: "center", color: active ? "#16161F" : STYLE.ink });
      } else if (style === "ghost") {
        ui.fill(rect, hov ? STYLE.cardHover : "rgba(255,255,255,0.06)", r);
        ctx.strokeStyle = hov ? STYLE.orange : STYLE.line; ctx.lineWidth = 3; ctx.stroke();
        ui.text(label, rect.x + rect.w / 2, rect.y + rect.h / 2, { size: fontSize || Math.round(rect.h * 0.42), weight: 600, align: "center", maxWidth: rect.w - 24 });
      } else {
        ui.fill(rect, hov ? STYLE.cardHover : STYLE.card, r);
        if (hov) { ctx.strokeStyle = STYLE.orange; ctx.lineWidth = 5; ctx.stroke(); }
        const tx = rect.x + 28 + indent, tw = rect.w - 56 - indent;
        if (label) ui.text(label, tx, rect.y + (sub ? rect.h * 0.38 : rect.h / 2), { size: 38, weight: 700, maxWidth: tw });
        if (sub) ui.text(sub, tx, rect.y + rect.h * 0.7, { size: 28, weight: 400, color: STYLE.muted, maxWidth: tw });
      }
      ctx.restore();
      if (!disabled) rects.push({ id, ...rect });
    }
  };

  const panel = {
    mesh, canvas, ui, drawCount: 0, isHovered,
    setView(draw) { view = draw; hovers.clear(); panel.redraw(); },
    onButton(fn) { buttonFns.push(fn); },
    redraw() {
      dirty = false;
      rects = [];
      ctx.clearRect(0, 0, W, H);
      ui.fill({ x: 0, y: 0, w: W, h: H }, STYLE.bg, 48);
      if (view) view(ctx, ui);
      texture.needsUpdate = true;
      panel.drawCount++;
    },
    flush() { if (dirty) panel.redraw(); },
    dispose() { if (pointer) pointer.unregister(mesh); mesh.geometry.dispose(); mesh.material.dispose(); texture.dispose(); }
  };
  if (stage) stage.onFrame(() => panel.flush());

  function setHover(key, id) {
    if ((hovers.get(key) || null) === id) return;
    if (id) hovers.set(key, id); else hovers.delete(key);
    dirty = true;
  }
  if (pointer) {
    pointer.register(mesh, {
      onHover(uv, hit, key = "default") { const p = uvToCanvas(uv, W, H); setHover(key, hitTest(rects, p.x, p.y)); },
      onLeave(key = "default") { setHover(key, null); },
      onSelect(uv) {
        const p = uvToCanvas(uv, W, H), id = hitTest(rects, p.x, p.y);
        if (id) buttonFns.forEach((fn) => fn(id));
      }
    });
  }
  // Canvas text needs the web font loaded; draw again once it is.
  if (document.fonts) document.fonts.load(`700 40px Inter`).then(() => view && panel.redraw()).catch(() => {});
  return panel;
}
