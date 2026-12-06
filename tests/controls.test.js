import { test, assert, assertEqual } from "./harness.js";
import { controlButtons } from "../js/controls.js";
import { createPlayer, createStallWatch } from "../js/player.js";
import { createStage } from "../js/scene.js";
import { testContainer } from "./scene.test.js";

test("control buttons for live, replay, paused and error", () => {
  assertEqual(controlButtons({ kind: "live", state: "playing" }), ["back", "pause", "volume", "size", "venue", "recenter", "exit"]);
  assertEqual(controlButtons({ kind: "vod", state: "playing" }), ["back", "pause", "rewind", "forward", "volume", "size", "venue", "recenter", "exit"]);
  assertEqual(controlButtons({ kind: "vod", state: "paused" }), ["back", "play", "rewind", "forward", "volume", "size", "venue", "recenter", "exit"]);
  assertEqual(controlButtons({ kind: "live", state: "error" }), ["back", "exit"]);
  assertEqual(controlButtons({ kind: "vod", state: "ended" }), ["back", "replay", "venue", "exit"]);
  assertEqual(controlButtons({ kind: "live", state: "ended" }), ["back", "tryagain", "venue", "exit"]);
});

const waitFor = async (fn, ms = 3000) => { const t = Date.now(); while (!fn() && Date.now() - t < ms) await new Promise((r) => setTimeout(r, 20)); };

test("a live game that isn't on air ends in an error with Striv's message", async () => {
  const stage = createStage(testContainer(), { flat: true });
  const player = createPlayer(stage, { resolve: () => Promise.resolve({ ok: false, message: window.Striv.NOT_LIVE }) });
  const states = [];
  player.onState((s) => states.push(s));
  player.play({ kind: "live", account: "a", id: "x", school: { slug: "alma" }, sport: null, title: "t" });
  await waitFor(() => player.state === "error");
  assertEqual(player.state, "error");
  assertEqual(player.message, window.Striv.NOT_LIVE);
  assertEqual(states[0], "loading");
  player.stop();
  stage.renderer.setAnimationLoop(null);
});

test("screen sizes scale the screen and are remembered", async () => {
  const stage = createStage(testContainer(), { flat: true });
  const player = createPlayer(stage, { resolve: () => new Promise(() => {}) });
  player.setSize("huge");
  assertEqual(player.screenMesh.scale.x, 2.2);
  assertEqual(localStorage.getItem("striv-vr-screen-size"), "huge");
  player.setSize("normal");
  assertEqual(player.screenMesh.scale.x, 1);
  stage.renderer.setAnimationLoop(null);
});

test("a live stream that keeps failing while 'on air' stops retrying and shows a message", async () => {
  const stage = createStage(testContainer(), { flat: true });
  let resolves = 0;
  const player = createPlayer(stage, {
    resolve: () => { resolves++; return Promise.resolve({ ok: true, url: "about:blank" }); },
    isOnAir: () => Promise.resolve(true), retryDelayMs: 5, useHlsJs: false
  });
  player.play({ kind: "live", account: "a", id: "x", school: { slug: "alma" }, sport: null, title: "t" });
  for (let i = 0; i < 20 && player.state !== "error"; i++) { player._failed(); await new Promise((r) => setTimeout(r, 30)); }
  assertEqual(player.state, "error");
  assertEqual(player.message, window.Striv.UNAVAILABLE);
  assert(resolves <= 4, "tried at most 1 + 3 times, got " + resolves);
  player.stop();
  stage.renderer.setAnimationLoop(null);
});

test("stall watch: a playing video whose time stops moving for 15 s is stalled", () => {
  const w = createStallWatch(15000);
  assertEqual(w.update({ playing: true, time: 1, now: 0 }), false);
  assertEqual(w.update({ playing: true, time: 2, now: 5000 }), false);
  assertEqual(w.update({ playing: true, time: 2, now: 19000 }), false);
  assertEqual(w.update({ playing: true, time: 2, now: 20500 }), true);
  assertEqual(w.update({ playing: false, time: 2, now: 60000 }), false, "paused is never stalled");
  assertEqual(w.update({ playing: true, time: 2, now: 61000 }), false, "the clock restarts after a pause");
});
