/* ======================================================================
   Striv 2026 Demo: the schools and schedule from WordPress.
   functions.php puts the Schools (left menu in WordPress) in
   window.STRIV_DEMO_SCHOOLS on every page:
     [{ key, slug, name, abbr, logo, cover, colors: ["rrggbb","rrggbb"], url,
        links: [{label, url}], streams: [{name, url}], saved,
        events: [{date, time, sort, activity, gender, home{name,abbr,logo}, away{...}, score}] }]
   and, on a school's own channel page, window.STRIV_SCHOOL_PAGE = its key.

   Runs when the page has loaded but before the redesign scripts do, and:
     1. adds the schools' colors, names and logos to school-colors.js's lists
     2. makes the school lists (home preview + search, Schools page) the WordPress schools only
     3. on a school's channel page, uses its WordPress name, logo, cover and links
        (a school without a saved page gets one built on a saved channel page)
     4. makes the schedule the games scheduled in the dashboards: home "Coming up",
        the Schedule page, and each school's "Coming up" and "Recent scores"
   ====================================================================== */
(function () {
  var SCHOOLS = window.STRIV_DEMO_SCHOOLS || [];
  var TEAMS = window.STRIV_DEMO_TEAMS || [];   // Other teams: colors and logos only
  if (!SCHOOLS.length) return;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function indexOf(name) { return String(name).toLowerCase().replace(/[^a-z0-9]/g, ""); }
  function slugOf(a) { return String(a || "").toLowerCase().replace(/[^a-z0-9]+/g, "-"); }
  function drop(node) { if (node && node.parentNode) node.parentNode.removeChild(node); }
  var byName = SCHOOLS.slice().sort(function (a, b) { return a.name.localeCompare(b.name, undefined, { sensitivity: "base" }); });

  /* 1. Colors, names and logos */
  function addColors() {
    window.STRIV_SCHOOL_COLORS = window.STRIV_SCHOOL_COLORS || {};
    window.STRIV_CHANNEL_ABBR = window.STRIV_CHANNEL_ABBR || {};
    window.STRIV_SCHOOL_NAMES = window.STRIV_SCHOOL_NAMES || {};
    window.STRIV_LOGOS = window.STRIV_LOGOS || {};          // used by the home page's game cards
    TEAMS.forEach(function (t) {
      if (!t.abbr) return;
      if (t.colors && t.colors[0]) STRIV_SCHOOL_COLORS[t.abbr] = [t.colors[0], t.colors[1] || t.colors[0]];
      if (t.logo) STRIV_LOGOS[t.abbr] = t.logo;
    });
    SCHOOLS.forEach(function (s) {
      if (!s.abbr) return;
      if (s.colors && s.colors[0]) STRIV_SCHOOL_COLORS[s.abbr] = [s.colors[0], s.colors[1] || s.colors[0]];
      STRIV_CHANNEL_ABBR[s.slug] = s.abbr;
      STRIV_SCHOOL_NAMES[s.name.toLowerCase()] = s.abbr;
      if (s.logo) STRIV_LOGOS[s.abbr] = s.logo;
    });
  }

  /* 2. School lists: only the schools in WordPress (no doubles, deleted ones gone) */
  function rebuildLists() {
    var grid = $("#channels-grid"), list = $("#channels-list");
    if (grid) {
      grid.innerHTML = byName.map(function (s) {
        return '<div class="channel" data-demo-school="' + esc(s.key) + '"><a href="' + esc(s.url) + '">' +
          (s.logo ? '<img src="' + esc(s.logo) + '" alt="" />' : "") + "<h6>" + esc(s.name) + "</h6></a></div>";
      }).join("");
    }
    if (list) {
      list.innerHTML = byName.map(function (s) {
        return '<a class="searchable" href="' + esc(s.url) + '" data-index="' + esc(indexOf(s.name)) + '" data-demo-school="' + esc(s.key) + '">' + esc(s.name) + "</a>";
      }).join("");
    }
  }

  /* 3. A school's channel page */
  function fillBasics(s) {
    document.title = s.name + " on Striv";
    var meta = $('meta[name="description"]');
    if (meta) meta.setAttribute("content", "Live streaming high school sports for " + s.name);
    var cover = $("#title-area");
    if (cover) cover.style.backgroundImage = s.cover ? "url('" + s.cover + "')" : "none";
    var h1 = $("#title-parent h1.channel");
    if (h1) h1.innerHTML = '<span class="logo">' + (s.logo ? '<img src="' + esc(s.logo) + '" alt="' + esc(s.name) + '" />' : "") + "</span>" + esc(s.name);
    var links = $("#side-links");
    if (links) {
      links.innerHTML = (s.links || []).filter(function (l) { return l.url; }).map(function (l) {
        return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + "</a>";
      }).join("");
      if (!links.innerHTML && links.previousElementSibling && links.previousElementSibling.tagName === "H2") {
        drop(links.previousElementSibling); drop(links);
      }
    }
  }
  /* A new school's page is built on a saved one: also clear out that school's streams and videos */
  function fillChannelPage(s) {
    fillBasics(s);
    var streams = (s.streams || []).filter(function (x) { return x.url || x.name; });
    var big = $("#big-player");
    if (big) {
      var first = streams[0] || {};
      var h2 = $("h2", big);
      if (h2) h2.textContent = first.name || (s.name + " Live");
      var video = $("#main-video", big);
      if (video) {
        video.innerHTML = first.url
          ? '<iframe src="' + esc(first.url) + '" style="width:100%;height:100%;" allowfullscreen></iframe>'
          : '<div class="demo-no-stream" style="display:flex;align-items:center;justify-content:center;height:100%;min-height:220px;background:#111;color:#ddd;font:600 16px/1.4 Inter,system-ui,sans-serif;text-align:center;padding:16px">No live stream right now. Check back at game time.</div>';
      }
    }
    $$(".stream-container").forEach(function (sc, i) {
      var st = streams[i + 1];
      if (!st || !st.url) { drop(sc); return; }
      var h = $("h2", sc); if (h) h.textContent = st.name || "";
      var f = $("iframe", sc); if (f) f.src = st.url;
    });
    drop($("#stream"));   // on-demand videos belong to the template school
  }

  /* 4. The schedule: games scheduled in the dashboards */
  var ICONS = "https://striv.tv/wp-content/themes/striv_school/style/img/event-icons/";
  function dayLabel(d) { return new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }); }
  function short(d) { var x = new Date(d + "T12:00:00"); return (x.getMonth() + 1) + "/" + x.getDate(); }
  function sportOf(ev) { return (ev.gender ? ev.gender + " " : "") + ev.activity; }

  // Every upcoming game, once (two Striv schools may both schedule the same game), soonest first
  function allGames() {
    var seen = {}, games = [];
    SCHOOLS.forEach(function (s) {
      (s.events || []).forEach(function (ev) {
        if (ev.score) return;
        var id = [ev.date, ev.home.abbr || ev.home.name, ev.away.abbr || ev.away.name, ev.activity, ev.gender].join("|").toLowerCase();
        if (seen[id]) return;
        seen[id] = 1;
        games.push({ ev: ev, school: s });
      });
    });
    return games.sort(function (a, b) { return (a.ev.sort || a.ev.date).localeCompare(b.ev.sort || b.ev.date); });
  }

  // Home page "Coming up" (read by striv-home.js from #events-slider)
  function homeSchedule(games) {
    var slider = $("#events-slider");
    if (!slider) return;
    slider.innerHTML = games.map(function (g) {
      var ev = g.ev;
      return '<a class="event-detail ' + slugOf(ev.activity) + ' " href="' + esc(g.school.url) + '">' +
        '<span class="school1">' + esc(ev.away.abbr || ev.away.name) + '</span><span class="school2">' + esc(ev.home.abbr || ev.home.name) + "</span>" +
        '<span class="datetime">' + short(ev.date) + " @ " + esc(ev.time) + "</span>" +
        '<span class="gender">' + esc(ev.gender) + '</span><span class="eventtype"><img src="' + ICONS + slugOf(ev.activity) + '.png" width="15" height="15" title="' + esc(ev.activity) + '" /></span></a>';
    }).join("");
  }

  function teamHtml(t, home) {
    return '<span class="school' + (home ? " home" : "") + '">' + (t.logo ? '<img src="' + esc(t.logo) + '" alt="" onerror="this.style.visibility=\'hidden\'" />' : "") + esc(t.name) + "</span>";
  }
  function rowHtml(ev, right, href) {
    return '<a class="upcoming-event ' + slugOf(ev.activity) + ' " href="' + esc(href || "#") + '"><span class="wrapper">' + teamHtml(ev.away) + teamHtml(ev.home, true) +
      '</span><span class="evt-meta"><span class="eventtype">' + esc(sportOf(ev)) + " </span>" +
      '<span class="time">' + esc(right) + "</span></span></a>";
  }

  // A school's "Coming up" and "Recent scores"
  function schoolSchedule(s) {
    var evs = (s.events || []).slice().sort(function (a, b) { return (a.sort || a.date).localeCompare(b.sort || b.date); });
    var upcoming = evs.filter(function (x) { return !x.score; }), scored = evs.filter(function (x) { return x.score; });
    var rows = $("#schedule-info .event-rows:not(.scores)");
    if (rows) {
      var html = "", last = "";
      upcoming.forEach(function (ev) {
        if (ev.date !== last) { html += "<h6>" + esc(dayLabel(ev.date)) + "</h6>"; last = ev.date; }
        html += rowHtml(ev, ev.time);
      });
      rows.innerHTML = html || "<h6>Sorry, there are no events in the next six weeks.</h6>";
    }
    var scores = $("#schedule-info .event-rows.scores");
    if (scores) {
      scores.innerHTML = "<h2>Scores</h2>" + (scored.length ? scored.slice().reverse().map(function (ev) {
        var sc = ev.score;
        return "<h6>" + esc(dayLabel(ev.date)) + "</h6>" + rowHtml(ev, sc.result.charAt(0) + " " + sc.ours + "–" + sc.theirs);
      }).join("") : "<h6>Sorry, there are no scores from the past six weeks.</h6>");
    }
    var ticker = $("#events-slider"); if (ticker) ticker.innerHTML = "";
  }

  // The Schedule page (/upcoming-events/): every upcoming game, by day
  function schedulePage(games) {
    var box = $(".event-rows.new-layout");
    if (!box || !$("#athletic_events")) return;
    var style = document.createElement("style");
    style.textContent =
      ".demo-sched{max-width:900px}.demo-sched h3{font:800 26px/1.2 Inter,system-ui,sans-serif;margin:0 0 6px}" +
      ".demo-sched .sub{color:#666;margin:0 0 20px}.demo-day{margin:22px 0 8px;font:700 13px/1 Inter,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#888}" +
      ".demo-game{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:14px 16px;margin:8px 0;border:1px solid #e6e6ee;border-radius:14px;background:#fff;text-decoration:none;color:#16161f;transition:border-color .15s,transform .15s}" +
      ".demo-game:hover{border-color:rgba(249,131,21,.55);transform:translateX(2px)}" +
      ".demo-game,.demo-game .t{color:#16161f!important;text-decoration:none!important}" +
      ".demo-game .t{display:flex;align-items:center;gap:8px;font-weight:700;min-width:0}.demo-game .t img{width:30px;height:30px;object-fit:contain}" +
      ".demo-game .at{color:#999;font-size:13px}.demo-game .m{margin-left:auto;text-align:right;font-size:13px;color:#666}" +
      ".demo-game .m b{display:block;color:#c45f00;font-size:15px}" +
      ".demo-empty{padding:28px;border:1px dashed #d8d8e2;border-radius:14px;text-align:center;color:#666}";
    document.head.appendChild(style);
    style.textContent +=
      ".demo-tools{display:grid;gap:10px;margin:0 0 6px}.demo-tools input{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:12px;border:1px solid #dcdce6;font:15px/1.2 Inter,system-ui,sans-serif}" +
      ".demo-sports{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px}.demo-sports button{flex:none;padding:7px 12px;border-radius:99px;border:1px solid #e0e0ea;background:#fff;font:600 13px/1 Inter,system-ui,sans-serif;color:#16161f;cursor:pointer}" +
      ".demo-sports button[aria-pressed=true]{background:#f98315;border-color:#f98315;color:#fff}" +
      ".demo-game .tag{display:inline-block;margin-left:8px;padding:3px 8px;border-radius:99px;font-size:11px;font-weight:800;vertical-align:middle}" +
      ".demo-game .tag.on{background:#e5303b;color:#fff}.demo-game .tag.today{background:#fff1e3;color:#c45f00}" +
      ".demo-game.is-on{border-color:rgba(229,48,59,.45)}" +
      // Phones: two lines (away team, then home team) with the time and sport on the right,
      // all inside the card. One row squeezed everything and pushed the time out of the card.
      "@media (max-width:600px){" +
      ".demo-game{display:grid!important;grid-template-columns:minmax(0,1fr) auto;column-gap:12px;row-gap:8px;padding:12px 14px;height:auto!important;min-height:0!important;overflow:visible!important}" +
      ".demo-game>.t:first-child{grid-column:1;grid-row:1}.demo-game>.at{display:none}" +
      ".demo-game>.t:nth-child(3){grid-column:1;grid-row:2}" +
      ".demo-game .t{font-size:15px;line-height:1.25}.demo-game .t img{width:26px;height:26px;flex:none}" +
      ".demo-game .m{grid-column:2;grid-row:1/3;align-self:center;margin-left:0;max-width:7.5em;font-size:12px;line-height:1.3}" +
      ".demo-game .m b{font-size:14px;white-space:nowrap}.demo-game .tag{display:block;margin:4px 0 0 auto;width:max-content}" +
      ".demo-game:hover{transform:none}}";
    // When a game starts (date + "7:00 PM"), to mark "Today" and "On now"
    function startOf(ev) {
      var t = String(ev.time || "").match(/(\d{1,2})(?::(\d{2}))?\s*([ap])?/i), h = 19, m = 0;
      if (t) { h = +t[1]; m = +(t[2] || 0); var ap = (t[3] || "").toLowerCase(); if (ap === "p" && h < 12) h += 12; if (ap === "a" && h === 12) h = 0; if (!ap && h < 11) h += 12; }
      var d = new Date(ev.date + "T00:00:00"); d.setHours(h, m, 0, 0); return d;
    }
    var now = Date.now(), td = new Date(), todayKey = td.getFullYear() + "-" + String(td.getMonth() + 1).padStart(2, "0") + "-" + String(td.getDate()).padStart(2, "0");
    var sportsSeen = {};
    games.forEach(function (g) { sportsSeen[g.ev.activity] = (sportsSeen[g.ev.activity] || 0) + 1; });
    var sports = Object.keys(sportsSeen).sort();
    var html = '<div class="demo-sched"><h3>Upcoming games</h3><p class="sub">Games schools have scheduled on Striv. All times are Central. Tap a game to go to the school\'s page and watch.</p>';
    if (games.length) {
      html += '<div class="demo-tools"><label><span style="position:absolute;left:-9999px">Search for a school or team</span><input type="search" id="demo-q" placeholder="Search for a school or team..." autocomplete="off"></label>' +
        (sports.length > 1 ? '<div class="demo-sports" role="group" aria-label="Filter by sport"><button type="button" data-s="" aria-pressed="true">All sports</button>' +
          sports.map(function (x) { return '<button type="button" data-s="' + esc(x) + '" aria-pressed="false">' + esc(x) + "</button>"; }).join("") + "</div>" : "") + "</div>";
    } else {
      html += '<div class="demo-empty">No games scheduled yet. Schools add games in their dashboard under Events.</div>';
    }
    var last = "";
    games.forEach(function (g) {
      var ev = g.ev, start = startOf(ev);
      var isOn = now >= start - 15 * 6e4 && now <= +start + 3 * 36e5, isToday = ev.date === todayKey;
      if (ev.date !== last) { html += '<div class="demo-day" data-day="' + esc(ev.date) + '">' + (isToday ? "Today · " : "") + esc(dayLabel(ev.date)) + "</div>"; last = ev.date; }
      var team = function (t) { return '<span class="t">' + (t.logo ? '<img src="' + esc(t.logo) + '" alt="" onerror="this.style.visibility=\'hidden\'">' : "") + esc(t.name) + "</span>"; };
      var find = [ev.home.name, ev.home.abbr, ev.away.name, ev.away.abbr, g.school.name].join(" ").toLowerCase();
      html += '<a class="demo-game' + (isOn ? " is-on" : "") + '" href="' + esc(g.school.url) + '" data-day="' + esc(ev.date) + '" data-sport="' + esc(ev.activity) + '" data-find="' + esc(find) + '">' +
        team(ev.away) + '<span class="at">at</span>' + team(ev.home) +
        '<span class="m"><b>' + esc(ev.time) + (isOn ? '<span class="tag on">On now</span>' : "") + "</b>" + esc(sportOf(ev)) + "</span></a>";
    });
    box.innerHTML = html + '<div class="demo-empty" id="demo-none" hidden>No games match. Try another school or sport.</div></div>';

    // Search and sport filter
    var q = document.getElementById("demo-q"), pick = "";
    function filter() {
      var t = q ? q.value.trim().toLowerCase() : "", shownDays = {};
      Array.prototype.forEach.call(box.querySelectorAll(".demo-game"), function (a) {
        var ok = (!pick || a.getAttribute("data-sport") === pick) && (!t || a.getAttribute("data-find").indexOf(t) !== -1);
        a.hidden = !ok; if (ok) shownDays[a.getAttribute("data-day")] = 1;
      });
      Array.prototype.forEach.call(box.querySelectorAll(".demo-day"), function (d) { d.hidden = !shownDays[d.getAttribute("data-day")]; });
      var none = document.getElementById("demo-none"); if (none) none.hidden = Object.keys(shownDays).length !== 0 || !games.length;
    }
    if (q) q.addEventListener("input", filter);
    Array.prototype.forEach.call(box.querySelectorAll(".demo-sports button"), function (b) {
      b.addEventListener("click", function () {
        pick = b.getAttribute("data-s");
        Array.prototype.forEach.call(box.querySelectorAll(".demo-sports button"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        filter();
      });
    });
  }

  /* 5. Sponsors: the school's own, then Striv's (both set in WordPress) */
  function schoolSponsors(s) {
    var box = $("#right-ads");
    if (!box || !s.sponsors) return;
    if (!s.sponsors.length) { drop(box); return; }   // no Sponsors card
    box.innerHTML = s.sponsors.map(function (sp) {
      var img = '<img src="' + esc(sp.image) + '" alt="' + esc(sp.name || "Sponsor") + '" />';
      return '<div class="ad-group"><div class="g"><div class="g-single">' +
        (sp.link ? '<a href="' + esc(sp.link) + '" target="_blank" rel="noopener sponsored">' + img + "</a>" : img) + "</div></div></div>";
    }).join("");
  }

  function run() {
    addColors();
    rebuildLists();
    var games = allGames();
    homeSchedule(games);
    schedulePage(games);
    var key = window.STRIV_SCHOOL_PAGE;
    if (key) {
      var s = SCHOOLS.filter(function (x) { return x.key === key; })[0];
      if (s) {
        (s.saved ? fillBasics : fillChannelPage)(s);   // saved schools keep their real videos
        schoolSchedule(s);
        schoolSponsors(s);
      }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
