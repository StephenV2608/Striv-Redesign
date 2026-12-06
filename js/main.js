// Entry point: start page, then the VR (or ?flat=1 test) stage with the lobby.
import { createStage, placeVenue } from "./scene.js";
import { buildVenue, defaultBrand } from "./venues/index.js";
import { VENUES } from "./venue-specs.js";
import { getBrand } from "./branding.js";
import { createPointer } from "./xr-input.js";
import { createLobby } from "./lobby.js";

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

async function boot(flat) {
  const stage = createStage(document.getElementById("stage"), { flat });
  const pointer = createPointer(stage);
  const app = { stage, pointer };
  const id = VENUES[qp.venue] ? qp.venue : "arena";
  const brand = qp.school
    ? await getBrand({ slug: qp.school, name: qp.school.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()), logo: "" })
    : defaultBrand;
  placeVenue(stage, buildVenue(id, brand, { yardNumbers: id === "football" }), VENUES[id]);

  app.lobby = createLobby(stage, pointer, {
    onPlay: (req) => console.log("play", req),
    onExit: () => { const s = stage.renderer.xr.getSession(); if (s) s.end(); }
  });
  if (qp.school && !qp.venue) app.lobby.press("school:" + qp.school);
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
