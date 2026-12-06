// Entry point: start page, then the VR (or ?flat=1 test) stage.
const qp = Object.fromEntries(new URLSearchParams(location.search));
const button = document.getElementById("enter-vr");

async function vrSupported() {
  try { return !!(navigator.xr && await navigator.xr.isSessionSupported("immersive-vr")); } catch { return false; }
}

if (!qp.flat) {
  vrSupported().then((ok) => {
    if (ok) button.disabled = false;
    else { button.hidden = true; document.getElementById("no-vr").hidden = false; }
  });
}
