// Shared pieces for venue builders: canvas textures, painted floor lines, bleachers, merging.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const MAX_TEX = 2048;

// Striv's own look, used when a school has no colors or logo.
export const defaultBrand = { primary: "#F98315", secondary: "#ffffff", name: "Striv", abbr: "STRIV", logo: null };

export function canvasTexture(w, h, draw) {
  const k = Math.min(1, MAX_TEX / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w * k));
  canvas.height = Math.max(1, Math.round(h * k));
  const ctx = canvas.getContext("2d");
  if (k !== 1) ctx.scale(k, k);
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function color(c, brand) {
  return c === "primary" ? brand.primary : c === "secondary" ? brand.secondary : c;
}

// Paint a spec's lines onto a canvas. `s` = pixels per meter; canvas (0,0) is world (-ext.l/2, -ext.w/2).
export function paintLines(ctx, spec, brand, s, ext) {
  const px = (x) => (x + ext.l / 2) * s, pz = (z) => (z + ext.w / 2) * s;
  const lineColor = color(spec.lineColor, brand);
  ctx.lineWidth = Math.max(2, spec.lineWidth * s);
  ctx.strokeStyle = lineColor;
  for (const ln of spec.lines) {
    if (ln.type === "fill") {
      ctx.fillStyle = color(ln.color, brand);
      ctx.globalAlpha = 0.85;
      ctx.fillRect(px(ln.x - ln.w / 2), pz(ln.z - ln.d / 2), ln.w * s, ln.d * s);
      ctx.globalAlpha = 1;
    }
  }
  for (const ln of spec.lines) {
    ctx.beginPath();
    if (ln.type === "rect") ctx.rect(px(ln.x - ln.w / 2), pz(ln.z - ln.d / 2), ln.w * s, ln.d * s);
    else if (ln.type === "line") { ctx.moveTo(px(ln.x1), pz(ln.z1)); ctx.lineTo(px(ln.x2), pz(ln.z2)); }
    else if (ln.type === "circle") ctx.arc(px(ln.x), pz(ln.z), ln.r * s, 0, Math.PI * 2);
    else if (ln.type === "arc") ctx.arc(px(ln.x), pz(ln.z), ln.r * s, ln.a0, ln.a1);
    else continue;
    ctx.stroke();
  }
}

// A flat floor plane (x: length, z: width) with a painted canvas texture.
export function floorPlane(l, w, texture) {
  const geo = new THREE.PlaneGeometry(l, w);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: texture }));
  mesh.name = "floor";
  return mesh;
}

// Draw a logo (or the abbreviation in the school color when there's no logo) centered at (cx, cy).
export function drawBadge(ctx, brand, cx, cy, size) {
  if (brand.logo && brand.logo.complete && brand.logo.naturalWidth) {
    // Logos come on white squares: show them in a white disc with a school-color ring.
    ctx.fillStyle = brand.primary;
    ctx.beginPath(); ctx.arc(cx, cy, size / 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(cx, cy, size * 0.44, 0, Math.PI * 2); ctx.fill();
    const r = brand.logo.naturalWidth / brand.logo.naturalHeight, inner = size * 0.66;
    const w = r >= 1 ? inner : inner * r, h = r >= 1 ? inner / r : inner;
    ctx.drawImage(brand.logo, cx - w / 2, cy - h / 2, w, h);
    return;
  }
  ctx.fillStyle = brand.primary;
  ctx.beginPath(); ctx.arc(cx, cy, size / 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = brand.secondary;
  const text = brand.abbr || "STRIV";
  ctx.font = `800 ${Math.round(size / Math.max(2.2, text.length * 0.62))}px Inter, Arial, sans-serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, cx, cy + size * 0.02);
}

// Stair-step bleachers: `length` long (along x), rows climbing away from the court (toward +z locally).
export function bleachers(spec, length) {
  const g = new THREE.Group();
  const a = new THREE.MeshLambertMaterial({ color: spec.color });
  const b = new THREE.MeshLambertMaterial({ color: new THREE.Color(spec.color).multiplyScalar(0.72) });
  for (let i = 0; i < spec.rows; i++) {
    const h = spec.rowRise * (i + 1);
    const box = new THREE.Mesh(new THREE.BoxGeometry(length, h, spec.rowDepth), i % 2 ? b : a);
    box.position.set(0, h / 2, i * spec.rowDepth + spec.rowDepth / 2);
    g.add(box);
  }
  g.name = "bleachers";
  return g;
}

// Where the video screen goes: centered at the spec's screen spot, facing the viewer (+z).
export function screenAnchor(spec) {
  const a = new THREE.Object3D();
  a.name = "screenAnchor";
  a.position.set(spec.viewer.x, spec.screen.y, spec.screen.z);
  return a;
}

// Merge every static mesh under `group` that shares a material into one mesh, to cut draw calls.
// Meshes with userData.keep (moving or interactive parts) are left alone.
export function mergeStatic(group) {
  group.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert();
  const byMat = new Map();
  const remove = [];
  group.traverse((o) => {
    if (!o.isMesh || o.userData.keep || Array.isArray(o.material)) return;
    let g = o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (g.index) g = g.toNonIndexed();
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
    if (!byMat.has(o.material)) byMat.set(o.material, []);
    byMat.get(o.material).push(g);
    remove.push(o);
  });
  for (const o of remove) { o.parent.remove(o); o.geometry.dispose(); }
  const out = [];
  for (const [mat, geos] of byMat) {
    const merged = mergeGeometries(geos, false);
    geos.forEach((x) => x.dispose());
    if (!merged) continue;
    const m = new THREE.Mesh(merged, mat);
    m.name = "merged";
    group.add(m);
    out.push(m);
  }
  return out;
}
