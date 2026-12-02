/* ======================================================================
   Striv redesign: Schools page (/schools/).
   Rebuilds the page in the home page's style:
     - a photo banner with "Find your school" search and the school count
     - every school, A to Z, as a card with its logo in a ring of its color
     - search as you type, and letter buttons to jump through the list
   Reads the schools from the page itself (#channels-grid and #channels-list),
   so it works on striv.tv and in the demo. Uses school-colors.js for colors.
   ====================================================================== */
(function () {
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function slugOf(href) { return ((href || "").match(/channel\/([^\/?#]+)/) || [])[1]; }
  // The banner photo: the img/ folder next to this script (same photo as the home page)
  var IMG = (function () {
    var s = document.currentScript && document.currentScript.src;
    return s ? s.split("?")[0].replace(/[^\/]*$/, "img/") : "img/";
  })();

  function init() {
    var grid = $("#channels-grid.fullwidth");
    if (!grid || $("#sc-hero")) return;
    document.body.classList.add("sc-redesign");

    /* ---------- The schools, from the page ---------- */
    var full = {};
    $$("#channels-list a.searchable").forEach(function (a) { var s = slugOf(a.getAttribute("href")); if (s) full[s] = a.textContent.trim(); });
    var schools = $$(".channel a", grid).map(function (a) {
      var img = $("img", a), slug = slugOf(a.getAttribute("href"));
      var name = full[slug] || (($("h6", a) || {}).textContent || "").trim();
      var abbr = (window.STRIV_CHANNEL_ABBR || {})[slug] || (window.StrivColors && StrivColors.abbrFromName ? StrivColors.abbrFromName(name) : "");
      var c = window.StrivColors && abbr ? StrivColors.accent(abbr) : null;
      return { href: a.getAttribute("href"), name: name, logo: img ? (img.currentSrc || img.getAttribute("src")) : "", rgb: c ? c.ringRgb : "" };
    }).filter(function (s) { return s.name; });
    schools.sort(function (a, b) { return a.name.localeCompare(b.name, undefined, { sensitivity: "base" }); });

    /* ---------- Banner ---------- */
    var page = $(".pagetext.fullwidth") || grid.parentNode;
    var hero = document.createElement("section");
    hero.id = "sc-hero";
    hero.style.setProperty("--sc-photo", "url('" + IMG + "hero.jpg')");
    hero.innerHTML =
      '<p class="sc-eyebrow">Schools on Striv</p>' +
      "<h1>Find your school</h1>" +
      '<p class="sc-lede">Watch live games and replays from every school streaming on Striv, free.</p>' +
      '<div class="sc-search"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
        '<label for="sc-q" style="position:absolute;left:-9999px">Search for your school</label>' +
        '<input id="sc-q" type="search" placeholder="Search for your school..." autocomplete="off"></div>' +
      '<div class="sc-chips"><span><b>' + schools.length + "</b> schools</span><span>Free to watch</span><span>Live and on demand</span></div>";

    /* ---------- List ---------- */
    var list = document.createElement("section");
    list.id = "sc-list";
    var letters = [];
    schools.forEach(function (s) { var l = s.name.charAt(0).toUpperCase(); if (letters.indexOf(l) === -1) letters.push(l); });
    list.innerHTML =
      '<div class="sc-head"><h2>All schools</h2><span class="sc-count" id="sc-count"></span></div>' +
      '<div class="sc-letters" role="group" aria-label="Filter by first letter"><button type="button" data-l="" aria-pressed="true">All</button>' +
        letters.map(function (l) { return '<button type="button" data-l="' + esc(l) + '" aria-pressed="false">' + esc(l) + "</button>"; }).join("") + "</div>" +
      '<div class="sc-grid" id="sc-grid">' + schools.map(function (s, i) {
        return '<a class="sc-school" href="' + esc(s.href) + '" data-name="' + esc(s.name.toLowerCase()) + '" data-l="' + esc(s.name.charAt(0).toUpperCase()) + '"' +
          ' style="animation-delay:' + Math.min(i * 0.02, 0.4) + "s" + (s.rgb ? ";--school-rgb:" + s.rgb : "") + '">' +
          '<span class="sc-ring">' + (s.logo ? '<img src="' + esc(s.logo) + '" alt="" loading="lazy">' : "") + "</span>" +
          '<span class="sc-name">' + esc(s.name) + '</span><span class="sc-go">Watch &rarr;</span></a>';
      }).join("") + "</div>" +
      '<p class="sc-empty" id="sc-empty" hidden>No schools match. Check the spelling, or ask your school about streaming on Striv.</p>';

    page.insertBefore(list, page.firstChild);
    page.insertBefore(hero, page.firstChild);

    /* ---------- Search and letters ---------- */
    var q = $("#sc-q"), letter = "", cards = $$(".sc-school", list);
    function update() {
      var t = q.value.trim().toLowerCase(), shown = 0;
      cards.forEach(function (c) {
        var ok = (!t || c.getAttribute("data-name").indexOf(t) !== -1) && (!letter || c.getAttribute("data-l") === letter);
        c.hidden = !ok; if (ok) shown++;
      });
      $("#sc-count").textContent = shown === cards.length ? cards.length + " schools" : shown + " of " + cards.length + " schools";
      $("#sc-empty").hidden = shown !== 0;
    }
    q.addEventListener("input", function () {
      if (q.value.trim() && letter) { letter = ""; $$(".sc-letters button", list).forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-l") === "" ? "true" : "false"); }); }
      update();
    });
    q.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { var first = cards.filter(function (c) { return !c.hidden; })[0]; if (first) location.href = first.href; }
    });
    $$(".sc-letters button", list).forEach(function (b) {
      b.addEventListener("click", function () {
        letter = b.getAttribute("data-l");
        $$(".sc-letters button", list).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        q.value = "";
        update();
      });
    });
    update();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
