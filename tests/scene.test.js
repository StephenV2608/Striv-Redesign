import { test, assert } from "./harness.js";
import { createStage, placeVenue } from "../js/scene.js";
import { buildArena } from "../js/venues/arena.js";
import { defaultBrand } from "../js/venues/common.js";
import { VENUES } from "../js/venue-specs.js";

export function testContainer() {
  const c = document.createElement("div");
  c.style.cssText = "position:fixed;left:0;top:0;width:640px;height:360px;";
  document.body.appendChild(c);
  return c;
}
export const nextFrames = (n = 2) => new Promise((res) => {
  let k = 0; const step = () => (++k >= n ? res() : requestAnimationFrame(step)); requestAnimationFrame(step);
});

test("arena renders under the draw-call budget with a screen anchor", async () => {
  const stage = createStage(testContainer(), { flat: true });
  const g = buildArena(VENUES.arena, defaultBrand);
  assert(g.userData.screenAnchor && g.userData.screenAnchor.isObject3D, "screenAnchor");
  placeVenue(stage, g, VENUES.arena);
  await nextFrames(3);
  const s = stage.stats();
  assert(s.calls > 0 && s.calls < 150, "draw calls " + s.calls);
  stage.renderer.setAnimationLoop(null);
});
