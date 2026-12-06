// High-school gym: hardwood floor with painted lines, cinder-block walls, banners, bleachers,
// and hoops (basketball) or a net (volleyball).
import * as THREE from "three";
import { canvasTexture, paintLines, floorPlane, drawBadge, bleachers, screenAnchor, mergeStatic, color } from "./common.js";

const FT = 0.3048;

function woodFloor(spec, brand) {
  const B = spec.building;
  const s = 2048 / B.length;   // pixels per meter
  return canvasTexture(B.length * s, B.width * s, (ctx, w, h) => {
    ctx.fillStyle = spec.floor.color; ctx.fillRect(0, 0, w, h);
    // Maple boards along the length.
    for (let y = 0, i = 0; y < h; y += 4, i++) {
      ctx.fillStyle = i % 3 === 0 ? "rgba(90,50,20,0.10)" : i % 3 === 1 ? "rgba(255,230,190,0.07)" : "rgba(0,0,0,0)";
      ctx.fillRect(0, y, w, 4);
    }
    for (let k = 0; k < 900; k++) {   // board ends
      ctx.fillStyle = "rgba(70,40,15,0.18)";
      ctx.fillRect((k * 397) % w, ((k * 131) % Math.ceil(h / 4)) * 4, 1, 4);
    }
    paintLines(ctx, spec, brand, s, { l: B.length, w: B.width });
    if (spec.id === "basketball") drawBadge(ctx, brand, w / 2, h / 2, 3.2 * s);
    else for (const sx of [-1, 1]) drawBadge(ctx, brand, w / 2 + sx * 13 * s, h / 2, 3 * s);
  });
}

function blockWalls(B) {
  const tex = canvasTexture(512, 512, (ctx) => {
    ctx.fillStyle = "#d9d4c7"; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = "#b9b3a5"; ctx.lineWidth = 3;
    for (let r = 0; r < 8; r++) {
      const y = r * 64;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
      for (let x = (r % 2) * 64; x < 512; x += 128) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 64); ctx.stroke(); }
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(B.length / 3, B.height / 3);
  const mat = new THREE.MeshLambertMaterial({ map: tex });
  const g = new THREE.Group();
  const long = new THREE.PlaneGeometry(B.length, B.height), short = new THREE.PlaneGeometry(B.width, B.height);
  const shortTex = tex.clone(); shortTex.repeat.set(B.width / 3, B.height / 3);
  const shortMat = new THREE.MeshLambertMaterial({ map: shortTex });
  const walls = [
    [long, mat, 0, -B.width / 2, 0], [long, mat, 0, B.width / 2, Math.PI],
    [short, shortMat, -B.length / 2, 0, Math.PI / 2], [short, shortMat, B.length / 2, 0, -Math.PI / 2]
  ];
  for (const [geo, m, x, z, ry] of walls) {
    const w = new THREE.Mesh(geo, m);
    w.position.set(x, B.height / 2, z); w.rotation.y = ry;
    g.add(w);
  }
  // Ceiling with rows of light panels.
  const ceilGeo = new THREE.PlaneGeometry(B.length, B.width); ceilGeo.rotateX(Math.PI / 2);
  const ceil = new THREE.Mesh(ceilGeo, new THREE.MeshLambertMaterial({ color: "#3a3d44" }));
  ceil.position.y = B.height;
  g.add(ceil);
  const lightMat = new THREE.MeshBasicMaterial({ color: "#fffbe8" });
  for (let x = -12; x <= 12; x += 6) for (let z = -8; z <= 8; z += 8) {
    const geo = new THREE.PlaneGeometry(1.6, 1.6); geo.rotateX(Math.PI / 2);
    const p = new THREE.Mesh(geo, lightMat); p.position.set(x, B.height - 0.05, z); g.add(p);
  }
  return g;
}

// School-color banners high on the end walls.
function banners(B, brand) {
  const tex = canvasTexture(256, 512, (ctx) => {
    ctx.fillStyle = brand.primary; ctx.fillRect(0, 0, 256, 512);
    ctx.fillStyle = brand.secondary; ctx.fillRect(0, 0, 256, 22); ctx.fillRect(0, 490, 256, 22);
    ctx.beginPath(); ctx.moveTo(0, 470); ctx.lineTo(128, 512); ctx.lineTo(256, 470); ctx.lineTo(256, 512); ctx.lineTo(0, 512); ctx.fill();
    drawBadge(ctx, { ...brand, primary: brand.secondary, secondary: brand.primary }, 128, 200, 170);
    ctx.fillStyle = brand.secondary; ctx.textAlign = "center";
    ctx.font = "800 40px Inter, Arial, sans-serif";
    ctx.fillText(String(brand.abbr || "").slice(0, 8), 128, 360);
  });
  const mat = new THREE.MeshLambertMaterial({ map: tex });
  const g = new THREE.Group();
  for (const sx of [-1, 1]) for (const z of [-7.5, -2.5, 2.5, 7.5]) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(2, 4), mat);
    b.position.set(sx * (B.length / 2 - 0.05), B.height - 3, z);
    b.rotation.y = -sx * Math.PI / 2;
    g.add(b);
  }
  return g;
}

function hoops(spec) {
  const g = new THREE.Group();
  const half = spec.floor.length / 2;
  const white = new THREE.MeshLambertMaterial({ color: "#f4f4f4" });
  const dark = new THREE.MeshLambertMaterial({ color: "#2b2f36" });
  const rimMat = new THREE.MeshLambertMaterial({ color: "#ff5a1f" });
  for (const s of [-1, 1]) {
    const board = s * (half - 4 * FT);
    const board3 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.07, 1.83), white);
    board3.position.set(board, 2.9 + 0.535, 0);
    const square = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.61), rimMat);
    square.position.set(board - s * 0.005, 3.05 + 0.2, 0);
    const support = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), dark);
    support.position.set(board + s * 0.8, 3.6, 0);
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.7, 0.2), dark);
    pole.position.set(board + s * 1.6, 1.85, 0);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.5, 0.6), new THREE.MeshLambertMaterial({ color: "#1d2a4a" }));
    pad.position.set(board + s * 1.6, 0.75, 0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.012, 6, 24), rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(board - s * (0.15 + 0.23), 3.05, 0);
    rim.name = "hoop";
    rim.userData.keep = true;
    g.add(board3, square, support, pole, pad, rim);
  }
  return g;
}

function net(spec) {
  const g = new THREE.Group();
  const W = spec.floor.width + 1, top = 2.24;
  const tex = canvasTexture(1024, 128, (ctx) => {
    ctx.clearRect(0, 0, 1024, 128);
    ctx.strokeStyle = "rgba(20,20,20,0.85)"; ctx.lineWidth = 1.5;
    for (let x = 0; x <= 1024; x += 10) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 128); ctx.stroke(); }
    for (let y = 0; y <= 128; y += 10) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke(); }
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 1024, 9); ctx.fillRect(0, 119, 1024, 9);
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(W, 1),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  mesh.rotation.y = Math.PI / 2;
  mesh.position.set(0, top - 0.5, 0);
  mesh.name = "net";
  mesh.userData.keep = true;
  g.add(mesh);
  const postMat = new THREE.MeshLambertMaterial({ color: "#c9ccd2" });
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, top + 0.2, 0.1), postMat);
    post.position.set(0, (top + 0.2) / 2, s * (W / 2 + 0.05));
    g.add(post);
  }
  return g;
}

export function buildGym(spec, brand) {
  const g = new THREE.Group();
  g.name = "venue-" + spec.id;
  const B = spec.building;

  const floor = floorPlane(B.length, B.width, woodFloor(spec, brand));
  floor.position.y = 0.001;
  g.add(floor);
  g.add(blockWalls(B));
  g.add(banners(B, brand));
  if (spec.fixtures.includes("hoops")) g.add(hoops(spec));
  if (spec.fixtures.includes("net")) g.add(net(spec));

  // Bleachers along both long walls: behind the viewer and under the screen.
  const depth = spec.bleachers.rows * spec.bleachers.rowDepth;
  const near = bleachers(spec.bleachers, 26);
  near.position.set(0, 0, B.width / 2 - depth - 0.1);
  const far = bleachers(spec.bleachers, 26);
  far.rotation.y = Math.PI;
  far.position.set(0, 0, -(B.width / 2 - depth - 0.1));
  g.add(near, far);

  mergeStatic(g);

  g.add(new THREE.HemisphereLight("#fff6e8", "#c2b29a", 3.0));
  const sun = new THREE.DirectionalLight("#fffaf0", 1.6);
  sun.position.set(2, 9, 12);   // from behind the viewer, so the far wall and stands are lit
  g.add(sun);

  const anchor = screenAnchor(spec);
  g.add(anchor);
  g.userData.screenAnchor = anchor;
  return g;
}
