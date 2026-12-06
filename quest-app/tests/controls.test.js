import { test, assert, assertEqual } from "./harness.js";
import { controlButtons } from "../js/controls.js";
import { createPlayer } from "../js/player.js";
import { createStage } from "../js/scene.js";
import { testContainer } from "./scene.test.js";

test("control buttons for live, replay, paused and error", () => {
  assertEqual(controlButtons({ kind: "live", state: "playing" }), ["back", "pause", "volume", "size", "venue", "recenter", "exit"]);
  assertEqual(controlButtons({ kind: "vod", state: "playing" }), ["back", "pause", "rewind", "forward", "volume", "size", "venue", "recenter", "exit"]);
  assertEqual(controlButtons({ kind: "vod", state: "paused" }), ["back", "play", "rewind", "forward", "volume", "size", "venue", "recenter", "exit"]);
  assertEqual(controlButtons({ kind: "live", state: "error" }), ["back", "exit"]);
  assertEqual(controlButtons({ kind: "vod", state: "ended" }), ["back", "replay", "venue", "exit"]);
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
