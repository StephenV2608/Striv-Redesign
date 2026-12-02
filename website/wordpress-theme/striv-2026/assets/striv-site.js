/* Striv redesign: shared site script (every page).
   On dashboard pages only: adds the BroadcastOps button, and on the login
   screen a link to preview the new signed-in dashboard (dashboard/app.html).
   (The signed-in dashboard has its own BroadcastOps button in its sidebar.) */
(function () {
  function init() {
    var onDashboard = /\/dashboard(\/|$)/.test(location.pathname);
    if (onDashboard && !document.getElementById('st-bops') && !document.getElementById('bops-btn')) {
      var b = document.createElement('a');
      b.id = 'st-bops';
      b.href = 'https://www.broadcast-ops.com/';
      b.target = '_blank';
      b.rel = 'noopener';
      b.innerHTML = '<img src="https://broadcast-ops.com/favicon.ico" alt=""><span>BroadcastOps</span>';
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

/* Show the page once every page script has built the new layout (they all run when
   the page finishes loading; this waits until just after them). See striv-site.css. */
(function () {
  function ready() { document.documentElement.classList.add("st-ready"); }
  function after() { setTimeout(function () { (window.requestAnimationFrame || setTimeout)(ready); }, 0); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", after);
  else after();
  setTimeout(ready, 2500);   // never leave a page hidden
})();
