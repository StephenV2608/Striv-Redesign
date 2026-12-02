/* ======================================================================
   Striv redesign: channel pages (all schools).
   Rearranges the existing striv.tv channel markup into:
     - a hero banner (cover photo, logo, name, stats, quick buttons)
     - a main column (live player, on-demand video grid)
     - a sticky side column (Coming up, Recent scores, Links, Sponsors)
   Only moves and labels existing elements, so the players and links
   keep working. The previous channel design is in previous-channel-design/.
   ====================================================================== */
(function () {
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (html != null) n.innerHTML = html;
    return n;
  }
  function card(id, title, extra) {
    var c = el("section", { id: id, "class": "ch-card" });
    c.appendChild(el("h2", { "class": "ch-card-title" }, title + (extra ? ' <span class="ch-count">' + extra + "</span>" : "")));
    return c;
  }

  function init() {
    var inner = $("#innercontent.channel");
    if (!inner || $("#ch-hero")) return;
    document.body.classList.add("ch-redesign");

    /* ---------- Hero ---------- */
    var cover = $("#title-area"), titleParent = $("#title-parent");
    var hero = el("header", { id: "ch-hero" });
    cover.parentNode.insertBefore(hero, cover);
    hero.appendChild(cover);
    hero.appendChild(titleParent);

    var videos = $$("#ondemand-slider .ondemand-thumb");
    var upcoming = $$("#schedule-info .event-rows:not(.scores) .upcoming-event");
    var chips = el("div", { id: "ch-chips" });
    chips.innerHTML =
      '<span class="ch-chip"><b>' + videos.length + "</b> " + (videos.length === 1 ? "video" : "videos") + "</span>" +
      '<span class="ch-chip"><b>' + upcoming.length + "</b> upcoming " + (upcoming.length === 1 ? "game" : "games") + "</span>";
    var ctas = el("div", { id: "ch-ctas" });
    ctas.innerHTML =
      '<a class="ch-btn" href="#big-player"><span class="ch-dot"></span>Watch live</a>' +
      (videos.length ? '<a class="ch-btn ghost" href="#on-demand">On-demand</a>' : "") +
      '<a class="ch-btn ghost" href="#ch-upcoming">Schedule</a>';
    titleParent.appendChild(chips);
    titleParent.appendChild(ctas);

    /* ---------- School color for the logo ring and glow ---------- */
    // Find the school's abbreviation: from the address (/channel/<name>/),
    // or from the home-team logo in the page's own schedule.
    var slug = (location.pathname.match(/\/channel\/([^\/]+)/) || [])[1];
    var abbr = (window.STRIV_CHANNEL_ABBR || {})[slug];
    if (!abbr && window.StrivColors && StrivColors.abbrFromName) {
      // Any other school: look it up by the name on the page (e.g. "Milford Eagles")
      var h1 = $('#ch-hero h1.channel');
      abbr = StrivColors.abbrFromName(h1 ? h1.textContent.trim() : '');
    }
    if (!abbr) {
      var homeLogo = $('#schedule-info .school.home img');
      var m = homeLogo && homeLogo.getAttribute('src').match(/Logo-([A-Za-z0-9-]+)\.png/);
      if (m) abbr = m[1];
    }
    var color = window.StrivColors && StrivColors.accent(abbr);
    if (color) {
      hero.style.setProperty('--school', color.ring);
      hero.style.setProperty('--school-rgb', color.ringRgb);
      hero.style.setProperty('--school-text', color.text);
      hero.classList.add('has-school-color');
    }

    /* ---------- Two-column layout ---------- */
    var grid = el("div", { id: "ch-grid" });
    var main = el("div", { id: "ch-main" });
    var side = el("aside", { id: "ch-side" });
    grid.appendChild(main);
    grid.appendChild(side);
    inner.insertBefore(grid, inner.firstChild);

    // Main: live player, then on-demand
    var live = $("#big-player");
    if (live) {
      live.classList.add("ch-card");
      var lh = $("h2", live);
      var streamName = lh ? lh.textContent.trim() : "";
      if (lh) lh.outerHTML = '<h2 class="ch-card-title"><span class="ch-live-tag">LIVE</span>' + (streamName || "Live stream") + "</h2>";
      main.appendChild(live);
    }
    // Extra live streams (e.g. a school's Stream 2)
    $$("#main-column .stream-container").forEach(function (sc, i) {
      sc.classList.add("ch-card");
      var h = $("h2", sc);
      var name = h ? h.textContent.trim() : "";
      if (h) h.outerHTML = '<h2 class="ch-card-title"><span class="ch-live-tag">LIVE</span>' + (name || "Stream " + (i + 2)) + "</h2>";
      main.appendChild(sc);
    });
    var stream = $("#stream");
    if (stream && videos.length) {
      stream.classList.add("ch-card");
      var odh = $("#on-demand > h2");
      if (odh) {
        var now = $("#current-video", odh);
        odh.className = "ch-card-title";
        odh.innerHTML = "On-demand " + '<span class="ch-count">' + videos.length + "</span>";
        if (now) { now.id = "current-video"; var np = el("p", { id: "ch-now" }, "Now playing: "); np.appendChild(now); odh.parentNode.insertBefore(np, odh.nextSibling); }
      }
      main.appendChild(stream);

    } else if (stream) {
      stream.style.display = "none";
    }

    // Side: Coming up (uses the detailed schedule, with logos), Recent scores
    var sched = $("#schedule-info");
    if (sched) {
      // "Sorry, there are no events in the next six weeks." -> friendly empty state
      $$("h6", sched).forEach(function (h) {
        var t = h.textContent.trim();
        if (/^sorry,/i.test(t)) {
          t = t.replace(/^sorry,\s*/i, "");
          h.outerHTML = '<p class="ch-empty">' + t.charAt(0).toUpperCase() + t.slice(1) + "</p>";
        }
      });
      var rows = $(".event-rows:not(.scores)", sched), scores = $(".event-rows.scores", sched);
      var up = card("ch-upcoming", "Coming up", upcoming.length || "");
      if (rows) up.appendChild(rows);
      side.appendChild(up);
      if (scores) {
        var sh = $("h2", scores); if (sh) sh.remove();
        var sc = card("ch-scores", "Recent scores");
        sc.appendChild(scores);
        side.appendChild(sc);
      }
      sched.remove();
    }

    // Links as pill buttons
    var links = $("#side-links");
    if (links && links.children.length) {
      var lc = card("ch-links", "Links");
      lc.appendChild(links);
      side.appendChild(lc);
    }

    // Sponsors
    var ads = $("#right-ads");
    if (ads) {
      var ac = card("ch-sponsors", "Sponsors");
      ac.appendChild(ads);
      side.appendChild(ac);
    }

    // Old pieces this design replaces
    // (#main-column is empty by now except the unused social feed and hidden contact box)
    ["#events", "#desktop-tabs", "#mobile-tabs", "#top-title", "#prevvids", "#nextvids", "#main-column"].forEach(function (s) {
      var n = $(s); if (n) n.style.display = "none";
    });

    viewerTools(main, videos);

    // Stagger the entrance animation
    $$(".ch-card").forEach(function (c, i) { c.style.animationDelay = (0.08 + i * 0.06) + "s"; });
  }

  /* ======================================================================
     For fans: is a game on, which stream, and finding a past game
     ====================================================================== */
  var MONTHS = ["january","february","march","april","may","june","july","august","september","october","november","december"];
  // "Monday, November 24" + "7:00 PM" -> a date (this year, or next year in early-year schedules)
  function gameDate(day, time) {
    var m = (day || "").toLowerCase().match(/([a-z]+)\s+(\d{1,2})/g), mon = -1, d = 0;
    (m || []).some(function (x) { var p = x.split(/\s+/), i = MONTHS.indexOf(p[0]); if (i > -1) { mon = i; d = +p[1]; return true; } });
    if (mon < 0) return null;
    var t = (time || "").match(/(\d{1,2})(?::(\d{2}))?\s*([ap])?/i), h = 19, min = 0;
    if (t) { h = +t[1]; min = +(t[2] || 0); var ap = (t[3] || "").toLowerCase(); if (ap === "p" && h < 12) h += 12; if (ap === "a" && h === 12) h = 0; if (!ap && h < 11) h += 12; }
    var now = new Date(), y = now.getFullYear();
    if (mon < now.getMonth() - 6) y++;
    return new Date(y, mon, d, h, min);
  }
  function teamsOf(a) { return $$(".school", a).map(function (x) { return x.textContent.trim(); }).filter(Boolean); }
  function niceDay(dt) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var that = new Date(dt); that.setHours(0, 0, 0, 0);
    var diff = Math.round((that - today) / 864e5);
    if (diff === 0) return "Today";
    if (diff === 1) return "Tomorrow";
    return dt.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
  }
  function niceTime(dt) { return dt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); }

  function viewerTools(main, videos) {
    /* ---------- Is a game on? (from the page's own schedule) ---------- */
    var games = [], day = "";
    var rows = $("#ch-upcoming .event-rows");
    if (rows) Array.prototype.forEach.call(rows.children, function (n) {
      if (n.tagName === "H6") { day = n.textContent; return; }
      if (!n.classList || !n.classList.contains("upcoming-event")) return;
      var when = gameDate(day, ($(".time", n) || {}).textContent);
      if (when) games.push({ when: when, teams: teamsOf(n), sport: (($(".eventtype", n) || {}).textContent || "").trim() });
    });
    var now = Date.now();
    var on = games.filter(function (g) { return now >= g.when - 15 * 6e4 && now <= +g.when + 3 * 36e5; })[0];
    var next = games.filter(function (g) { return g.when > now; }).sort(function (a, b) { return a.when - b.when; })[0];
    var live = $("#big-player");
    if (live) {
      var match = function (g) { return esc(g.teams.join(" at ")) + (g.sport ? " · " + esc(g.sport) : ""); };
      var status = el("p", { id: "ch-status", "class": on ? "on" : "" });
      if (on) status.innerHTML = '<span class="ch-dot"></span><b>On now:</b> ' + match(on) + '<span class="ch-hint">Player says offline? Tap the refresh arrow in the player.</span>';
      else if (next) status.innerHTML = "<b>Next game:</b> " + niceDay(next.when) + " at " + niceTime(next.when) + " · " + match(next) + ' · <a href="#ch-upcoming">Full schedule</a>';
      else status.innerHTML = "No games on the schedule right now." + (videos.length ? ' <a href="#on-demand">Watch past games</a>' : "");
      var title = $(".ch-card-title", live);
      if (title) title.parentNode.insertBefore(status, title.nextSibling);
      // The hero button only says "live" (with the dot) while a game is on
      var heroBtn = $('#ch-ctas a[href="#big-player"]');
      if (heroBtn) heroBtn.innerHTML = on ? '<span class="ch-dot"></span>Watch live' : "Live stream";
      if (on) $("#ch-hero") && $("#ch-hero").classList.add("is-on");
    }

    /* ---------- Two or more streams: one player, with tabs ---------- */
    var streams = [live].concat($$(".stream-container.ch-card", main)).filter(Boolean);
    if (streams.length > 1) {
      var tabs = el("div", { id: "ch-stream-tabs", role: "tablist", "aria-label": "Streams" });
      streams.forEach(function (sc, i) {
        var name = (($(".ch-card-title", sc) || {}).textContent || "Stream " + (i + 1)).replace(/^LIVE/, "").trim();
        var b = el("button", { type: "button", role: "tab", "aria-selected": i ? "false" : "true" }, esc(name));
        b.onclick = function () {
          streams.forEach(function (x, j) { x.classList.toggle("ch-stream-hidden", j !== i); });
          $$("button", tabs).forEach(function (x, j) { x.setAttribute("aria-selected", j === i ? "true" : "false"); });
        };
        tabs.appendChild(b);
        if (i) sc.classList.add("ch-stream-hidden");
      });
      main.insertBefore(tabs, live);
    }

    /* ---------- On-demand: search, sport filter, "Show all", now playing ---------- */
    var slider = $("#ondemand-slider");
    if (!slider || !videos.length) return;
    // Groups, in the order the buttons show, and the words that put a video in each
    var GROUPS = [
      ["Football", /\bfootball\b/i], ["Volleyball", /\bvolleyball\b/i], ["Basketball", /\b(basketball|[gb]?bb)\b/i],
      ["Softball", /\bsoftball\b/i], ["Baseball", /\bbaseball\b/i], ["Soccer", /\bsoccer\b/i], ["Wrestling", /\bwrestl/i],
      ["Track", /\btrack\b/i], ["Cross Country", /cross country/i], ["Golf", /\bgolf\b/i], ["Tennis", /\btennis\b/i], ["Bowling", /\bbowl/i], ["Swimming", /\bswim/i],
      ["School events", /commencement|graduat|class of|honou?rs|program|veteran|banquet|talent|c\.?o\.?p\.?a|band|choir|concert|music|speech|theat|assembly|prom|homecoming|recap/i]
    ];
    var SPORTS = GROUPS.map(function (g) { return g[0]; });
    var info = videos.map(function (v) {
      var t = (v.getAttribute("title") || v.textContent || "").trim();
      var hit = GROUPS.filter(function (g) { return g[1].test(t); })[0], sport = hit ? hit[0] : "Other";
      v.setAttribute("data-sport", sport);
      return { el: v, text: (t + " " + (v.getAttribute("description") || "")).toLowerCase(), sport: sport };
    });
    var counts = {}; info.forEach(function (x) { counts[x.sport] = (counts[x.sport] || 0) + 1; });
    var sports = SPORTS.concat("Other").filter(function (s) { return counts[s]; });
    var bar = el("div", { id: "ch-od-tools" });
    bar.innerHTML =
      '<label class="ch-od-search"><span class="sr">Search videos</span><input type="search" id="ch-od-q" placeholder="Search ' + videos.length + ' videos..." autocomplete="off"></label>' +
      (sports.length > 1 ? '<div class="ch-od-sports" role="group" aria-label="Filter by sport"><button type="button" data-s="" aria-pressed="true">All</button>' +
        sports.map(function (s) { return '<button type="button" data-s="' + esc(s) + '" aria-pressed="false">' + esc(s) + " <span>" + counts[s] + "</span></button>"; }).join("") + "</div>" : "");
    var wrap = $("#ondemand-slider-wrap") || slider;
    wrap.parentNode.insertBefore(bar, wrap);
    var empty = el("p", { id: "ch-od-empty", hidden: "" }, "No videos match. Try another word or sport.");
    wrap.parentNode.insertBefore(empty, wrap.nextSibling);
    var more = el("button", { id: "ch-more", type: "button", "class": "ch-btn ghost" });
    empty.parentNode.insertBefore(more, empty.nextSibling);
    var q = $("#ch-od-q", bar), sport = "", open = false;
    function render() {
      var t = q.value.trim().toLowerCase(), filtering = !!(t || sport);
      var hits = info.filter(function (x) { return (!sport || x.sport === sport) && (!t || x.text.indexOf(t) !== -1); });
      var show = filtering || open ? hits : hits.slice(0, 8);
      info.forEach(function (x) { x.el.classList.toggle("ch-hide", show.indexOf(x) === -1); });
      empty.hidden = hits.length !== 0;
      more.hidden = filtering || hits.length <= 8;
      more.textContent = open ? "Show fewer" : "Show all " + hits.length + " videos";
    }
    more.onclick = function () { open = !open; render(); };
    q.addEventListener("input", render);
    $$(".ch-od-sports button", bar).forEach(function (b) {
      b.onclick = function () {
        sport = b.getAttribute("data-s");
        $$(".ch-od-sports button", bar).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        render();
      };
    });
    render();

    // Now playing: highlight the video and show its description under the player
    var desc = el("p", { id: "ch-desc", hidden: "" });
    var player = $("#ondemand-player");
    if (player) player.parentNode.insertBefore(desc, player.nextSibling);
    videos.forEach(function (v) {
      v.addEventListener("click", function () {
        videos.forEach(function (x) { x.classList.remove("ch-playing"); });
        v.classList.add("ch-playing");
        var d = (v.getAttribute("description") || "").trim();
        desc.textContent = d; desc.hidden = !d;
        if (player) setTimeout(function () { player.scrollIntoView({ behavior: "smooth", block: "start" }); }, 50);
      });
    });
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
