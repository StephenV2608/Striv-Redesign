/* ======================================================================
   Striv Redesign: the demo dashboard layout on striv.tv's real dashboard.

   Adds, around Striv's own dashboard (which it never replaces):
     - "<School>" in bold in the top bar
     - MAIN / ACCOUNT labels in the sidebar
     - on the home screen: "Welcome back", the Striv Score card, three
       analytics cards (last 7 days vs the 7 before), "Quick actions" above
       Striv's own cards, and the score breakdown + leaderboard below them
   New buttons forward their click to Striv's own sidebar links, the same way
   Striv's home cards do, so all navigation stays Striv's.
   New elements never use the class "item": Striv hides every .item when it
   switches screens.

   Numbers come from the same public Striv services the demo used:
   ws.striv.tv (Striv Score, leaderboard) and striv.tv's analytics API.
   ====================================================================== */
(function () {
  var SCORE_URL = "https://ws.striv.tv/points/build-threshold-report.php";
  var THRESH_URL = "https://ws.striv.tv/points/get-threshold-report.php";
  var ANALYTICS_URL = "https://striv.tv/wp-content/themes/striv/apis/analytics/get-analytics.php";
  var LOGO_URL = "https://striv.tv/wp-content/uploads/school-logos/Logo-";
  var MAX = 8, CIRC = 364.4;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function ymd(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function getJSON(url) {
    return fetch(url, { credentials: "omit" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { return JSON.parse(t); });
  }
  function countUp(node, to, decimals, ms) {
    var fmt = function (v) { return v.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }); };
    if (reduce) { node.textContent = fmt(to); return; }
    var start = performance.now();
    (function step(now) {
      var p = Math.min(1, (now - start) / ms);
      node.textContent = fmt(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(start);
  }

  function init() {
    var home = $("#page-home"), side = $("#sidebar-options");
    if (!home || !side || document.body.classList.contains("sd-demo")) return;
    document.body.classList.add("sd-demo");

    // Open one of Striv's screens through its own sidebar link (what its home cards do)
    function go(rel) { var a = side.querySelector('a[rel="' + rel + '"]'); if (a) a.click(); }

    /* ---------- Top bar: "York Dukes Dashboard" -> "<b>York Dukes</b> Dashboard" ---------- */
    var h1 = $("#title-area h1.channel"), name = "";
    if (h1) {
      var t = h1.textContent.replace(/\s+/g, " ").trim(), m = t.match(/^(.*?)\s*Dashboard$/i);
      name = m ? m[1] : t;
      if (m && name) {
        h1.textContent = "";
        var b = document.createElement("b"); b.textContent = name;
        h1.appendChild(b); h1.appendChild(document.createTextNode(" Dashboard"));
      }
    }

    /* ---------- Sidebar: labels, and icons where Striv's are blank ---------- */
    function label(text, before) { if (before) side.insertBefore(el("div", "sd-nav-label", esc(text)), before); }
    label("Main", side.firstElementChild);
    var settingsSpan = side.querySelector("a > span.settings");
    if (settingsSpan) label("Account", settingsSpan.parentNode);
    var ICONS = {
      home: '<svg viewBox="0 0 24 24" fill="none" stroke="#f98315" stroke-width="2.2"><path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
      settings: '<svg viewBox="0 0 24 24" fill="none" stroke="#f98315" stroke-width="2.2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>'
    };
    Object.keys(ICONS).forEach(function (k) {
      var sp = side.querySelector("a > span." + k);
      if (sp && !sp.querySelector("img")) {            // only where Striv shows no image of its own
        sp.classList.add("sd-replaced");
        sp.parentNode.insertBefore(el("span", "sd-ico", ICONS[k]), sp);
      }
    });

    /* ---------- Home screen ---------- */
    var firstCard = home.querySelector(".home-card");
    var cards = home.querySelectorAll(".home-card");
    var lastCard = cards[cards.length - 1];

    var hello = el("div", "sd-wide sd-hello",
      '<h2>Welcome back' + (name ? ', <span class="sd-grad">' + esc(name) + '</span>' : '') + '</h2>' +
      '<p>Here\'s how your channel is doing this week.</p>' +
      '<p class="sd-live"><span class="sd-dot"></span><span class="sd-live-text">Loading live stats…</span></p>');

    var stats = el("div", "sd-wide sd-stats",
      '<div class="sd-stat sd-score" role="button" tabindex="0" title="Open Analytics">' +
        '<svg class="sd-gauge" viewBox="0 0 140 140" aria-hidden="true"><defs><linearGradient id="sd-gauge-grad" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#ffad5c"/><stop offset=".5" stop-color="#f98315"/><stop offset="1" stop-color="#ff3d6e"/></linearGradient></defs>' +
        '<circle class="sd-track" cx="70" cy="70" r="58" fill="none" stroke-width="12"/>' +
        '<circle class="sd-meter" cx="70" cy="70" r="58" fill="none" stroke-width="12" stroke="url(#sd-gauge-grad)" transform="rotate(-90 70 70)" stroke-dasharray="364.4" stroke-dashoffset="364.4"/>' +
        '<text x="70" y="72" text-anchor="middle" class="sd-num">–</text><text x="70" y="92" text-anchor="middle" class="sd-sub">OUT OF 8</text></svg>' +
        '<div><div class="sd-label">Striv Score <span class="sd-muted">Last 30 days</span></div><div class="sd-rank sd-rank-line">Loading…</div><div class="sd-rank sd-boost"></div></div>' +
      '</div>' +
      stat("users", "Web &amp; Mobile Users", "#f98315") +
      stat("plays", "Web &amp; Mobile Plays", "#ff3d6e") +
      stat("ott", "OTT (Roku + Fire)", "#7b4dff"));
    function stat(id, title, color) {
      return '<div class="sd-stat" data-stat="' + id + '"><div class="sd-label">' + title + ' <span class="sd-muted">Last 7 days</span></div>' +
        '<div class="sd-value"><span class="sd-count">–</span><span class="sd-delta"></span></div>' +
        '<svg class="sd-spark" viewBox="0 0 200 46" preserveAspectRatio="none" aria-hidden="true"><path stroke="' + color + '" d=""/></svg></div>';
    }
    var section = el("div", "sd-wide sd-section", "<h3>Quick actions</h3><span>Everything you need for game day</span>");

    var two = el("div", "sd-wide sd-two",
      '<div class="sd-box"><h4>Score breakdown <span>· this month</span></h4><div class="sd-breakdown"><p class="sd-note">Loading…</p></div>' +
        '<div class="sd-btns"><a class="sd-btn" data-sd-go="manage-events">+ Add event</a><a class="sd-btn sd-ghost" data-sd-go="scoreboard-form">Open scoreboard</a></div></div>' +
      '<div class="sd-box"><h4>Leaderboard</h4><div class="sd-board"><p class="sd-note">Loading…</p></div></div>');

    home.insertBefore(hello, firstCard || null);
    home.insertBefore(stats, firstCard || null);
    home.insertBefore(section, firstCard || null);
    if (lastCard && lastCard.nextSibling) home.insertBefore(two, lastCard.nextSibling); else home.appendChild(two);

    var scoreCard = $(".sd-score", stats);
    scoreCard.addEventListener("click", function () { go("dc-analytics"); });
    scoreCard.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go("dc-analytics"); } });
    Array.prototype.forEach.call(two.querySelectorAll("[data-sd-go]"), function (a) {
      a.addEventListener("click", function (e) { e.preventDefault(); go(a.getAttribute("data-sd-go")); });
    });

    /* ---------- Live numbers ---------- */
    var POST_ID = postId();
    var liveNote = $(".sd-live", hello), liveText = $(".sd-live-text", hello);

    function loadScore() {
      return Promise.all([getJSON(SCORE_URL + "?pid=" + POST_ID), getJSON(SCORE_URL), getJSON(THRESH_URL)]).then(function (res) {
        var me = res[0] || {}, board = Array.isArray(res[1]) ? res[1] : [], thresholds = (res[2] && res[2].thresholds) || [];
        var score = +me.SCOREover30 || 0;
        $(".sd-meter", stats).style.strokeDashoffset = CIRC * (1 - Math.min(score, MAX) / MAX);
        if (me.PostID) countUp($(".sd-num", stats), score, 2, 1400); else $(".sd-num", stats).textContent = "–";   // not in Striv's score system
        var rank = $(".sd-rank-line", stats);
        rank.innerHTML = me.rank ? "Rank <b>#" + esc(me.rank) + "</b> of " + board.length + " schools" : "Not ranked yet";

        var FIELDS = { 1: "LIVESCORE", 2: "OVERLAYSCORE", 3: "VIEWERSCORE", 4: "LOGINSCORE", 5: "EVENTSCORE", 6: "RCSSCORE" };
        var rows = [], best = null;
        thresholds.forEach(function (th) {
          var f = FIELDS[th.ID]; if (!f) return;
          var max = +th.DefaultValue || 1, got = +me[f] || 0, pct = Math.min(100, got / max * 100);
          rows.push('<div class="sd-metric"><div class="sd-mtop"><span>' + esc(th.Name) + '</span><span>' + got.toFixed(2) + ' / ' + max.toFixed(2) +
            '</span></div><div class="sd-bar"><i data-w="' + pct.toFixed(1) + '"></i></div></div>');
          if (!best || max - got > best.gap) best = { gap: max - got, name: th.Name };
        });
        var bd = $(".sd-breakdown", two);
        bd.innerHTML = rows.join("") || '<p class="sd-note">No breakdown available.</p>';
        setTimeout(function () { Array.prototype.forEach.call(bd.querySelectorAll(".sd-bar i"), function (i) { i.style.width = i.getAttribute("data-w") + "%"; }); }, 80);
        $(".sd-boost", stats).innerHTML = best && best.gap > 0.01 ? "Biggest boost: <b>" + esc(best.name) + "</b>" : "";

        var top = board.slice(0, 5), inTop = top.some(function (s) { return String(s.PostID) === String(me.PostID); });
        var lb = top.map(function (s, n) { return leaderRow(n + 1, s, String(s.PostID) === String(me.PostID)); });
        if (!inTop && me.PostID) lb.push(leaderRow(me.rank, me, true));
        $(".sd-board", two).innerHTML = lb.join("") || '<p class="sd-note">No leaderboard yet.</p>';
      });
    }
    function leaderRow(pos, s, isMe) {
      return '<div class="sd-leader' + (isMe ? ' sd-me' : '') + '"><span class="sd-pos">' + esc(pos) + '</span>' +
        '<img src="' + esc(LOGO_URL + encodeURIComponent(s.Abbreviation || "") + ".png") + '" alt="" onerror="this.style.visibility=\'hidden\'">' +
        '<span class="sd-nm">' + esc(s.SchoolName) + '</span><span class="sd-pts">' + (+s.SCOREover30 || 0).toFixed(2) + '</span></div>';
    }
    function loadMetric(metric) {
      var end = new Date(), start = new Date(end.getTime() - 13 * 864e5);
      return getJSON(ANALYTICS_URL + "?metric=" + encodeURIComponent(metric) + "&post_id=" + encodeURIComponent(POST_ID) +
        "&start_date=" + ymd(start) + "&end_date=" + ymd(end)).then(function (rows) {
        var byDay = {};
        (Array.isArray(rows) ? rows : []).forEach(function (r) { byDay[r.date] = (byDay[r.date] || 0) + (+r.value || 0); });
        var days = [];
        for (var i = 13; i >= 0; i--) days.push(byDay[ymd(new Date(end.getTime() - i * 864e5))] || 0);
        return days;                                      // 14 days, oldest first
      });
    }
    function showStat(id, days) {
      var box = stats.querySelector('[data-stat="' + id + '"]');
      var sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
      var before = sum(days.slice(0, 7)), week = days.slice(7), now = sum(week);
      countUp($(".sd-count", box), now, 0, 1100);
      var delta = $(".sd-delta", box);
      if (before > 0) {
        var pct = Math.round((now - before) / before * 100);
        delta.className = "sd-delta " + (pct >= 0 ? "sd-up" : "sd-down");
        delta.textContent = (pct >= 0 ? "▲ " : "▼ ") + Math.abs(pct) + "%";
      } else { delta.className = "sd-delta"; delta.textContent = ""; }
      var max = Math.max.apply(null, week.concat([1]));
      $("path", box).setAttribute("d", week.map(function (v, i) { return (i ? "L" : "M") + (i * 200 / 6).toFixed(1) + " " + (42 - v / max * 36).toFixed(1); }).join(" "));
    }
    function failStat(id) { var box = stats.querySelector('[data-stat="' + id + '"]'); $(".sd-count", box).textContent = "–"; }
    function loadAnalytics() {
      return Promise.all([
        loadMetric("ga4:impressions").then(function (d) { showStat("users", d); }, function () { failStat("users"); }),
        loadMetric("dacast:visitorsperperiod").then(function (d) { showStat("plays", d); }, function () { failStat("plays"); }),
        Promise.all([loadMetric("roku:visitorsperperiod"), loadMetric("fire:visitorsperperiod")])
          .then(function (r) { showStat("ott", r[0].map(function (v, i) { return v + r[1][i]; })); }, function () { failStat("ott"); })
      ]);
    }
    function refresh() {
      if (!POST_ID) {
        liveText.textContent = "Live stats aren't available for this account.";
        ["users", "plays", "ott"].forEach(failStat);
        $(".sd-rank-line", stats).textContent = "Not ranked yet";
        return;
      }
      Promise.all([loadScore(), loadAnalytics()]).then(function () {
        liveNote.classList.remove("sd-err");
        liveText.textContent = "Live · updated " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      }).catch(function () {
        liveNote.classList.add("sd-err");
        liveText.textContent = "Couldn't load live stats right now.";
      });
    }
    refresh();
    setInterval(function () { if (!document.hidden) refresh(); }, 5 * 60 * 1000);
  }

  // The school's channel ID, as Striv's own dashboard forms send it
  function postId() {
    var i = document.querySelector('input[name="channel_id"]');
    if (i && /^\d+$/.test(i.value)) return i.value;
    var d = document.querySelector("[data-channelid]");
    return d && /^\d+$/.test(d.getAttribute("data-channelid")) ? d.getAttribute("data-channelid") : "";
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
