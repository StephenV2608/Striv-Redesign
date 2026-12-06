import { test, assert, assertEqual } from "./harness.js";
import { createPanel, hitTest } from "../js/ui-panel.js";

test("hitTest: inside, outside, overlap (last drawn wins)", () => {
  const rects = [{ id: "a", x: 0, y: 0, w: 100, h: 50 }, { id: "b", x: 50, y: 0, w: 100, h: 50 }];
  assertEqual(hitTest(rects, 10, 10), "a");
  assertEqual(hitTest(rects, 75, 10), "b");
  assertEqual(hitTest(rects, 300, 10), null);
});

function fakePointer() { return { h: null, register(m, h) { this.h = h; }, unregister() {} }; }
// uv for canvas point (x, y) on a w x h canvas
const uvAt = (x, y, w, h) => ({ x: x / w, y: 1 - y / h });

test("buttons fire; hover redraws at most once per frame, only when it changes", async () => {
  const pointer = fakePointer();
  const panel = createPanel({ width_m: 2, height_m: 1, px: [1000, 500], curved: true, pointer });
  const pressed = [];
  panel.onButton((id) => pressed.push(id));
  panel.setView((ctx, ui) => {
    ui.button("one", { x: 0, y: 0, w: 400, h: 200 }, "One");
    ui.button("two", { x: 500, y: 0, w: 400, h: 200 }, "Two");
  });
  const base = panel.drawCount;
  pointer.h.onHover(uvAt(100, 100, 1000, 500), null, "L");
  pointer.h.onHover(uvAt(110, 100, 1000, 500), null, "L");
  panel.flush();
  assertEqual(panel.drawCount, base + 1, "one redraw for entering 'one'");
  panel.flush();
  assertEqual(panel.drawCount, base + 1, "nothing changed, no redraw");
  pointer.h.onHover(uvAt(600, 100, 1000, 500), null, "L");
  panel.flush();
  assertEqual(panel.drawCount, base + 2, "redraw for moving to 'two'");
  pointer.h.onLeave("L");
  panel.flush();
  assertEqual(panel.drawCount, base + 3, "redraw on leave");
  pointer.h.onSelect(uvAt(650, 50, 1000, 500));
  pointer.h.onSelect(uvAt(450, 50, 1000, 500));   // the gap between buttons
  assertEqual(pressed, ["two"]);
});

test("two pointers resting on different buttons don't redraw every frame", () => {
  const pointer = fakePointer();
  const panel = createPanel({ width_m: 2, height_m: 1, px: [1000, 500], curved: true, pointer });
  panel.setView((ctx, ui) => {
    ui.button("one", { x: 0, y: 0, w: 400, h: 200 }, "One");
    ui.button("two", { x: 500, y: 0, w: 400, h: 200 }, "Two");
  });
  for (let f = 0; f < 3; f++) {   // frame 0 settles, frames 1-2 must be quiet
    pointer.h.onHover(uvAt(100, 100, 1000, 500), null, "left");
    pointer.h.onHover(uvAt(600, 100, 1000, 500), null, "right");
    panel.flush();
  }
  const settled = panel.drawCount;
  for (let f = 0; f < 10; f++) {
    pointer.h.onHover(uvAt(100, 100, 1000, 500), null, "left");
    pointer.h.onHover(uvAt(600, 100, 1000, 500), null, "right");
    panel.flush();
  }
  assertEqual(panel.drawCount, settled);
  assert(panel.isHovered("one") && panel.isHovered("two"), "both buttons highlighted");
});

test("an image that isn't CORS-clean never breaks the panel", async () => {
  const html = await (await fetch("https://striv.tv/channel/alma/")).text();
  const src = /<meta property="og:image" content="([^"]+)"/.exec(html)[1];
  const img = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(i); i.src = src; });
  assert(img.naturalWidth > 0, "test image loaded (without CORS)");
  const panel = createPanel({ width_m: 2, height_m: 1, px: [400, 200], curved: false, pointer: fakePointer() });
  panel.setView((ctx, ui) => ui.image(img, { x: 0, y: 0, w: 100, h: 100 }, "AL"));
  panel.canvas.toDataURL();   // throws if the canvas was tainted
});
