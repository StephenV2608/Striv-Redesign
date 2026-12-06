import * as THREE from "three";
import { test, assert, assertEqual } from "./harness.js";
import { createStage } from "../js/scene.js";
import { createPointer, uvToCanvas } from "../js/xr-input.js";
import { testContainer, nextFrames } from "./scene.test.js";

test("uvToCanvas flips v", () => {
  assertEqual(uvToCanvas({ x: 0, y: 1 }, 1000, 500), { x: 0, y: 0 });
  assertEqual(uvToCanvas({ x: 0.5, y: 0.5 }, 1000, 500), { x: 500, y: 250 });
  assertEqual(uvToCanvas({ x: 1, y: 0 }, 1000, 500), { x: 1000, y: 500 });
});

function clickCenter(canvas) {
  const r = canvas.getBoundingClientRect();
  const o = { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, bubbles: true, pointerId: 1 };
  canvas.dispatchEvent(new PointerEvent("pointerdown", o));
  canvas.dispatchEvent(new PointerEvent("pointerup", o));
}

test("flat mode: a click selects the registered plane in front, not others", async () => {
  const stage = createStage(testContainer(), { flat: true });
  const pointer = createPointer(stage);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial());
  front.position.set(0, 1.6, -3);
  const other = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial());
  other.position.set(5, 1.6, -3);
  const unreg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial());
  unreg.position.set(0, 1.6, -2);   // in front of `front`, but not registered: must not block it
  stage.ui.add(front, other, unreg);
  let hits = [], activity = 0;
  pointer.register(front, { onSelect: (uv) => hits.push(["front", uv]) });
  pointer.register(other, { onSelect: () => hits.push(["other"]) });
  pointer.onAnyActivity(() => activity++);
  await nextFrames(2);
  clickCenter(stage.renderer.domElement);
  await nextFrames(2);
  assertEqual(hits.length, 1);
  assertEqual(hits[0][0], "front");
  assert(Math.abs(hits[0][1].x - 0.5) < 0.05, "uv x near center: " + hits[0][1].x);
  assert(activity > 0, "activity reported");
  pointer.unregister(front);
  clickCenter(stage.renderer.domElement);
  await nextFrames(2);
  assertEqual(hits.length, 1, "unregistered mesh no longer selectable");
  stage.renderer.setAnimationLoop(null);
});
