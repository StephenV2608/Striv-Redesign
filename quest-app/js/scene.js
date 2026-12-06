// The 3D stage: renderer, camera, VR session, and a flat (non-VR) test mode with drag-to-look.
//
// Layout: `root` holds everything. The viewer always stands at root's origin; a venue is shifted so
// its viewer spot lands there (see placeVenue). `world` holds the venue, `ui` holds menus.
// Recenter turns `root` once so the venue's forward matches where the viewer is looking.
import * as THREE from "three";

const EYE = 1.6;

export function createStage(container, { flat = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(flat ? Math.min(devicePixelRatio, 2) : 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.xr.enabled = !flat;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0b0b10");
  const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 500);
  camera.position.set(0, EYE, 0);
  scene.add(camera);

  const root = new THREE.Group();
  const world = new THREE.Group();
  const ui = new THREE.Group();
  root.add(world, ui);
  scene.add(root);

  function resize() {
    const w = container.clientWidth || innerWidth, h = container.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener("resize", resize);

  // ---- flat mode: drag to look ----
  let yaw = 0, pitch = -0.05;
  if (flat) {
    let drag = null;
    renderer.domElement.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, yaw, pitch, moved: false }; });
    addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      yaw = drag.yaw - dx * 0.004;
      pitch = Math.max(-1.3, Math.min(1.3, drag.pitch - dy * 0.004));
    });
    addEventListener("pointerup", () => { stage.lastDragMoved = drag ? drag.moved : false; drag = null; });
  }
  function applyFlatLook() { camera.rotation.set(pitch, yaw, 0, "YXZ"); }

  // ---- frame loop ----
  const frameFns = [];
  const clock = new THREE.Clock();
  let fps = 0, frames = 0, fpsT = 0;
  const lastInfo = { calls: 0, triangles: 0 };
  renderer.setAnimationLoop((t, xrFrame) => {
    const dt = Math.min(clock.getDelta(), 0.1);
    frames++; fpsT += dt;
    if (fpsT >= 1) { fps = frames / fpsT; frames = 0; fpsT = 0; }
    if (flat) applyFlatLook();
    for (const fn of frameFns) fn(dt, xrFrame);
    renderer.render(scene, camera);
    lastInfo.calls = renderer.info.render.calls;
    lastInfo.triangles = renderer.info.render.triangles;
  });

  // The viewer's head: in VR the XR camera, in flat mode the camera.
  function head() { return renderer.xr.isPresenting ? renderer.xr.getCamera() : camera; }

  const stage = {
    THREE, scene, camera, renderer, root, world, ui, flat, eye: EYE, lastDragMoved: false,
    onFrame(fn) { frameFns.push(fn); },
    head,
    stats() { return { calls: lastInfo.calls, triangles: lastInfo.triangles, fps: Math.round(fps) }; },

    async enterVR() {
      const session = await navigator.xr.requestSession("immersive-vr", {
        optionalFeatures: ["local-floor", "hand-tracking"]
      });
      let space = "local-floor";
      try { await session.requestReferenceSpace("local-floor"); } catch { space = "local"; }
      renderer.xr.setReferenceSpaceType(space);
      // `local` puts the origin at the head, so lower the scene by eye height.
      root.position.y = space === "local" ? -EYE : 0;
      renderer.xr.setFoveation(1);
      await renderer.xr.setSession(session);
      if (session.updateTargetFrameRate && session.supportedFrameRates && session.supportedFrameRates.includes(72)) {
        session.updateTargetFrameRate(72).catch(() => {});
      }
      session.addEventListener("end", () => { stage.onSessionEnd && stage.onSessionEnd(); });
      return session;
    },

    // Turn the whole scene once so "forward" (-z) is where the viewer is looking now. Position never moves.
    recenter() {
      const dir = new THREE.Vector3();
      head().getWorldDirection(dir);
      const headYaw = Math.atan2(-dir.x, -dir.z);
      root.rotation.y = headYaw;
      if (flat) { yaw = headYaw; }
    }
  };
  if (flat) window.__stage = stage;
  return stage;
}

// Put a venue group into the world so its viewer spot is at the origin, facing -z.
export function placeVenue(stage, group, spec) {
  for (const old of [...stage.world.children]) {
    stage.world.remove(old);
    disposeTree(old);
  }
  group.position.set(-spec.viewer.x, 0, -spec.viewer.z);
  stage.world.add(group);
}

export function disposeTree(obj) {
  obj.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const m of mats) {
      for (const k of ["map", "emissiveMap", "alphaMap"]) if (m[k] && !m[k].userData.shared) m[k].dispose();
      m.dispose();
    }
  });
}
