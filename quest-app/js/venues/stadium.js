// Night stadium: striped turf with yard lines and numbers, school-color end zones with the school
// name, goalposts, light towers, stands on both sides and a starry sky.
import * as THREE from "three";
import { canvasTexture, paintLines, bleachers, screenAnchor, mergeStatic, drawBadge } from "./common.js";

const YD = 0.9144, FT = 0.3048;

function turf(spec, brand, { yardNumbers }) {
  const ext = { l: 130, w: 70 };
  const s = 2048 / ext.l;
  const field = spec.floor;
  return canvasTexture(ext.l * s, ext.w * s, (ctx, w, h) => {
    const px = (x) => (x + ext.l / 2) * s, pz = (z) => (z + ext.w / 2) * s;
    ctx.fillStyle = "#24602b"; ctx.fillRect(0, 0, w, h);
    // Mowing stripes every 5 yards.
    for (let yd = -60; yd < 60; yd += 5) {
      ctx.fillStyle = (yd / 5) % 2 === 0 ? field.color : "#2a6e31";
      ctx.fillRect(px(yd * YD), pz(-field.width / 2), 5 * YD * s, field.width * s);
    }
    paintLines(ctx, spec, brand, s, ext);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    // End-zone names, reading from the near sideline.
    ctx.fillStyle = brand.secondary;
    ctx.font = `800 ${Math.round(4 * YD * s)}px Inter, Arial, sans-serif`;
    for (const sgn of [-1, 1]) {
      ctx.save();
      ctx.translate(px(sgn * 55 * YD), pz(0));
      ctx.rotate(sgn * -Math.PI / 2);
      ctx.fillText(String(brand.name || "").toUpperCase().slice(0, 18), 0, 0);
      ctx.restore();
    }
    drawBadge(ctx, brand, px(0), pz(0), 9 * YD * s);
    if (yardNumbers) {
      ctx.fillStyle = "#ffffff";
      ctx.font = `700 ${Math.round(6 * FT * s)}px Inter, Arial, sans-serif`;
      const fromSide = field.width / 2 - 12 * YD;
      for (let yd = -40; yd <= 40; yd += 10) {
        const label = String(50 - Math.abs(yd));
        for (const sgn of [1, -1]) {   // near side reads normally, far side upside down
          ctx.save();
          ctx.translate(px(yd * YD), pz(sgn * fromSide));
          if (sgn < 0) ctx.rotate(Math.PI);
          ctx.fillText(label.split("").join(" "), 0, 0);
          ctx.restore();
        }
      }
    }
  });
}

function sky() {
  const tex = canvasTexture(1024, 512, (ctx) => {
    const grd = ctx.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, "#03040a"); grd.addColorStop(0.45, "#0b1024"); grd.addColorStop(0.5, "#1a2140"); grd.addColorStop(1, "#05060a");
    ctx.fillStyle = grd; ctx.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.3 + ((i * 37) % 7) / 10})`;
      ctx.fillRect((i * 613) % 1024, (i * 211) % 230, 1.5, 1.5);
    }
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false }));
  m.name = "sky";
  m.userData.keep = true;
  return m;
}

function goalposts(spec) {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: "#f2d22e" });
  const x0 = spec.floor.length / 2, width = 23.33 * FT;
  for (const s of [-1, 1]) {
    const x = s * (x0 + 0.5);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.05, 0.18), mat);
    post.position.set(x, 1.52, 0);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, width), mat);
    bar.position.set(x, 3.05, 0);
    bar.name = "goalpost";
    bar.userData.keep = true;
    g.add(post, bar);
    for (const z of [-width / 2, width / 2]) {
      const up = new THREE.Mesh(new THREE.BoxGeometry(0.12, 6.1, 0.12), mat);
      up.position.set(x, 3.05 + 3.05, z);
      g.add(up);
    }
  }
  return g;
}

function lightTowers(spec) {
  const g = new THREE.Group();
  const pole = new THREE.MeshLambertMaterial({ color: "#5b6069" });
  const lamp = new THREE.MeshBasicMaterial({ color: "#fffdf0" });
  const X = 45, Z = spec.floor.width / 2 + 16;
  for (const x of [-X, X]) for (const z of [-Z, Z]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.6, 28, 0.6), pole);
    p.position.set(x, 14, z);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 0.3), lamp);
    panel.position.set(x, 28.5, z);
    panel.lookAt(0, 0, 0);
    g.add(p, panel);
  }
  return g;
}

export function buildStadium(spec, brand, { yardNumbers = true } = {}) {
  const g = new THREE.Group();
  g.name = "venue-football";

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(320, 320).rotateX(-Math.PI / 2),
    new THREE.MeshLambertMaterial({ color: "#121a14" }));
  ground.position.y = -0.02;
  g.add(ground);
  const field = new THREE.Mesh(new THREE.PlaneGeometry(130, 70).rotateX(-Math.PI / 2),
    new THREE.MeshLambertMaterial({ map: turf(spec, brand, { yardNumbers }) }));
  field.name = "floor";
  g.add(field);

  g.add(goalposts(spec), lightTowers(spec));

  const W = spec.floor.width;
  const near = bleachers(spec.bleachers, 100);
  near.position.set(0, 0, W / 2 + 5.5);
  const far = bleachers(spec.bleachers, 100);
  far.rotation.y = Math.PI;
  far.position.set(0, 0, -(W / 2 + 5.5));
  g.add(near, far);

  // Screen support behind the far stands.
  const legMat = new THREE.MeshLambertMaterial({ color: "#2a2d33" });
  for (const x of [-12, 12]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(1, spec.screen.y, 1), legMat);
    leg.position.set(x, spec.screen.y / 2, spec.screen.z - 1);
    g.add(leg);
  }

  mergeStatic(g);

  g.add(sky());
  g.add(new THREE.HemisphereLight("#dfe6ff", "#5d6b5c", 2.6));
  const sun = new THREE.DirectionalLight("#ffffff", 1.8);
  sun.position.set(-10, 30, 60);   // like the near light towers: lights the far stands
  g.add(sun);

  const anchor = screenAnchor(spec);
  g.add(anchor);
  g.userData.screenAnchor = anchor;
  return g;
}
