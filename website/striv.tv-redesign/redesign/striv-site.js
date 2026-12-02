/* Striv redesign: shared site script (every page).
   On dashboard pages only: adds the BroadcastOps button, and on the login
   screen a link to preview the new signed-in dashboard (dashboard/app.html).
   (The signed-in dashboard has its own BroadcastOps button in its sidebar.) */
(function () {
  // Bundled images: the img/ folder next to this script (works in the downloaded
  // site, the Striv 2026 theme and the Striv Redesign plugin).
  var IMG = (function () {
    var s = document.currentScript && document.currentScript.src;
    return s ? s.split("?")[0].replace(/[^\/]*$/, "img/") : "img/";
  })();
  function init() {
    var onDashboard = /\/dashboard(\/|$)/.test(location.pathname);
    if (onDashboard && !document.getElementById('st-bops') && !document.getElementById('bops-btn')) {
      var b = document.createElement('a');
      b.id = 'st-bops';
      b.href = 'https://www.broadcast-ops.com/';
      b.target = '_blank';
      b.rel = 'noopener';
      b.innerHTML = '<img src="' + IMG + 'broadcastops-logo.png" alt=""><span>BroadcastOps</span>';
      document.body.appendChild(b);
    }
    // Preview link only in the downloaded copy of the site and the demo theme
    // (dashboard/app.html isn't on striv.tv)
    var isLocalCopy = (/\.html$/.test(location.pathname) || !!window.STRIV_DEMO) && !window.STRIV_DEMO_LOGIN;
    var login = document.querySelector('#dash-login .center-parent');
    if (isLocalCopy && login && !document.getElementById('st-preview-link')) {
      var p = document.createElement('a');
      p.id = 'st-preview-link';
      p.href = (window.STRIV_REDESIGN && STRIV_REDESIGN.urls && STRIV_REDESIGN.urls.dashboardApp) || 'app.html';
      p.textContent = 'Preview the new dashboard →';
      login.appendChild(p);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* School logos: many logo files have uneven empty space around the art, so the art
   sits off-centre (or small) in its circle. Crop each logo to its art, then centre it.
   Only images this browser is allowed to read (same site, or a site that permits it);
   any other logo is left exactly as it was. */
(function () {
  var SEL = ".sc-ring img, .hm-ring img, #ch-hero h1.channel .logo img, .hm-team img, #ch-side .upcoming-event .school img";
  function crop(src, done) {
    var im = new Image();
    if (new URL(src, location.href).origin !== location.origin) im.crossOrigin = "anonymous";
    im.onload = function () {
      try {
        var w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, 320 / Math.max(w, h));
        var cw = Math.max(1, Math.round(w * k)), ch = Math.max(1, Math.round(h * k));
        var c = document.createElement("canvas"); c.width = cw; c.height = ch;
        var x = c.getContext("2d"); x.drawImage(im, 0, 0, cw, ch);
        var d = x.getImageData(0, 0, cw, ch).data, x0 = cw, y0 = ch, x1 = -1, y1 = -1;
        for (var y = 0; y < ch; y++) for (var i = 0; i < cw; i++) {
          if (d[(y * cw + i) * 4 + 3] > 24) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        }
        if (x1 < 0) return done(null);                                   // nothing to see
        var bw = x1 - x0 + 1, bh = y1 - y0 + 1;
        if (bw > cw * 0.97 && bh > ch * 0.97) return done(null);         // no empty space (or a solid background)
        var side = Math.max(bw, bh), pad = Math.round(side * 0.03);
        var out = document.createElement("canvas"); out.width = out.height = side + pad * 2;
        out.getContext("2d").drawImage(c, x0, y0, bw, bh, pad + (side - bw) / 2, pad + (side - bh) / 2, bw, bh);
        done(out.toDataURL("image/png"));
      } catch (e) { done(null); }                                        // not allowed to read it
    };
    im.onerror = function () { done(null); };
    im.src = src;
  }
  function fit(img) {
    if (img.getAttribute("data-fit")) return;
    var src = img.currentSrc || img.getAttribute("src");
    if (!src || /^data:/.test(src)) return;
    img.setAttribute("data-fit", "1");
    crop(src, function (url) { if (url) { img.removeAttribute("srcset"); img.src = url; } });
  }
  function scan() { Array.prototype.forEach.call(document.querySelectorAll(SEL), fit); }
  var t;
  function soon() { clearTimeout(t); t = setTimeout(scan, 120); }
  function start() {
    scan();
    if (window.MutationObserver) new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* Show the page once every page script has built the new layout (they all run when
   the page finishes loading; this waits until just after them). See striv-site.css. */
(function () {
  function ready() { document.documentElement.classList.add("st-ready"); }
  function after() { setTimeout(function () { (window.requestAnimationFrame || setTimeout)(ready); }, 0); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", after);
  else after();
  setTimeout(ready, 2500);   // never leave a page hidden
})();
