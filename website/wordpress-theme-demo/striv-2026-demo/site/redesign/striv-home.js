/* ======================================================================
   Striv redesign: home page.
   Rearranges the existing striv.tv home page into:
     - hero (headline, intro, stats, school search, floating school logos)
     - "Coming up" matchup cards (from the events ticker)
     - school cards with school-color rings (filtered by the search)
     - education, partners, app download and closing banner (restyled)
   Uses school-colors.js for the school colors.
   ====================================================================== */
(function () {
  // Bundled images: the img/ folder next to this script (works in the downloaded
  // site, the Striv 2026 theme and the Striv Redesign plugin).
  var IMG = (function () {
    var s = document.currentScript && document.currentScript.src;
    return s ? s.split("?")[0].replace(/[^\/]*$/, "img/") : "img/";
  })();
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  var LOGO = "https://striv.tv/wp-content/uploads/school-logos/Logo-";
  // Page links: the WordPress plugin passes the real addresses (STRIV_REDESIGN.urls);
  // the downloaded copy of the site uses its local file names.
  var URLS = (window.STRIV_REDESIGN && STRIV_REDESIGN.urls) ||
             { schools: "schools/index.html", schedule: "upcoming-events/index.html" };

  function color(abbr) { return window.StrivColors ? StrivColors.accent(abbr) : null; }
  function slugOf(href) { return ((href || "").match(/channel\/([^\/]+)/) || [])[1]; }

  function init() {
    var content = $("#content");
    var intro = $("#intro-video");
    if (!intro || $("#hm-hero")) return;
    document.body.classList.add("hm-redesign");

    /* ---------- Data from the existing page ---------- */
    var schools = $$("#channels-grid .channel a").map(function (a) {
      var img = $("img", a), name = ($("h6", a) || {}).textContent || "";
      var slug = slugOf(a.getAttribute("href"));
      var full = $$("#channels-list a.searchable").filter(function (x) { return slugOf(x.getAttribute("href")) === slug; })[0];
      return { href: a.getAttribute("href"), logo: img ? (img.currentSrc || img.getAttribute("src")) : "",
               name: name.trim(), full: full ? full.textContent.trim() : name.trim(),
               abbr: (window.STRIV_CHANNEL_ABBR || {})[slug] };
    });
    var events = $$("#events-slider .event-detail").map(function (a) {
      var t = function (c) { return (($("." + c, a) || {}).textContent || "").trim(); };
      var sport = ($(".eventtype img", a) || {}).title || "";
      return { href: a.getAttribute("href"), away: t("school1"), home: t("school2"),
               when: t("datetime"), gender: t("gender"), sport: sport,
               icon: ($(".eventtype img", a) || {}).getAttribute ? $(".eventtype img", a).getAttribute("src") : "" };
    });
    var headline = ($("h2", intro) || {}).textContent || "Broadcast your high school events";
    var eyebrow = ($("h1", intro) || {}).textContent || "Education-Based Live Streaming";
    var introText = ($("#channels-grid-container > h3") || {}).textContent || "";
    var learnHref = ($("#signup-btn", intro) || {}).getAttribute ? $("#signup-btn", intro).getAttribute("href") : "https://striv.tv/features/";

    /* ---------- Hero ---------- */
    // Hero background photo (darkened in striv-home.css so the text stays readable)
    var HERO_PHOTO = IMG + "hero.jpg";
    var hero = document.createElement("section");
    hero.id = "hm-hero";
    hero.style.setProperty("--hero-photo", "url('" + HERO_PHOTO + "')");
    hero.innerHTML =
      '<div class="hm-hero-text">' +
        '<p class="hm-eyebrow">' + esc(eyebrow) + '</p>' +
        '<h1>' + esc(headline) + '</h1>' +
        (introText ? '<p class="hm-lede">' + esc(introText) + '</p>' : "") +
        '<div class="hm-search" role="search">' +
          '<span class="hm-search-ico" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></span>' +
          '<input type="text" id="hm-search-input" placeholder="Find your school…" autocomplete="off" aria-label="Find your school">' +
          '<div class="hm-results" id="hm-results"></div>' +
        '</div>' +
        '<div class="hm-chips"><span><b>' + schools.length + '</b> schools</span><span><b>' + events.length + '</b> upcoming events</span><span>Free to watch</span></div>' +
        '<div class="hm-ctas"><a class="hm-btn" href="#hm-schools">Browse schools</a>' +
          '<a class="hm-btn ghost" href="' + esc(learnHref) + '">Learn more</a></div>' +
      '</div>';
    content.insertBefore(hero, intro);
    intro.style.display = "none";

    /* ---------- Live now + Coming up (events) ---------- */
    // Event times look like "12/3 @ 6:00" (Central). No am/pm means evening, as on the school pages.
    function startOf(e) {
      var m = e.when.match(/(\d{1,2})\/(\d{1,2})\s*@\s*(\d{1,2})(?::(\d{2}))?\s*([ap])?/i);
      if (!m) return null;
      var h = +m[3], ap = (m[5] || "").toLowerCase();
      if (ap === "p" && h < 12) h += 12; if (ap === "a" && h === 12) h = 0; if (!ap && h < 11) h += 12;
      var now = new Date(), y = now.getFullYear(), mon = +m[1] - 1;
      if (mon < now.getMonth() - 6) y++; else if (mon > now.getMonth() + 6) y--;
      return new Date(y, mon, +m[2], h, +(m[4] || 0));
    }
    // On from 15 minutes before the start until 3 hours after (same rule as the school pages)
    function isLive(e) { var s = startOf(e), n = Date.now(); return !!s && n >= s - 15 * 6e4 && n <= +s + 3 * 36e5; }
    function team(abbr) {
      var src = (window.STRIV_LOGOS || {})[abbr] || (LOGO + encodeURIComponent(abbr) + ".png");   // a WordPress school's own logo first
      return abbr ? '<span class="hm-team"><img src="' + esc(src) + '" alt="" onerror="this.style.visibility=\'hidden\'"><b>' + esc(abbr) + '</b></span>'
                  : '<span class="hm-team"><span class="hm-tbd">TBA</span></span>';
    }
    function card(e, live) {
      // Top line: a gradient from the away team's color to the home team's
      var c = color(e.home), a = color(e.away) || c;
      var style = c ? '--school-rgb:' + c.ringRgb + ';--home-rgb:' + c.ringRgb + ';--away-rgb:' + a.ringRgb : (a ? '--away-rgb:' + a.ringRgb : '');
      var day = e.when.split("@")[0].trim(), time = (e.when.split("@")[1] || "").trim();
      return '<a class="hm-event' + (live ? ' hm-live-card' : '') + '" href="' + esc(e.href) + '"' + (style ? ' style="' + style + '"' : "") + '>' +
        (live ? '<div class="hm-when"><span class="hm-live-tag"><i></i>LIVE</span><span>Started ' + esc(time || day) + '</span></div>'
              : '<div class="hm-when"><b>' + esc(day) + '</b>' + (time ? '<span>' + esc(time) + '</span>' : "") + '</div>') +
        '<div class="hm-match">' + team(e.away) + '<span class="hm-at">at</span>' + team(e.home) + '</div>' +
        '<div class="hm-meta">' + (e.icon ? '<img src="' + esc(e.icon) + '" alt="">' : "") + esc([e.gender, e.sport].filter(Boolean).join(" · ")) + '</div>' +
        (live ? '<span class="hm-watch">▶ Watch now</span>' : '') + '</a>';
    }

    var live = document.createElement("section");
    live.id = "hm-live";
    live.className = "hm-section";
    hero.parentNode.insertBefore(live, hero.nextSibling);
    /* Schools streaming right now, schedule or not: ask Dacast whether each school's live
       stream is on (its stream file exists only while the school is broadcasting). */
    var STREAM_URL = "https://cdn-cloudfront.us-east-1.prod.ingest.aws-infra.dacast.com/live/";
    var streamSchools = (function () {
      var bySlug = {};
      schools.forEach(function (s) { var slug = slugOf(s.href); if (slug) bySlug[slug] = s; });
      var list = {};
      Object.keys(window.STRIV_CHANNEL_STREAMS || {}).forEach(function (slug) {
        if (bySlug[slug]) list[slug] = { school: bySlug[slug], ids: STRIV_CHANNEL_STREAMS[slug].slice() };
      });
      // Schools added in WordPress: their stream addresses from Schools -> edit
      (window.STRIV_DEMO_SCHOOLS || []).forEach(function (d) {
        var ids = (d.streams || []).map(function (st) { return ((st && st.url) || "").split("?")[0].split("/").filter(Boolean).pop(); })
                                   .filter(function (id) { return /^[0-9a-f-]{36}$/i.test(id || ""); });
        if (!ids.length || !d.slug) return;
        var s = bySlug[d.slug] || { href: d.url, logo: d.logo, full: d.name, abbr: d.abbr };
        list[d.slug] = { school: s, ids: ids };
      });
      return list;
    })();
    var streaming = {};   // slug -> true while that school is broadcasting
    function checkStreams() {
      if (document.hidden) return;
      var slugs = Object.keys(streamSchools);
      Promise.all(slugs.map(function (slug) {
        return Promise.all(streamSchools[slug].ids.map(function (id) {
          return fetch(STREAM_URL + id + "/master.m3u8", { method: "HEAD", cache: "no-store" })
            .then(function (r) { return r.ok; }, function () { return false; });
        })).then(function (r) { return r.indexOf(true) !== -1; });
      })).then(function (res) {
        var now = {};
        slugs.forEach(function (slug, i) { if (res[i]) now[slug] = true; });
        var changed = Object.keys(now).join() !== Object.keys(streaming).join();
        streaming = now;
        if (changed) showLive();
      });
    }
    function schoolCard(s) {
      var c = color(s.abbr);
      return '<a class="hm-event hm-live-card" href="' + esc(s.href) + '"' + (c ? ' style="--home-rgb:' + c.ringRgb + ';--away-rgb:' + c.ringRgb + '"' : "") + '>' +
        '<div class="hm-when"><span class="hm-live-tag"><i></i>LIVE</span><span>Streaming now</span></div>' +
        '<div class="hm-live-school">' + (s.logo ? '<img src="' + esc(s.logo) + '" alt="" onerror="this.style.visibility=\'hidden\'">' : '') +
          '<b>' + esc(s.full || s.name) + '</b></div>' +
        '<span class="hm-watch">▶ Watch now</span></a>';
    }

    function showLive() {
      var on = events.filter(isLive);
      // Streaming schools that aren't already shown as part of a game that's on
      var inGames = {};
      on.forEach(function (e) { inGames[e.home] = inGames[e.away] = true; });
      var extra = Object.keys(streaming).map(function (slug) { return streamSchools[slug].school; })
                        .filter(function (s) { return !s.abbr || !inGames[s.abbr]; });
      var count = on.length + extra.length;
      var next = events.filter(function (e) { var s = startOf(e); return s && s > Date.now(); })
                       .sort(function (a, b) { return startOf(a) - startOf(b); })[0];
      live.innerHTML =
        '<div class="hm-head"><h2><span class="hm-live-dot' + (count ? ' on' : '') + '"></span>Live now</h2>' +
          (count ? '<span class="hm-count">' + count + ' on now</span>' : '') + '</div>' +
        (count
          ? '<div class="hm-events hm-live-row">' + on.map(function (e) { return card(e, true); }).join("") +
              extra.map(schoolCard).join("") + '</div>'
          : '<p class="hm-live-none">No games are on right now.' +
              (next ? ' Next up: <a href="' + esc(next.href) + '"><b>' + esc(nextLabel(next)) + '</b>, ' + esc(nextWhen(startOf(next))) + '</a>.' : '') + '</p>');
    }
    function nextLabel(e) {
      var teams = e.away ? e.away + " at " + e.home : e.home;
      var what = [e.gender && e.gender !== "Both" ? e.gender : "", e.sport].filter(Boolean).join(" ");
      return teams + (what ? " " + what : "");
    }
    function nextWhen(d) {
      var today = new Date(); today.setHours(0, 0, 0, 0);
      var that = new Date(d); that.setHours(0, 0, 0, 0);
      var diff = Math.round((that - today) / 864e5);
      var day = diff === 0 ? "today" : diff === 1 ? "tomorrow" : d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
      return day + " at " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    }
    showLive();
    checkStreams();
    // Every minute: a game that starts, or a school that starts streaming, shows up on its own
    setInterval(function () { showLive(); checkStreams(); }, 60000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) checkStreams(); });

    // Coming up: not on yet (games that are on are in Live now; finished games drop off)
    var upcoming = events.filter(function (e) { var s = startOf(e); return !s || s - 15 * 6e4 > Date.now(); });
    if (upcoming.length) {
      var up = document.createElement("section");
      up.id = "hm-upcoming";
      up.className = "hm-section";
      up.innerHTML =
        '<div class="hm-head"><h2>Coming up</h2><div class="hm-head-actions">' +
          '<button class="hm-arrow" data-dir="-1" aria-label="Previous">‹</button><button class="hm-arrow" data-dir="1" aria-label="Next">›</button>' +
          '<a class="hm-link" href="' + esc(URLS.schedule) + '">Full schedule →</a></div></div>' +
        '<div class="hm-events" id="hm-events">' + upcoming.map(function (e) { return card(e, false); }).join("") + '</div>';
      live.parentNode.insertBefore(up, live.nextSibling);
      $$(".hm-arrow", up).forEach(function (b) {
        b.onclick = function () { var row = $("#hm-events"); row.scrollBy({ left: +b.getAttribute("data-dir") * row.clientWidth * 0.8, behavior: "smooth" }); };
      });
    }
    var ticker = $("#events-ticker"); if (ticker) ticker.style.display = "none";

    /* ---------- Schools ---------- */
    var sc = document.createElement("section");
    sc.id = "hm-schools";
    sc.className = "hm-section";
    sc.innerHTML =
      '<div class="hm-head"><h2>Schools on Striv</h2><span class="hm-count" id="hm-count">' + schools.length + ' schools</span></div>' +
      '<div class="hm-grid" id="hm-grid">' + schools.map(function (s, i) {
        var c = color(s.abbr);
        return '<a class="hm-school" href="' + esc(s.href) + '" data-name="' + esc((s.full + " " + s.name).toLowerCase()) + '"' +
          ' style="animation-delay:' + Math.min(i * 0.025, 0.5) + 's' + (c ? ';--school-rgb:' + c.ringRgb : "") + '">' +
          '<span class="hm-ring"><img src="' + esc(s.logo) + '" alt="" loading="lazy"></span>' +
          '<span class="hm-name">' + esc(s.full) + '</span><span class="hm-go">Watch →</span></a>';
      }).join("") + '</div>' +
      '<p class="hm-empty" id="hm-none" hidden>No school matches that search. <a href="' + esc(URLS.schools) + '">See all schools</a></p>' +
      '<div class="hm-more"><a class="hm-btn" href="' + esc(URLS.schools) + '">View more schools →</a></div>';
    var gridWrap = $("#channels-grid-container");
    gridWrap.parentNode.insertBefore(sc, gridWrap);
    gridWrap.style.display = "none";

    /* ---------- Search: suggestions in the hero + live filter of the grid ---------- */
    var input = $("#hm-search-input"), results = $("#hm-results");
    // With no search, show the first few schools (the "View more schools" button goes to the
    // Schools page). While searching, show every match.
    var PREVIEW = 10;
    function run() {
      var q = input.value.trim().toLowerCase(), shown = 0;
      $$("#hm-grid .hm-school").forEach(function (card, i) {
        var hit = q ? card.getAttribute("data-name").indexOf(q) !== -1 : i < PREVIEW;
        card.style.display = hit ? "" : "none"; if (hit) shown++;
      });
      $("#hm-count").textContent = q ? shown + " of " + schools.length + " schools" : schools.length + " schools";
      $("#hm-none").hidden = shown > 0;
      var matches = q ? schools.filter(function (s) { return (s.full + " " + s.name).toLowerCase().indexOf(q) !== -1; }).slice(0, 6) : [];
      results.innerHTML = matches.map(function (s) {
        return '<a href="' + esc(s.href) + '"><img src="' + esc(s.logo) + '" alt="">' + esc(s.full) + '</a>';
      }).join("") || (q ? '<div class="hm-noresult">No matches</div>' : "");
      results.classList.toggle("open", !!q);
    }
    input.addEventListener("input", run);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { var first = $("#hm-results a"); if (first) location.href = first.getAttribute("href"); }
      if (e.key === "Escape") { input.value = ""; run(); }
    });
    document.addEventListener("click", function (e) { if (!e.target.closest || !e.target.closest(".hm-search")) results.classList.remove("open"); });
    run();   // apply the short preview on load

    /* ---------- Other sections: label them for styling ---------- */
    var edu = $("#education-video"); if (edu) edu.classList.add("hm-section", "hm-edu");
    var sp = $("#sponsors-grid-container"); if (sp) sp.classList.add("hm-section", "hm-partners");
    var app = $("#app-teaser"); if (app) app.classList.add("hm-section", "hm-app");
    var cta = $("#call-to-action"); if (cta) cta.classList.add("hm-section", "hm-cta");

    // Striv Education: use the current logo from striv.education above the heading
    var eduText = edu && $(".education-content", edu);
    if (eduText && !$(".hm-edu-logo", eduText)) {
      var logo = document.createElement("img");
      logo.className = "hm-edu-logo";
      logo.src = IMG + "striv-education-logo.png";
      logo.alt = "Striv Education";
      eduText.insertBefore(logo, eduText.firstChild);
    }

    // The box under Striv Education (was the "latest post" box): now a BroadcastOps feature
    var bops = $("#striv-sports-container");
    if (bops) {
      bops.classList.add("hm-section", "hm-bops");
      bops.style.display = "";
      bops.innerHTML =
        '<div class="hm-bops-card">' +
          '<div class="hm-bops-photo"><img src="' + IMG + 'broadcastops-photo.jpg" alt="A student running the video switcher during a live broadcast" loading="lazy"></div>' +
          '<div class="hm-bops-text">' +
            '<div class="hm-bops-brand"><img src="' + IMG + 'broadcastops-logo.png" alt=""><span>BroadcastOps</span></div>' +
            '<h3>Run student-led broadcasts without the chaos.</h3>' +
            '<p>See how BroadcastOps can help your school\'s student broadcast team.</p>' +
            '<a class="hm-btn hm-bops-btn" href="https://www.broadcast-ops.com/" target="_blank" rel="noopener">Visit BroadcastOps ↗</a>' +
          '</div>' +
        '</div>';
    }

    // Order: hero, coming up, schools, education, BroadcastOps, partners, app, closing banner
    [edu, bops, sp, app, cta].forEach(function (n) { if (n) content.appendChild(n); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
