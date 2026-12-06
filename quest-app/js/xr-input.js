// One pointer for everything: Quest controllers (aim + trigger), hand tracking (the system's
// pointing ray + pinch, which WebXR reports as "select"), and the mouse in ?flat=1 test mode.
// Menus and the screen register meshes; they get hover and select with the hit's UV.
import * as THREE from "three";
import { XRControllerModelFactory } from "three/addons/webxr/XRControllerModelFactory.js";
import { XRHandModelFactory } from "three/addons/webxr/XRHandModelFactory.js";

export function uvToCanvas(uv, w, h) {
  return { x: uv.x * w, y: (1 - uv.y) * h };
}

function visibleChain(o) {
  for (; o; o = o.parent) if (!o.visible) return false;
  return true;
}

export function createPointer(stage) {
  const { renderer, scene, camera } = stage;
  const targets = new Map();             // mesh -> handlers
  const activityFns = [];
  const raycaster = new THREE.Raycaster();
  const hovered = new Map();             // source key -> mesh

  const activity = () => activityFns.forEach((fn) => fn());

  function cast(origin, dir) {
    raycaster.set(origin, dir);
    const list = [...targets.keys()].filter(visibleChain);
    const hit = raycaster.intersectObjects(list, false)[0];
    return hit && hit.uv ? hit : null;
  }

  function setHover(key, hit) {
    const prev = hovered.get(key) || null, now = hit ? hit.object : null;
    if (prev && prev !== now) {
      hovered.delete(key);
      const still = [...hovered.values()].includes(prev);
      if (!still && targets.has(prev)) targets.get(prev).onLeave && targets.get(prev).onLeave();
    }
    if (now) {
      hovered.set(key, now);
      const h = targets.get(now);
      h.onHover && h.onHover(hit.uv, hit);
      activity();
    }
  }

  function select(hit) {
    activity();
    if (!hit) return;
    const h = targets.get(hit.object);
    if (h && h.onSelect) h.onSelect(hit.uv, hit);
  }

  // ---- VR controllers and hands ----
  const sources = [];
  if (!stage.flat) {
    const rayGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]);
    const rayMat = new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55 });
    const dotMat = new THREE.MeshBasicMaterial({ color: "#F98315" });
    // What the viewer sees of their own controllers and hands (models come from the WebXR input-profiles CDN).
    const ctrlModels = new XRControllerModelFactory(), handModels = new XRHandModelFactory();
    for (let i = 0; i < 2; i++) {
      const grip = renderer.xr.getControllerGrip(i);
      grip.add(ctrlModels.createControllerModel(grip));
      const hand = renderer.xr.getHand(i);
      hand.add(handModels.createHandModel(hand, "mesh"));
      scene.add(grip, hand);
    }
    for (let i = 0; i < 2; i++) {
      const ctrl = renderer.xr.getController(i);
      const line = new THREE.Line(rayGeo, rayMat);
      line.scale.z = 3;
      ctrl.add(line);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), dotMat);
      dot.visible = false;
      scene.add(dot);
      scene.add(ctrl);
      const src = { key: "xr" + i, ctrl, line, dot, hit: null, connected: false };
      ctrl.addEventListener("connected", () => { src.connected = true; });
      ctrl.addEventListener("disconnected", () => { src.connected = false; setHover(src.key, null); dot.visible = false; });
      ctrl.addEventListener("select", () => select(src.hit));
      sources.push(src);
    }
    const origin = new THREE.Vector3(), dir = new THREE.Vector3(), q = new THREE.Quaternion();
    stage.onFrame(() => {
      for (const s of sources) {
        s.line.visible = s.connected;
        if (!s.connected) continue;
        s.ctrl.getWorldPosition(origin);
        s.ctrl.getWorldQuaternion(q);
        dir.set(0, 0, -1).applyQuaternion(q);
        s.hit = cast(origin, dir);
        setHover(s.key, s.hit);
        s.line.scale.z = s.hit ? s.hit.distance : 3;
        s.dot.visible = !!s.hit;
        if (s.hit) s.dot.position.copy(s.hit.point);
      }
    });
  }

  // ---- mouse (flat test mode) ----
  if (stage.flat) {
    const el = renderer.domElement;
    const ndc = new THREE.Vector2();
    let down = null;
    const rayAt = (e) => {
      const r = el.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      camera.updateMatrixWorld();
      raycaster.setFromCamera(ndc, camera);
      return cast(raycaster.ray.origin.clone(), raycaster.ray.direction.clone());
    };
    el.addEventListener("pointermove", (e) => { if (!down) setHover("mouse", rayAt(e)); });
    el.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; });
    el.addEventListener("pointerup", (e) => {
      const moved = down && Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y) > 6;
      down = null;
      if (!moved) select(rayAt(e));
    });
  }

  return {
    register(mesh, handlers) { targets.set(mesh, handlers); },
    unregister(mesh) {
      targets.delete(mesh);
      for (const [k, m] of hovered) if (m === mesh) hovered.delete(k);
    },
    onAnyActivity(fn) { activityFns.push(fn); }
  };
}
