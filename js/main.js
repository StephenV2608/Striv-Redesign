// Entry point: start page, then the VR (or ?flat=1 test) stage.
import { createStage, placeVenue } from "./scene.js";
import { buildArena } from "./venues/arena.js";
import { defaultBrand } from "./venues/common.js";
import { VENUES } from "./venue-specs.js";

const qp = Object.fromEntries(new URLSearchParams(location.search));
const button = document.getElementById("enter-vr");

async function vrSupported() {
  try { return !!(navigator.xr && await navigator.xr.isSessionSupported("immersive-vr")); } catch { return false; }
}

function boot(flat) {
  const stage = createStage(document.getElementById("stage"), { flat });
  const id = VENUES[qp.venue] ? qp.venue : "arena";
  placeVenue(stage, buildArena(VENUES[id], defaultBrand), VENUES[id]);
  return stage;
}

if (qp.flat) {
  document.body.classList.add("flat");
  boot(true);
} else {
  vrSupported().then((ok) => {
    if (!ok) { button.hidden = true; document.getElementById("no-vr").hidden = false; return; }
    button.disabled = false;
    let stage = null;
    button.addEventListener("click", async () => {
      stage = stage || boot(false);
      document.body.classList.add("in-vr");
      try { await stage.enterVR(); } catch (e) { console.error(e); }
    });
  });
}
