/* Striv clean preview: small interactions only (no animations). */
(function () {
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  // Mobile site menu
  var menuBtn = $(".menu-btn"), nav = $(".site-nav");
  if (menuBtn && nav) menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });

  // Home: find your school
  var input = $("#find-school"), results = $("#find-results");
  if (input && results) {
    var schools = $$(".schools .school").map(function (a) {
      return { name: a.textContent.trim(), href: a.getAttribute("href"), logo: ($("img", a) || {}).src || "" };
    });
    function show() {
      var q = input.value.trim().toLowerCase();
      if (!q) { results.classList.remove("open"); results.innerHTML = ""; return; }
      var hits = schools.filter(function (s) { return s.name.toLowerCase().indexOf(q) !== -1; }).slice(0, 6);
      results.innerHTML = hits.length
        ? hits.map(function (s) { return '<a href="' + s.href + '"><img src="' + s.logo + '" alt="">' + s.name + "</a>"; }).join("")
        : '<a href="#schools">No school found. See all schools</a>';
      results.classList.add("open");
    }
    input.addEventListener("input", show);
    $(".hero-search").addEventListener("submit", function (e) {
      e.preventDefault();
      var first = $("a", results);
      if (first) location.href = first.getAttribute("href");
    });
  }

  // School page: switch between live streams
  $$(".streams button").forEach(function (b) {
    b.addEventListener("click", function () {
      $$(".streams button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      var t = $(".player .screen h3"); if (t) t.textContent = b.getAttribute("data-name");
    });
  });

  // Dashboard: account menu
  var acct = $(".account > button"), menu = $(".account .menu");
  if (acct && menu) {
    acct.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = menu.classList.toggle("open");
      acct.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (e) { if (!menu.contains(e.target)) { menu.classList.remove("open"); acct.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") menu.classList.remove("open"); });
  }

  // Dashboard: sidebar on phones
  var side = $(".dash-side"), sideBtn = $(".dash-menu-btn");
  if (side && sideBtn) {
    sideBtn.addEventListener("click", function (e) { e.stopPropagation(); side.classList.toggle("open"); });
    document.addEventListener("click", function (e) { if (side.classList.contains("open") && !side.contains(e.target)) side.classList.remove("open"); });
  }
})();
