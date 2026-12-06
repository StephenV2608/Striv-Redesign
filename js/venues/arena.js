// Default venue: a dim, round Striv arena with a glowing ring in the brand color.
// Used for the lobby and for sports without their own venue (wrestling, concerts, graduations...).
import * as THREE from "three";
import { canvasTexture, paintLines, floorPlane, drawBadge, bleachers, screenAnchor, mergeStatic, color } from "./common.js";

export function buildArena(spec, brand) {
  const g = new THREE.Group();
  g.name = "venue-arena";
  const R = spec.floor.length / 2;
  const primary = color("primary", brand);

  // Floor: dark, two rings and a center badge.
  const s = 2048 / spec.floor.length;
  const tex = canvasTexture(2048, 2048, (ctx) => {
    const grd = ctx.createRadialGradient(1024, 1024, 100, 1024, 1024, 1024);
    grd.addColorStop(0, "#26262f"); grd.addColorStop(1, spec.floor.color);
    ctx.fillStyle = grd; ctx.fillRect(0, 0, 2048, 2048);
    paintLines(ctx, spec, brand, s, { l: spec.floor.length, w: spec.floor.width });
    ctx.globalAlpha = 0.9;
    drawBadge(ctx, brand, 1024, 1024, 5 * s);
    ctx.globalAlpha = 1;
  });
  const floor = floorPlane(spec.floor.length, spec.floor.width, tex);
  g.add(floor);

  // Glowing ring at the floor's edge.
  const ringGeo = new THREE.RingGeometry(R - 0.25, R, 96);
  ringGeo.rotateX(-Math.PI / 2);
  const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: primary }));
  ring.position.y = 0.01;
  g.add(ring);

  // Outer floor, walls with light strips, and a dark ceiling.
  const outerGeo = new THREE.RingGeometry(R, R + 8, 64);
  outerGeo.rotateX(-Math.PI / 2);
  g.add(new THREE.Mesh(outerGeo, new THREE.MeshLambertMaterial({ color: "#121218" })));
  const wallTex = canvasTexture(1024, 256, (ctx) => {
    const grd = ctx.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, "#07070a"); grd.addColorStop(1, "#1c1c24");
    ctx.fillStyle = grd; ctx.fillRect(0, 0, 1024, 256);
    ctx.fillStyle = primary; ctx.globalAlpha = 0.55;
    ctx.fillRect(0, 196, 1024, 6);
    ctx.globalAlpha = 0.25;
    for (let x = 0; x < 1024; x += 64) ctx.fillRect(x + 28, 40, 6, 120);
  });
  wallTex.wrapS = THREE.RepeatWrapping; wallTex.repeat.x = 6;
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(R + 8, R + 8, 14, 64, 1, true),
    new THREE.MeshBasicMaterial({ map: wallTex, side: THREE.BackSide }));
  wall.position.y = 7;
  g.add(wall);
  const ceilGeo = new THREE.CircleGeometry(R + 8, 64);
  ceilGeo.rotateX(Math.PI / 2);
  const ceil = new THREE.Mesh(ceilGeo, new THREE.MeshBasicMaterial({ color: "#060609" }));
  ceil.position.y = 14;
  g.add(ceil);

  // Bleachers behind the screen.
  const b = bleachers(spec.bleachers, 18);
  b.rotation.y = Math.PI;               // climb away from the floor, toward -z
  b.position.set(0, 0, spec.screen.z - 1.2);
  g.add(b);

  mergeStatic(g);

  g.add(new THREE.HemisphereLight("#9aa0c0", "#3a3a44", 2.2));
  const sun = new THREE.DirectionalLight("#ffffff", 1.4);
  sun.position.set(2, 10, 14);
  g.add(sun);

  const anchor = screenAnchor(spec);
  g.add(anchor);
  g.userData.screenAnchor = anchor;
  return g;
}
