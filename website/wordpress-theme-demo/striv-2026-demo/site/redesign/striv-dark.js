/* Striv dark mode: the sun / moon button, and following the device setting.

   - With no choice saved, the page follows the device (and changes with it live).
   - The button flips light <-> dark and remembers it in this browser (localStorage
     "srd-theme"). Choosing the same as the device clears the saved choice, so the
     page goes back to following the device.
   - Button spots: next to "Dashboard" in the site's top bar, next to the menu button
     on phones, in the school dashboard's top bar, and in the demo dashboard's top bar. */
(function () {
  var KEY = "srd-theme";
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var buttons = [];

  function deviceDark() { return !!(media && media.matches); }
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) {} }
  function isDark() { return root.getAttribute("data-srd-theme") === "dark"; }

  var MOON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var SUN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.2M12 19.8V22M4.2 4.2l1.6 1.6M18.2 18.2l1.6 1.6M2 12h2.2M19.8 12H22M4.2 19.8l1.6-1.6M18.2 5.8l1.6-1.6"/></svg>';

  function paint() {
    var dark = isDark();
    buttons.forEach(function (b) {
      b.innerHTML = dark ? SUN : MOON;
      b.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      b.title = dark ? "Light mode" : "Dark mode";
      b.setAttribute("aria-pressed", dark ? "true" : "false");
    });
  }
  function apply(dark) {
    root.setAttribute("data-srd-theme", dark ? "dark" : "light");
    paint();
    frames();
  }

  // Forms that draw inside their own frame (HubSpot's form on Support): dark rules copied in
  var FRAME_RULES = [
    'html[data-srd-theme="dark"] body { color: #ececf1 !important; }',
    'html[data-srd-theme="dark"] h1, html[data-srd-theme="dark"] h2, html[data-srd-theme="dark"] h3, html[data-srd-theme="dark"] .hs-richtext, html[data-srd-theme="dark"] .hs-richtext * { color: #ececf1 !important; }',
    'html[data-srd-theme="dark"] label, html[data-srd-theme="dark"] legend, html[data-srd-theme="dark"] .hs-form-field > label span { color: #c9c9d6 !important; }',
    'html[data-srd-theme="dark"] .hs-input, html[data-srd-theme="dark"] input, html[data-srd-theme="dark"] select, html[data-srd-theme="dark"] textarea { background-color: #23242e !important; color: #ececf1 !important; border-color: rgba(255,255,255,.14) !important; }',
    'html[data-srd-theme="dark"] ::placeholder { color: #8a8a9c !important; }',
    'html[data-srd-theme="dark"] .hs-button.primary { background: #f98315 !important; border-color: #f98315 !important; color: #fff !important; }',
    'html[data-srd-theme="dark"] .hs-error-msg, html[data-srd-theme="dark"] .hs-error-msgs label { color: #ff7a85 !important; }'
  ].join("\n");
  function frames() {
    var list = document.querySelectorAll("iframe.hs-form-iframe");
    if (!list.length) return;
    Array.prototype.forEach.call(list, function (f) {
      var d; try { d = f.contentDocument; } catch (e) { return; }
      if (!d || !d.documentElement) return;
      d.documentElement.setAttribute("data-srd-theme", isDark() ? "dark" : "light");
      if (!d.getElementById("srd-dark-frame") && d.head) {
        var st = d.createElement("style"); st.id = "srd-dark-frame"; st.textContent = FRAME_RULES; d.head.appendChild(st);
      }
    });
  }
  function toggle() {
    var dark = !isDark();
    save(dark === deviceDark() ? null : (dark ? "dark" : "light"));
    root.classList.add("srd-theme-switching");                 // smooth color change, only while switching
    apply(dark);
    setTimeout(function () { root.classList.remove("srd-theme-switching"); }, 400);
  }
  function makeButton(extra) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "srd-theme-btn" + (extra ? " " + extra : "");
    b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); toggle(); });
    buttons.push(b);
    return b;
  }

  function init() {
    if (!root.hasAttribute("data-srd-theme")) apply(saved() ? saved() === "dark" : deviceDark());

    // School dashboard top bar (before the upload / bell / school icons)
    var icons = document.querySelector("#title-area .dash-iconset");
    // The demo dashboard (strivrefreshed): its own top bar, before the upload button
    var appIcon = !icons && (document.querySelector('.topbar > .icon-btn[data-go="upload-widget"]') || document.querySelector(".topbar > .spacer ~ .icon-btn"));
    if (appIcon) {
      var appBtn = makeButton("icon-btn glass srd-theme-app");
      appBtn.classList.remove("srd-theme-btn");            // looks like the bar's other icon buttons
      appIcon.parentNode.insertBefore(appBtn, appIcon);
    } else if (icons) {
      var dashBtn = makeButton("srd-theme-dash");
      icons.insertBefore(dashBtn, icons.firstChild);
      // Same size as the upload / bell buttons next to it
      var twin = icons.querySelector(".dashicon:not(.schoollogo)");
      var fit = function () {
        if (!twin || !twin.offsetWidth) return;
        dashBtn.style.width = twin.offsetWidth + "px"; dashBtn.style.height = twin.offsetHeight + "px";
      };
      fit(); window.addEventListener("resize", fit); setTimeout(fit, 1500);
    } else {
      // Site top bar: next to the orange "Dashboard" button, and a phone copy next to the menu button
      var login = document.querySelector("#menu-primary-navigation .schoollogin-btn");
      if (login) {
        var li = document.createElement("li");
        li.className = "menu-item srd-theme-li";
        li.appendChild(makeButton());
        login.parentNode.insertBefore(li, login);
      }
      var header = document.querySelector("#header-container #header");
      if (header) header.appendChild(makeButton("srd-theme-phone"));
      if (!login && !header) document.body.appendChild(makeButton("srd-theme-float"));
    }
    paint();

    // HubSpot adds its form frame after the page loads: style it when it appears
    if (window.MutationObserver) {
      new MutationObserver(function (list) {
        list.forEach(function (m) {
          Array.prototype.forEach.call(m.addedNodes, function (n) {
            if (n.nodeType !== 1) return;
            var fs = n.matches && n.matches("iframe.hs-form-iframe") ? [n] : (n.querySelectorAll ? n.querySelectorAll("iframe.hs-form-iframe") : []);
            Array.prototype.forEach.call(fs, function (f) { f.addEventListener("load", frames); });
            if (fs.length) setTimeout(frames, 50);
          });
        });
      }).observe(document.body, { childList: true, subtree: true });
    }
    frames(); setTimeout(frames, 1200); setTimeout(frames, 3500);   // HubSpot may rewrite its frame while loading

    // Follow the device while there's no saved choice
    if (media) {
      var onChange = function () { if (!saved()) apply(deviceDark()); };
      if (media.addEventListener) media.addEventListener("change", onChange); else if (media.addListener) media.addListener(onChange);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
