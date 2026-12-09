/* ======================================================================
   Striv Redesign: the demo dashboard layout on striv.tv's real dashboard.

   Adds, around Striv's own dashboard (which it never replaces):
     - "<School>" in bold in the top bar
     - MAIN / ACCOUNT labels in the sidebar
     - on the home screen: "Welcome back", the Striv Score card, three
       analytics cards (last 7 days vs the 7 before), "Quick actions" (Striv's
       own cards, moved into the demo's order and grid, plus BroadcastOps),
       and the score breakdown + leaderboard below them
     - a search box in the top bar that filters the Quick actions
     - "Get Equipment": for now opens a box to email Taylor or Nathan
       (in place of the strivav.com equipment list)
     - a menu button on phones that opens the sidebar as a panel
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
  // Bundled images (assets/img/), found from this script's own address
  var IMG = (function () {
    var src = document.currentScript && document.currentScript.src;
    return src ? src.split("?")[0].replace(/[^\/]*$/, "img/") : "";
  })();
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

  /* ---------- Get equipment: email Taylor or Nathan ----------
     EQUIP_BOX = false puts it back: the Equipment card links to strivav.com again. */
  var EQUIP_BOX = true;
  var PEOPLE = [
    { first: "Taylor", name: "Taylor Siebert", role: "CEO", email: "taylor@striv.education", photo: "https://striv.tv/wp-content/uploads/2023/01/Taylor-1-300x300.png" },
    { first: "Nathan", name: "Nathan Ladehoff", role: "President, Striv Education", email: "nathan@striv.education", photo: "https://striv.tv/wp-content/uploads/2023/01/Hoosier-1-300x300.png" }
  ];
  var equipBox = null;
  function srdEquipment(schoolName) {
    var school = schoolName || "our school";
    if (!equipBox) {
      equipBox = document.createElement("dialog");
      equipBox.id = "srd-equip";
      equipBox.setAttribute("aria-labelledby", "srd-equip-title");
      document.body.appendChild(equipBox);
      equipBox.addEventListener("click", function (ev) { if (ev.target === equipBox) equipBox.close(); });   // click outside
    }
    equipBox.innerHTML = '<div class="eq-in"><button type="button" class="eq-x" aria-label="Close">&times;</button>' +
      '<h2 id="srd-equip-title" tabindex="-1" autofocus>Get equipment</h2>' +
      '<p>Send Taylor or Nathan a message and they\'ll help ' + esc(school) + ' get the right gear for your broadcasts.</p>' +
      '<div class="eq-list">' + PEOPLE.map(function (p) {
        var subject = "Equipment for " + school;
        var body = "Hi " + p.first + ",\n\nWe'd like help getting equipment for " + school + "'s broadcasts.\n\nWhat we're looking for:\n\n\nThanks!";
        var href = "mailto:" + p.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        return '<div class="eq-person"><div class="eq-av" aria-hidden="true">' + esc(p.first[0]) + (p.photo ? '<img src="' + esc(p.photo) + '" alt="" onerror="this.remove()">' : '') + '</div>' +
          '<div class="eq-who"><strong>' + esc(p.name) + '</strong><span>' + esc(p.role) + ' · ' + esc(p.email) + '</span></div>' +
          '<div class="eq-btns"><a class="eq-btn" href="' + esc(href) + '">Message ' + esc(p.first) + '</a>' +
          '<button type="button" class="eq-btn eq-copy" data-email="' + esc(p.email) + '" aria-label="Copy ' + esc(p.first) + '\'s email">Copy</button></div></div>';
      }).join("") + '</div></div>';
    equipBox.querySelector(".eq-x").onclick = function () { equipBox.close(); };
    Array.prototype.forEach.call(equipBox.querySelectorAll(".eq-copy"), function (b) {
      b.onclick = function () {
        var done = function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1600); };
        if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.email).then(done, function () { prompt("Email:", b.dataset.email); });
        else prompt("Email:", b.dataset.email);
      };
    });
    if (equipBox.showModal) equipBox.showModal(); else equipBox.setAttribute("open", "");
  }
  window.srdEquipment = srdEquipment;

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
      settings: '<svg viewBox="0 0 24 24" fill="none" stroke="#f98315" stroke-width="2.2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'
    };
    Object.keys(ICONS).forEach(function (k) {
      var sp = side.querySelector("a > span." + k);
      if (sp && !sp.querySelector("img")) {            // only where Striv shows no image of its own
        sp.classList.add("sd-replaced");
        sp.parentNode.insertBefore(el("span", "sd-ico", ICONS[k]), sp);
      }
    });

    // Home starts highlighted, as in the demo (Striv moves "active" when you switch screens)
    if (!side.querySelector("a.active")) { var homeLink = side.querySelector('a[rel="page-home"]'); if (homeLink) homeLink.classList.add("active"); }

    /* ---------- Phones: menu button that opens the sidebar ---------- */
    var title = $("#title-area");
    if (title) {
      var menu = el("button", "sd-menu-btn", '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>');
      menu.type = "button"; menu.setAttribute("aria-label", "Menu"); menu.setAttribute("aria-expanded", "false");
      title.insertBefore(menu, title.firstChild);
      var setNav = function (open) { document.body.classList.toggle("sd-nav-open", open); menu.setAttribute("aria-expanded", open ? "true" : "false"); };
      menu.addEventListener("click", function (e) { e.stopPropagation(); setNav(!document.body.classList.contains("sd-nav-open")); });
      side.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("a"); if (a && !a.querySelector(".down")) setNav(false); });
    }

    /* ---------- Home screen ---------- */
    var firstCard = home.querySelector(".home-card");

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
        '<div><div class="sd-label">Striv Score · 30 days</div><div class="sd-rank sd-rank-line">Loading…</div><div class="sd-rank sd-boost"></div></div>' +
      '</div>' +
      stat("users", "Web &amp; Mobile Users", "#f98315") +
      stat("plays", "Web &amp; Mobile Plays", "#ff3d6e") +
      stat("ott", "OTT (Roku + Fire)", "#7b4dff"));
    function stat(id, title, color) {
      return '<div class="sd-stat" data-stat="' + id + '"><div class="sd-label">' + title + ' <span class="sd-muted">· 7 days</span></div>' +
        '<div class="sd-value"><span class="sd-count">–</span><span class="sd-delta"></span></div>' +
        '<svg class="sd-spark" viewBox="0 0 200 46" preserveAspectRatio="none" aria-hidden="true"><path stroke="' + color + '" d=""/></svg></div>';
    }
    var section = el("div", "sd-wide sd-section", "<h3>Quick actions</h3><span>Everything you need for game day</span>");
    var cardGrid = el("div", "sd-wide sd-cards");

    var two = el("div", "sd-wide sd-two",
      '<div class="sd-box"><h4>Score breakdown <span>· this month</span></h4><div class="sd-breakdown"><p class="sd-note">Loading…</p></div>' +
        '<div class="sd-btns"><a class="sd-btn" data-sd-go="manage-events">+ Add event</a><a class="sd-btn sd-ghost" data-sd-go="scoreboard-form">Open scoreboard</a></div></div>' +
      '<div class="sd-box"><h4>Leaderboard</h4><div class="sd-board"><p class="sd-note">Loading…</p></div></div>');

    home.insertBefore(hello, firstCard || null);
    home.insertBefore(stats, firstCard || null);
    home.insertBefore(section, firstCard || null);
    home.insertBefore(cardGrid, firstCard || null);
    home.insertBefore(two, cardGrid.nextSibling);

    /* ---------- Quick actions: Striv's own cards, in the demo's order and wording ----------
       The cards are moved, not copied, so Striv's click handlers and links come with them. */
    var ORDER = [
      { rel: "manage-events" }, { rel: "manage-videos" }, { rel: "upload-widget" }, { rel: "dc-analytics" },
      { rel: "post-update" }, { rel: "scoreboard-form" }, { rel: "support-form" }, { rel: "stream-elements" },
      { rel: "customize-channel", call: "Edit stream names, social handles, and more" },
      { title: /education community/i, call: "Access our community & curriculum" },
      { href: /\/channel\//, title: /striv channel/i },
      { title: /equipment/i, equip: true },
      { title: /knowledge base/i, call: "Quick how-tos and refreshers" },
      { title: /student engagement/i, call: "Build a better broadcast crew" }
    ];
    var left = Array.prototype.filter.call(home.querySelectorAll(".home-card"), function (c) { return !c.classList.contains("striv-score") && c.parentNode === home; });
    function cardTitle(c) { var t = c.querySelector(".title"); return t ? t.textContent : c.textContent; }
    function take(rule) {
      for (var i = 0; i < left.length; i++) {
        var c = left[i];
        var ok = rule.rel ? c.getAttribute("rel") === rule.rel
          : (rule.title && rule.title.test(cardTitle(c))) || (rule.href && rule.href.test(c.getAttribute("href") || ""));
        if (ok) { left.splice(i, 1); return c; }
      }
      return null;
    }
    function addCard(c, call) {
      if (call) { var cl = c.querySelector(".call"); if (cl) cl.textContent = call; }
      var ext = c.tagName === "A" && c.getAttribute("target") === "_blank";
      if (ext) c.classList.add("sd-ext");
      if (!c.querySelector(".sd-arrow")) c.appendChild(el("span", "sd-arrow", ext ? "↗" : "→"));
      cardGrid.appendChild(c);
    }
    /* "Get Equipment": for now a message to Taylor or Nathan (srdEquipment below) instead of the
       strivav.com list. Striv's own card is reused when it has one; otherwise one is added. */
    function equipCard(c) {
      var t = c.querySelector(".title"); if (t) t.textContent = "Get Equipment";
      var cl = c.querySelector(".call"); if (cl) cl.textContent = "Message Taylor or Nathan about equipment";
      if (c.tagName === "A") { c.removeAttribute("href"); c.removeAttribute("target"); }
      c.classList.add("sd-equip-card"); c.setAttribute("role", "button"); c.tabIndex = 0;
      return c;
    }
    var hadEquip = false;
    ORDER.forEach(function (rule) {
      var c = take(rule);
      if (c && rule.equip && EQUIP_BOX) { hadEquip = true; addCard(equipCard(c)); }
      else if (c) addCard(c, rule.call);
      else if (rule.equip && EQUIP_BOX) {
        hadEquip = true;
        addCard(equipCard(el("div", "home-card",
          '<p class="icon"><img src="https://striv.tv/wp-content/themes/striv/style/img/strivavthumb.png" alt=""></p>' +
          '<div class="footitle"><p class="title"></p><p class="call"></p></div>')));
      }
    });
    left.forEach(function (c) { addCard(c); });          // any card Striv adds later still shows up
    var bops = el("a", "home-card sd-bops-card",
      '<p class="icon"><img src="' + esc(IMG + "broadcastops-logo.png") + '" alt=""></p>' +
      '<div class="footitle"><p class="title">BroadcastOps</p><p class="call">Run student-led broadcasts without the chaos</p></div>');
    bops.href = "https://www.broadcast-ops.com/"; bops.target = "_blank"; bops.rel = "noopener";
    addCard(bops);

    if (EQUIP_BOX) document.addEventListener("click", function (e) {
      var c = e.target.closest && e.target.closest('.sd-equip-card, a[href*="strivav.com"]');
      if (!c) return;
      e.preventDefault(); e.stopImmediatePropagation();
      srdEquipment(name);
    }, true);
    if (EQUIP_BOX) document.addEventListener("keydown", function (e) {
      if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("sd-equip-card")) { e.preventDefault(); srdEquipment(name); }
    }, true);

    // Mouse-follow glow on the cards, at most once per frame
    var glowQueued = false, lastMove = null;
    cardGrid.addEventListener("mousemove", function (e) {
      lastMove = e; if (glowQueued) return; glowQueued = true;
      requestAnimationFrame(function () {
        glowQueued = false;
        var c = lastMove.target.closest && lastMove.target.closest(".home-card"); if (!c) return;
        var r = c.getBoundingClientRect();
        c.style.setProperty("--x", (lastMove.clientX - r.left) + "px"); c.style.setProperty("--y", (lastMove.clientY - r.top) + "px");
      });
    });

    /* ---------- Top bar search: filters the Quick actions ---------- */
    var icons = title && title.querySelector(".dash-iconset");
    if (icons) {
      var search = el("label", "sd-search",
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
        '<input type="search" placeholder="Search the dashboard…" aria-label="Search the dashboard">');
      icons.parentNode.insertBefore(search, icons);
      var input = $("input", search), empty = el("p", "sd-wide sd-none", "No matches.");
      empty.hidden = true; cardGrid.parentNode.insertBefore(empty, cardGrid.nextSibling);
      var filter = function () {
        var q = input.value.trim().toLowerCase(), shown = 0;
        if (q && home.style.display === "none") go("page-home");
        Array.prototype.forEach.call(cardGrid.children, function (c) {
          var hit = !q || c.textContent.toLowerCase().indexOf(q) !== -1;
          c.classList.toggle("sd-hide", !hit); if (hit) shown++;
        });
        empty.hidden = shown > 0;
      };
      input.addEventListener("input", filter);
      input.addEventListener("keydown", function (e) {
        if (e.key === "Escape") { input.value = ""; filter(); }
        if (e.key === "Enter") { var first = cardGrid.querySelector(".home-card:not(.sd-hide)"); if (first) { e.preventDefault(); first.click(); } }
      });
    }

    // Entrance animation, one after another (skipped for "reduce motion")
    if (!reduce) [hello].concat(Array.prototype.slice.call(stats.children), [section], Array.prototype.slice.call(cardGrid.children), Array.prototype.slice.call(two.children))
      .forEach(function (n, i) { n.classList.add("sd-rise"); n.style.animationDelay = Math.min(i * 0.04, 0.8).toFixed(2) + "s"; });

    // School color on the welcome name, as in the demo; Striv orange if the school has none
    var sc = window.StrivColors && name && StrivColors.accent(StrivColors.abbrFromName(name));
    if (sc) {
      var g = $(".sd-grad", hello);
      g.classList.add("sd-school-color"); g.style.color = sc.text; g.style.setProperty("--school-text-dark", sc.textDark); g.style.textShadow = "0 0 18px rgba(" + sc.ringRgb + ", .25)";
    }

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
        delta.textContent = (pct >= 0 ? "▲" : "▼") + Math.abs(pct) + "%";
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
