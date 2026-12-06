// Entry point: start page, then the VR (or ?flat=1 test) stage.
import { createStage, placeVenue } from "./scene.js";
import { buildVenue, defaultBrand } from "./venues/index.js";
import { VENUES } from "./venue-specs.js";
import { getBrand } from "./branding.js";

const qp = Object.fromEntries(new URLSearchParams(location.search));
const button = document.getElementById("enter-vr");

async function vrSupported() {
  try { return !!(navigator.xr && await navigator.xr.isSessionSupported("immersive-vr")); } catch { return false; }
}

async function boot(flat) {
  const stage = createStage(document.getElementById("stage"), { flat });
  const id = VENUES[qp.venue] ? qp.venue : "arena";
  const brand = qp.school
    ? await getBrand({ slug: qp.school, name: qp.school.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()), logo: "" })
    : defaultBrand;
  placeVenue(stage, buildVenue(id, brand, { yardNumbers: id === "football" }), VENUES[id]);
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
      stage = stage || await boot(false);
      document.body.classList.add("in-vr");
      try { await stage.enterVR(); } catch (e) { console.error(e); }
    });
  });
}
