// Entry point: start page, then the VR (or ?flat=1 test) stage with the lobby.
import { createStage, placeVenue } from "./scene.js";
import { buildVenue, defaultBrand } from "./venues/index.js";
import { VENUES } from "./venue-specs.js";
import { getBrand } from "./branding.js";
import { createPointer } from "./xr-input.js";
import { createLobby } from "./lobby.js";
import { createPlayer } from "./player.js";
import { createControls } from "./controls.js";
import { venueOptions, sportForLive } from "./pick-venue.js";

const qp = Object.fromEntries(new URLSearchParams(location.search));
const button = document.getElementById("enter-vr");
const Striv = window.Striv;

// ?fakelive=alma,crete shows those schools' first camera as live (for testing).
Striv.debug = {
  fakeLive(feed, live) {
    if (!qp.fakelive) return;
    const want = qp.fakelive.split(",");
    feed.schools.forEach((s) => { if (want.includes(s.slug) && s.live[0]) live[s.live[0].id] = true; });
  }
};

async function vrSupported() {
  try { return !!(navigator.xr && await navigator.xr.isSessionSupported("immersive-vr")); } catch { return false; }
}

const OVERRIDES_KEY = "striv-vr-venues";
const overrides = () => { try { return JSON.parse(localStorage.getItem(OVERRIDES_KEY) || "{}"); } catch { return {}; } };

async function boot(flat) {
  const stage = createStage(document.getElementById("stage"), { flat });
  const pointer = createPointer(stage);
  const player = createPlayer(stage);
  const app = { stage, pointer, player, venue: "arena", brand: defaultBrand, yardNumbers: false, watching: null };

  function showVenue(id, brand, yardNumbers) {
    app.venue = id; app.brand = brand; app.yardNumbers = yardNumbers;
    const group = buildVenue(id, brand, { yardNumbers });
    player.screenMesh.removeFromParent();   // keep the screen: placeVenue disposes the old venue
    placeVenue(stage, group, VENUES[id]);
    if (app.watching) player.attach(group.userData.screenAnchor, VENUES[id]);
  }

  async function watch(req) {
    const sport = req.sport || (req.kind === "live" ? sportForLive(req.school.slug, (Striv.store.feed || {}).events, Date.now()) : null);
    const picked = venueOptions(sport);
    const override = overrides()[req.school.slug];
    const id = VENUES[qp.venue] ? qp.venue : VENUES[override] ? override : picked.venue;
    app.watching = req;
    lobby.show(false);
    showVenue(id, await getBrand(req.school), id === "football" && (picked.venue !== "football" || picked.yardNumbers || !!override));
    controls.show();
    player.play(req);
  }

  function backToLobby() {
    app.watching = null;
    player.stop();
    player.screenMesh.removeFromParent();
    controls.hide();
    showVenue("arena", defaultBrand, false);
    lobby.show(true);
  }

  function changeVenue(id) {
    if (!app.watching) return;
    const all = overrides();
    all[app.watching.school.slug] = id;
    try { localStorage.setItem(OVERRIDES_KEY, JSON.stringify(all)); } catch { /* ignore */ }
    showVenue(id, app.brand, id === "football");
  }

  const exitVR = () => { const s = stage.renderer.xr.getSession(); if (s) s.end(); };
  const lobby = createLobby(stage, pointer, { onPlay: watch, onExit: exitVR });
  const controls = createControls(stage, pointer, player, {
    onBack: backToLobby, onChangeVenue: changeVenue, onExit: exitVR, onRecenter: () => stage.recenter(), venue: () => app.venue
  });
  stage.onSessionEnd = () => player.pause();
  Object.assign(app, { lobby, controls, watch, backToLobby, changeVenue });

  // Test helpers: ?venue= (show a venue), ?school= (open a school page), ?play=<camera or replay id>.
  const id = VENUES[qp.venue] ? qp.venue : "arena";
  const brand = qp.school
    ? await getBrand({ slug: qp.school, name: qp.school.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()), logo: "" })
    : defaultBrand;
  showVenue(id, brand, id === "football");
  if (qp.venue && !qp.play) lobby.show(false);
  if (qp.school && !qp.venue) lobby.press("school:" + qp.school);
  if (qp.play) {
    Striv.store.onChange(function once() {
      if (app.watching || !Striv.store.feed) return;
      for (const s of Striv.store.feed.schools) {
        const cam = s.live.find((c) => c.id === qp.play), vod = s.videos.find((v) => v.id === qp.play);
        if (cam) return watch({ kind: "live", account: s.account, id: cam.id, school: s, sport: null, title: s.name });
        if (vod) return watch({ kind: "vod", account: s.account, id: vod.id, school: s, sport: vod.sport, title: vod.title });
      }
    });
  }
  Striv.store.start();
  window.__app = app;
  return app;
}

if (qp.flat) {
  document.body.classList.add("flat");
  boot(true);
} else {
  vrSupported().then((ok) => {
    if (!ok) { button.hidden = true; document.getElementById("no-vr").hidden = false; return; }
    button.disabled = false;
    let app = null;
    button.addEventListener("click", async () => {
      app = app || await boot(false);
      document.body.classList.add("in-vr");
      try { await app.stage.enterVR(); } catch (e) { console.error(e); }
    });
  });
}
