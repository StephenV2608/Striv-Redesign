import { test, assert, assertEqual } from "./harness.js";
import { liveNow, myschools, lettersFor, schoolsFrom, schoolPage } from "../js/lobby-model.js";
import { createLobby } from "../js/lobby.js";
import { createStage } from "../js/scene.js";
import { testContainer, nextFrames } from "./scene.test.js";

const H = 3600000, NOW = Date.UTC(2026, 11, 6, 20, 0);
export const FEED = {
  generated: NOW, dacastAccount: "acct",
  schools: [
    { slug: "alma", name: "Alma Cardinals", logo: "", account: "acct", live: [{ id: "cam-a", label: "Gym" }, { id: "cam-a2", label: "Field" }],
      videos: [{ id: "v1", title: "VB vs Crete", sport: "Volleyball", thumb: "" }] },
    { slug: "crete", name: "Crete Cardinals", logo: "", account: "acct", live: [{ id: "cam-c", label: "Main Stream" }], videos: [] },
    { slug: "bergan", name: "Bergan Knights", logo: "", account: "acct", live: [], videos: [] }
  ],
  events: [
    { school: "crete", sport: "Football", title: "Alma at Crete", start: NOW + 2 * H },
    { school: "alma", sport: "Basketball", title: "Crete at Alma", start: NOW + 30 * H },
    { school: "bergan", sport: "Basketball", title: "Old game", start: NOW - 5 * H }
  ]
};

test("liveNow lists cameras on air and today's coming-up games", () => {
  const r = liveNow(FEED, { "cam-a": true }, NOW);
  assertEqual(r.live.map((x) => [x.school.slug, x.camera.id]), [["alma", "cam-a"]]);
  assertEqual(r.upcoming.map((e) => e.title), ["Alma at Crete"]);
});

test("myschools keeps feed order, only favorites", () => {
  assertEqual(myschools(FEED, ["crete", "alma", "gone"]).map((s) => s.slug), ["alma", "crete"]);
  assertEqual(myschools(FEED, []), []);
});

test("letters only for letters that have schools", () => {
  assertEqual(lettersFor(FEED.schools), ["A", "B", "C"]);
  assertEqual(schoolsFrom(FEED.schools, "C").map((s) => s.slug), ["crete"]);
});

test("schoolPage: cameras with live flags, replays, upcoming", () => {
  const p = schoolPage(FEED, "alma", { "cam-a2": true }, NOW);
  assertEqual(p.school.slug, "alma");
  assertEqual(p.cameras.map((c) => [c.id, c.live]), [["cam-a", false], ["cam-a2", true]]);
  assertEqual(p.replays.map((v) => v.id), ["v1"]);
  assertEqual(p.upcoming.map((e) => e.title), ["Crete at Alma"]);
  assertEqual(schoolPage(FEED, "nope", {}, NOW), null);
});

function fakeStore(over) {
  return Object.assign({ feed: null, status: "loading", liveIds: {}, fns: [], onChange(f) { this.fns.push(f); },
    emit(w) { this.fns.forEach((f) => f(w)); }, favorites: () => [], isFavorite: () => false, toggleFavorite() {},
    refresh() { this.refreshed = true; return Promise.resolve(); } }, over);
}

test("lobby shows an error with Retry when striv.tv can't be reached and nothing is saved", async () => {
  const stage = createStage(testContainer(), { flat: true });
  const store = fakeStore({ status: "error" });
  const lobby = createLobby(stage, null, { onPlay() {}, store });
  store.emit("status");
  assertEqual(lobby.view, "error");
  lobby.press("retry");
  assert(store.refreshed, "Retry re-reads striv.tv");
  stage.renderer.setAnimationLoop(null);
});

test("lobby: picking a live camera plays it", async () => {
  const stage = createStage(testContainer(), { flat: true });
  const store = fakeStore({ status: "ready", feed: FEED, liveIds: { "cam-c": true } });
  const played = [];
  const lobby = createLobby(stage, null, { onPlay: (r) => played.push(r), store, now: () => NOW });
  store.emit("feed");
  assertEqual(lobby.view, "live");
  lobby.press("live:crete:cam-c");
  assertEqual(played[0], { kind: "live", account: "acct", id: "cam-c", school: FEED.schools[1], sport: null, title: "Crete Cardinals · Main Stream" });
  lobby.press("school:alma");
  assertEqual(lobby.view, "school");
  lobby.press("vod:v1");
  assertEqual(played[1].kind, "vod");
  assertEqual(played[1].sport, "Volleyball");
  stage.renderer.setAnimationLoop(null);
});

test("the hidden lobby doesn't redraw during a game, and catches up when shown", () => {
  const stage = createStage(testContainer(), { flat: true });
  const store = fakeStore({ status: "ready", feed: FEED, liveIds: {} });
  const lobby = createLobby(stage, null, { onPlay() {}, store, now: () => NOW });
  lobby.show(false);
  const n = lobby.panel.drawCount;
  store.emit("live"); store.emit("feed");
  assertEqual(lobby.panel.drawCount, n);
  lobby.show(true);
  assertEqual(lobby.panel.drawCount, n + 1);
  stage.renderer.setAnimationLoop(null);
});
