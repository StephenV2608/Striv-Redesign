/* ======================================================================
   Striv 2026 Demo: the "Broadcast" scorebug for the Striv scoreboard app.

   A TV-style bug: two team-color panels side by side (logo, name, timeout
   ticks, score), with a dark strip under them for the period, the clock
   and the situation (down & distance in football, outs and count in
   baseball). It adds "Design: Broadcast" to the app's Design menus.

   It doesn't keep its own game data. It reads the Mark I board (which the
   app keeps up to date whatever design is showing) a few times a second and
   copies the names, scores, clock, timeouts and possession across, so every
   control in the app works with it.

   Demo only: the build copies this file to scoreboard/broadcast.js and the
   theme loads it after the app (inc/scoreboard.php).
   ====================================================================== */
(function () {
  if (window.__srdBroadcast) return;
  window.__srdBroadcast = true;
  var ID = "broadcastbug";
  var OTHERS = ["oldscorewindow", "newscorewindow", "stackscorewindow", "wideoverlay", "basicboard"];
  var viewer = document.body.classList.contains("s26d-viewer");

  /* ---------- Look ---------- */
  var css = [
    "#broadcastbug{position:absolute;top:34px;left:44px;width:760px;height:96px;font-family:SportsMyriadPro,'Arial Narrow',Arial,sans-serif;color:#fff;z-index:4;pointer-events:none;-webkit-font-smoothing:antialiased}",
    "body.s26d-viewer #broadcastbug{top:auto;left:50%;bottom:calc(5.5vh);transform:translateX(-50%) scale(var(--bb-scale,1));transform-origin:50% 100%}",
    "#broadcastbug *{box-sizing:border-box;margin:0;padding:0}",
    "#broadcastbug .bb-main{position:absolute;top:0;left:0;right:0;height:60px;display:flex;box-shadow:0 4px 14px rgba(0,0,0,.45)}",
    "#broadcastbug .bb-team{position:relative;flex:1 1 50%;display:flex;align-items:stretch;overflow:visible}",
    "#broadcastbug .bb-home{flex-direction:row}",
    "#broadcastbug .bb-away{flex-direction:row-reverse}",
    "#broadcastbug .bb-logo{position:absolute;top:-16px;width:92px;height:92px;display:flex;align-items:center;justify-content:center;z-index:2}",
    "#broadcastbug .bb-home .bb-logo{left:-44px}",
    "#broadcastbug .bb-away .bb-logo{right:-44px}",
    "#broadcastbug .bb-logo img{max-width:100%;max-height:100%;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(0,0,0,.55))}",
    "#broadcastbug .bb-logo.none{display:none}",
    "#broadcastbug .bb-id{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;min-width:0}",
    "#broadcastbug .bb-home .bb-id{align-items:flex-end;padding:0 14px 0 64px}",
    "#broadcastbug .bb-away .bb-id{align-items:flex-start;padding:0 64px 0 14px}",
    "#broadcastbug .bb-logo.none + .bb-id{padding-left:18px;padding-right:18px}",
    "#broadcastbug .bb-name{font-size:27px;font-weight:bolder;line-height:1;letter-spacing:.2px;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;transform:scaleX(.9)}",
    "#broadcastbug .bb-home .bb-name{transform-origin:100% 50%}",
    "#broadcastbug .bb-away .bb-name{transform-origin:0 50%}",
    "#broadcastbug .bb-tos{display:flex;gap:5px;margin-top:6px;height:4px}",
    "#broadcastbug .bb-to{width:20px;height:4px;border-radius:1px;background:currentColor;opacity:.95}",
    "#broadcastbug .bb-to.used{opacity:.22}",
    "#broadcastbug .bb-score{position:relative;flex:0 0 78px;display:flex;align-items:center;justify-content:center;font-size:46px;font-weight:bolder;line-height:1;background:rgba(0,0,0,.18)}",
    "#broadcastbug .bb-poss{position:absolute;left:10px;right:10px;bottom:0;height:5px;background:var(--bb-poss,#ffc72c);display:none}",
    "#broadcastbug .bb-team.has-ball .bb-poss{display:block}",
    "#broadcastbug .bb-strip{position:absolute;top:60px;left:50%;transform:translateX(-50%);height:34px;display:flex;align-items:stretch;background:#141418;border:1px solid rgba(255,255,255,.28);border-top:0;border-radius:0 0 6px 6px;box-shadow:0 4px 12px rgba(0,0,0,.4);white-space:nowrap}",
    "#broadcastbug .bb-cell{display:flex;align-items:center;justify-content:center;padding:0 20px;min-width:88px;font-size:21px;font-weight:bolder;line-height:1;text-transform:uppercase}",
    "#broadcastbug .bb-cell + .bb-cell{border-left:1px solid rgba(255,255,255,.14)}",
    "#broadcastbug .bb-clock{min-width:96px;font-variant-numeric:tabular-nums}",
    "#broadcastbug .bb-sit:empty{display:none}",
    "#broadcastbug .bb-clocktext:empty{display:none}",
    "#broadcastbug .bb-clock.text .bb-mmss{display:none}",
    "#broadcastbug .bb-mark{padding:0 12px;min-width:0}",
    "#broadcastbug .bb-mark img{height:16px;width:auto;filter:brightness(0) invert(1);opacity:.85}"
  ].join("\n");
  var st = document.createElement("style");
  st.id = "broadcastbug-style";
  st.textContent = css;
  document.head.appendChild(st);

  function team(side) {
    return '<div class="bb-team bb-' + side + '">' +
      '<div class="bb-logo none"><img alt=""></div>' +
      '<div class="bb-id"><div class="bb-name"></div><div class="bb-tos"></div></div>' +
      '<div class="bb-score">0<span class="bb-poss"></span></div>' +
      "</div>";
  }
  if (!document.getElementById(ID)) {
    var wide = document.getElementById("wideoverlay");
    var bug = document.createElement("div");
    bug.id = ID;
    bug.style.visibility = "hidden";
    bug.innerHTML = '<div class="bb-main">' + team("home") + team("away") + "</div>" +
      '<div class="bb-strip"><div class="bb-cell bb-period"></div>' +
      // The app's clock writes to "<design>scoreminute" etc., so these ids keep it ticking here
      '<div class="bb-cell bb-clock"><span class="bb-mmss"><span id="broadcastscoreminute"></span><span id="broadcastscoredivide">:</span>' +
      '<span id="broadcastscoresecond"></span></span><span class="bb-clocktext"></span></div>' +
      '<div class="bb-cell bb-sit"></div><div class="bb-cell bb-mark"><img src="strivlogo-2.png" alt="Striv"></div></div>';
    if (wide && wide.parentNode) wide.parentNode.insertBefore(bug, wide.nextSibling);
    else document.body.appendChild(bug);
  }

  /* The overlay (Wirecast) page: it only shows copies of the controller's
     boards, so all it needs is the size (the bug scales with the window). */
  function scale() {
    var s = Math.max(0.55, Math.min(1.5, window.innerWidth / 1600));
    document.documentElement.style.setProperty("--bb-scale", s.toFixed(3));
  }
  if (viewer) {
    scale();
    window.addEventListener("resize", scale);
    return;
  }

  /* ---------- Design menus ---------- */
  ["input_scoreboard", "lightbox_scoreboard_sel"].forEach(function (sid) {
    var sel = document.getElementById(sid);
    if (!sel || sel.querySelector('option[value="broadcast"]')) return;
    var o = document.createElement("option");
    o.value = "broadcast";
    o.textContent = "Design: Broadcast";
    sel.appendChild(o);
  });
  // The app looks up the chosen design's controls; Broadcast shares Mark I's
  if (window.inputs && inputs.mark && !inputs.broadcast) inputs.broadcast = inputs.mark;

  // The app keeps each game's team colors inside customizeColors(), so note them as they're set
  var colors = { home: "", away: "", hometext: "", awaytext: "" };
  if (typeof window.customizeColors === "function" && !window.customizeColors.__bb) {
    var origColors = window.customizeColors;
    window.customizeColors = function (config) {
      try {
        var v = function (sel) { var x = $(sel).val(); return x ? String(x).replace("#", "") : ""; };
        if (typeof config !== "undefined" && config) {
          colors = { home: config.home, away: config.away, hometext: config.hometext || "", awaytext: config.awaytext || "" };
        } else {
          colors = { home: v(".lb_customcolor.home"), away: v(".lb_customcolor.away"), hometext: v(".lb_customtextcolor.home"), awaytext: v(".lb_customtextcolor.away") };
        }
      } catch (e) { /* keep the last colors */ }
      return origColors.apply(this, arguments);
    };
    window.customizeColors.__bb = true;
  }

  function showing() { return window.scoreboardVisible === "broadcast"; }
  function enforce() {
    var bug = document.getElementById(ID);
    if (!bug) return;
    if (showing()) {
      OTHERS.forEach(function (o) { var e = document.getElementById(o); if (e && e.style.visibility !== "hidden") e.style.visibility = "hidden"; });
      if (bug.style.visibility !== "visible") bug.style.visibility = "visible";
    } else if (bug.style.visibility !== "hidden") {
      bug.style.visibility = "hidden";
    }
  }
  if (typeof window.SetScoreboard === "function" && !window.SetScoreboard.__bb) {
    var orig = window.SetScoreboard;
    // Carry the clock across: the app only updates the visible design's clock
    var copyClock = function (from, to) {
      ["minute", "divide", "second"].forEach(function (k) {
        var a = document.getElementById(from + "score" + k), b = document.getElementById(to + "score" + k);
        if (a && b && a.innerHTML !== "") b.innerHTML = a.innerHTML;
      });
    };
    window.SetScoreboard = function (id) {
      var prev = window.scoreboardVisible;
      if (id === "broadcast" && prev && prev !== "broadcast") copyClock(prev, "broadcast");
      if (prev === "broadcast" && id !== "broadcast") copyClock("broadcast", id);
      var r = orig.apply(this, arguments);
      enforce();
      sync(true);
      return r;
    };
    window.SetScoreboard.__bb = true;
  }

  /* ---------- Copying the game across ---------- */
  function txt(sel) { var e = document.querySelector(sel); return e ? e.textContent.replace(/\s+/g, " ").trim() : ""; }
  function shown(e) { return !!e && getComputedStyle(e).display !== "none"; }
  function hex(h) { h = String(h || "").replace("#", ""); return /^[0-9a-f]{6}$/i.test(h) ? h : (/^[0-9a-f]{3}$/i.test(h) ? h.replace(/./g, "$&$&") : "666666"); }
  function lum(h) {
    h = hex(h);
    var c = [0, 2, 4].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function shade(h, f) {   // f < 0 darker, f > 0 lighter
    h = hex(h);
    return "#" + [0, 2, 4].map(function (i) {
      var v = parseInt(h.substr(i, 2), 16);
      v = f < 0 ? v * (1 + f) : v + (255 - v) * f;
      return ("0" + Math.round(v).toString(16)).slice(-2);
    }).join("");
  }
  function teamColor(h) { h = hex(h); return h === "000000" ? "2a2a2e" : h; }
  function logoOf(side) {
    var e = document.querySelector("#wide" + side + "cont .wideteamlogo");
    if (!e) return "";
    var bg = getComputedStyle(e).backgroundImage;
    var m = bg && bg.match(/url\(["']?(.*?)["']?\)/);
    return m ? m[1] : "";
  }
  // No color chosen yet: the school's own primary color
  function schoolColor(side) {
    try { var a = teamSel[side] && $(teamSel[side]).data("abbr"); var c = a && schoolColors.fromAbbr(a); return c ? c.c1 : ""; }
    catch (e) { return ""; }
  }
  function tos() {
    try {
      var t = inputs._base.timeouts.tabs[0].input;
      return { total: +t.totaltimeouts.getValue() || 0, home: +t.hometimeouts.getValue() || 0, away: +t.awaytimeouts.getValue() || 0 };
    } catch (e) { return { total: 0, home: 0, away: 0 }; }
  }
  function situation() {
    var sport = window.currentSport && currentSport.taxonomy;
    try {
      if (sport === "football" && window.Football && Football.getYardMessage) return Football.getYardMessage();
    } catch (e) { /* not started yet */ }
    var bb = document.getElementById("widebaseball");
    if (shown(bb)) return (txt("#widebaseball .outs") + " " + txt("#widebaseball .meta")).trim();
    return "";
  }
  function period() {
    var bb = document.getElementById("widebaseball");
    if (shown(bb)) return txt("#widebaseball .wideperiod");
    return txt("#wideoverlay .upper-meta .wideperiod");
  }
  // Words in place of the clock: overtime labels and volleyball set scores (written to Mark I's clock)
  function clockText() {
    if (document.querySelector("#widetime .temp")) return txt("#widetime .temp");
    var sport = window.currentSport && currentSport.taxonomy;
    if (sport === "volleyball") return txt("#widetime");
    return "";
  }
  function clock() {
    if (shown(document.getElementById("widebaseball"))) return "";
    return txt("#broadcastbug .bb-mmss") || "\u00a0";
  }

  var last = "";
  function paint(side, d) {
    var root = document.querySelector("#" + ID + " .bb-" + side);
    var col = teamColor(d.color);
    // The team's own text color if it reads on the panel, else white or near-black, whichever reads better
    var ratio = function (a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    var tc = String(d.text || "").replace("#", "");
    var fg = /^[0-9a-f]{6}$/i.test(tc) && ratio(tc, col) >= 3 ? "#" + tc : (ratio("ffffff", col) >= ratio("111111", col) ? "#fff" : "#111");
    root.style.background = "linear-gradient(180deg," + shade(col, 0.12) + " 0%,#" + col + " 55%," + shade(col, -0.22) + " 100%)";
    root.style.color = fg;
    // Possession bar: gold, or the text color on a gold-ish team
    root.style.setProperty("--bb-poss", ratio("ffc72c", col) >= 1.8 ? "#ffc72c" : fg);
    root.querySelector(".bb-name").textContent = d.name;
    root.querySelector(".bb-score").firstChild.nodeValue = d.score;
    var lg = root.querySelector(".bb-logo");
    if (d.logo) { lg.classList.remove("none"); var im = lg.querySelector("img"); if (im.getAttribute("src") !== d.logo) im.setAttribute("src", d.logo); }
    else lg.classList.add("none");
    var box = root.querySelector(".bb-tos"), h = "";
    for (var i = 0; i < d.total; i++) h += '<span class="bb-to' + (i >= d.left ? " used" : "") + '"></span>';
    box.innerHTML = h;
    root.classList.toggle("has-ball", !!d.ball);
  }
  function sync(force) {
    enforce();
    if (!showing() && !force) return;
    var t = tos();
    var s = {
      home: { name: txt("#widehomename"), score: txt("#widehomescore") || "0", color: colors.home || schoolColor("home"), text: colors.hometext, logo: logoOf("home"), total: t.total, left: t.home, ball: !!document.querySelector("#widehomecont .possession.active") },
      away: { name: txt("#wideawayname"), score: txt("#wideawayscore") || "0", color: colors.away || schoolColor("away"), text: colors.awaytext, logo: logoOf("away"), total: t.total, left: t.away, ball: !!document.querySelector("#wideawaycont .possession.active") },
      period: period(), clock: clock(), ctext: clockText(), sit: situation()
    };
    var sig = JSON.stringify(s);
    if (sig === last) return;
    last = sig;
    paint("home", s.home);
    paint("away", s.away);
    var b = document.getElementById(ID);
    b.querySelector(".bb-period").textContent = s.period;
    var c = b.querySelector(".bb-clock");
    c.querySelector(".bb-clocktext").textContent = s.ctext;
    c.classList.toggle("text", !!s.ctext);
    c.style.display = s.clock || s.ctext ? "" : "none";
    b.querySelector(".bb-sit").textContent = s.sit;
  }
  setInterval(sync, 150);
  sync(true);
})();
