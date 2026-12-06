import { test, assert, assertEqual } from "./harness.js";
import { createStage, placeVenue } from "../js/scene.js";
import { buildVenue, defaultBrand } from "../js/venues/index.js";
import { VENUES } from "../js/venue-specs.js";
import { testContainer, nextFrames } from "./scene.test.js";

function named(g, name) { const out = []; g.traverse((o) => { if (o.name === name) out.push(o); }); return out; }

let stage = null;
for (const id of ["basketball", "volleyball", "football", "arena"]) {
  test(id + " builds under budget with a screen anchor and small textures", async () => {
    stage = stage || createStage(testContainer(), { flat: true });
    const g = buildVenue(id, defaultBrand, { yardNumbers: id === "football" });
    assert(g.userData.screenAnchor && g.userData.screenAnchor.isObject3D, "screenAnchor");
    placeVenue(stage, g, VENUES[id]);
    await nextFrames(3);
    const s = stage.stats();
    assert(s.calls > 0 && s.calls < 150, id + " draw calls " + s.calls);
    g.traverse((o) => {
      const m = o.material && o.material.map;
      if (m && m.image && m.image.width) assert(m.image.width <= 2048 && m.image.height <= 2048, id + " texture too big");
    });
  });
}

test("fixtures: net, two hoops, two goalposts", () => {
  assertEqual(named(buildVenue("volleyball", defaultBrand), "net").length, 1);
  assertEqual(named(buildVenue("basketball", defaultBrand), "hoop").length, 2);
  assertEqual(named(buildVenue("football", defaultBrand, { yardNumbers: true }), "goalpost").length, 2);
});
