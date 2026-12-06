/* ======================================================================
   Striv 2026 Demo: extra scorebug designs for the Striv scoreboard app.

     Broadcast  two team-color panels side by side (logo, name, timeout
                ticks, score) with a strip under them for the period, clock
                and situation. Bottom center on the overlay.
     Ribbon     one slim bar: team cells in their colors, then period,
                clock and situation. Bottom left on the overlay.
     Corner     two stacked team rows with the period and clock beside them.
                Top left on the overlay.
     Split      team panels with a big logo and score either side of a
                center block: down & distance on top (in the color of the
                team with the ball), period, clock and shot clock below.
                Bottom center on the overlay.
     Pill       a compact rounded bug: short names and scores, with the clock
                in a second pill. Top left on the overlay.

   Each adds a "Design: ..." choice to the app's Design menus. None keeps its
   own game data: they read the Mark I board (which the app keeps up to date
   whatever design is showing) a few times a second and copy the names,
   scores, timeouts and possession across, so every control in the app works
   with them. The situation is down & distance in football, outs and count in
   baseball.

   Demo only: the build copies this file to scoreboard/broadcast.js and the
   theme loads it after the app (inc/scoreboard.php). The overlay copies each
   design's element (ids in scoreboard-remote.js: broadcastbug, ribbonbug,
   cornerbug, pillbug, splitbug).
   ====================================================================== */
(function () {
  if (window.__srdBroadcast) return;
  window.__srdBroadcast = true;
  var viewer = document.body.classList.contains("s26d-viewer");
  var APP_BOARDS = ["oldscorewindow", "newscorewindow", "stackscorewindow", "wideoverlay", "basicboard"];

  /* ---------- Shared pieces of markup ---------- */
  // The app's clock writes to "<design>scoreminute" etc., so each design has its own
  function clockHTML(d) {
    return '<span class="bb-mmss"><span id="' + d + 'scoreminute"></span><span id="' + d + 'scoredivide">:</span>' +
      '<span id="' + d + 'scoresecond"></span></span><span class="bb-clocktext"></span>';
  }
  var MARK = '<img src="strivlogo-2.png" alt="Striv">';
  var LOGO = '<div class="bb-logo none"><img alt=""></div>';

  var DESIGNS = [
    {
      key: "broadcast", id: "broadcastbug", label: "Broadcast",
      html: function (d) {
        function team(side) {
          return '<div class="bb-team bb-' + side + '">' + LOGO +
            '<div class="bb-id"><div class="bb-name"></div><div class="bb-tos"></div></div>' +
            '<div class="bb-score"><span class="bb-num">0</span><span class="bb-poss"></span></div></div>';
        }
        return '<div class="bb-main">' + team("home") + team("away") + "</div>" +
          '<div class="bb-strip"><div class="bb-cell bb-period"></div><div class="bb-cell bb-clock">' + clockHTML(d) + "</div>" +
          '<div class="bb-cell bb-sit"></div><div class="bb-cell bb-mark">' + MARK + "</div></div>";
      }
    },
    {
      key: "ribbon", id: "ribbonbug", label: "Ribbon",
      html: function (d) {
        function team(side) {
          return '<div class="bb-team bb-' + side + '">' + LOGO +
            '<div class="bb-id"><div class="bb-name"></div><div class="bb-tos"></div></div>' +
            '<div class="bb-score"><span class="bb-num">0</span><span class="bb-poss"></span></div></div>';
        }
        return '<div class="bb-cell bb-mark">' + MARK + "</div>" + team("home") + team("away") +
          '<div class="bb-cell bb-period"></div><div class="bb-cell bb-clock">' + clockHTML(d) + "</div>" +
          '<div class="bb-cell bb-sit"></div>';
      }
    },
    {
      key: "corner", id: "cornerbug", label: "Corner",
      html: function (d) {
        function team(side) {
          return '<div class="bb-team bb-' + side + '">' + LOGO +
            '<div class="bb-id"><div class="bb-name"></div><span class="bb-poss"></span><div class="bb-tos"></div></div>' +
            '<div class="bb-score"><span class="bb-num">0</span></div></div>';
        }
        return '<div class="bb-top"><div class="bb-rows">' + team("home") + team("away") + "</div>" +
          '<div class="bb-info"><div class="bb-period"></div><div class="bb-clock">' + clockHTML(d) + "</div></div></div>" +
          '<div class="bb-foot"><div class="bb-sit"></div><div class="bb-mark">' + MARK + "</div></div>";
      }
    },
    {
      key: "pill", id: "pillbug", label: "Pill",
      html: function (d) {
        function team(side) {
          return '<div class="bb-team bb-' + side + '">' + LOGO +
            '<div class="bb-abbr"></div>' +
            '<div class="bb-score"><span class="bb-num">0</span><span class="bb-poss"></span></div></div>';
        }
        return '<div class="bb-pill">' + team("home") + team("away") + "</div>" +
          '<div class="bb-time"><div class="bb-period"></div><div class="bb-clock">' + clockHTML(d) + "</div>" +
          '<div class="bb-sit"></div></div>';
      }
    }
    ,{
      key: "split", id: "splitbug", label: "Split",
      html: function (d) {
        function team(side) {
          return '<div class="bb-team bb-' + side + '">' + LOGO +
            '<div class="bb-score"><span class="bb-num">0</span><div class="bb-tos"></div></div></div>';
        }
        return team("home") +
          '<div class="bb-mid"><div class="bb-ban"><span class="bb-sit"></span><span class="bb-mark">' + MARK + '</span></div>' +
          '<div class="bb-row"><div class="bb-period"></div><div class="bb-clock">' + clockHTML(d) + '</div>' +
          '<div class="bb-shot"></div></div></div>' + team("away");
      }
    }
  ];

  /* ---------- Look ---------- */
  var FONT = "font-family:SportsMyriadPro,'Arial Narrow',Arial,sans-serif;";
  var css = [
    /* shared */
    ".srd-bug{position:absolute;top:34px;left:44px;" + FONT + "color:#fff;z-index:4;pointer-events:none;-webkit-font-smoothing:antialiased;white-space:nowrap;font-weight:bolder;line-height:1}",
    ".srd-bug *{box-sizing:border-box;margin:0;padding:0}",
    ".srd-bug .bb-logo{display:flex;align-items:center;justify-content:center}",
    ".srd-bug .bb-logo img{max-width:100%;max-height:100%;object-fit:contain;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5))}",
    ".srd-bug .bb-logo.none{display:none!important}",
    ".srd-bug .bb-name,.srd-bug .bb-abbr,.srd-bug .bb-period,.srd-bug .bb-sit{text-transform:uppercase}",
    ".srd-bug .bb-name{overflow:hidden;text-overflow:ellipsis;max-width:100%}",
    ".srd-bug .bb-tos{display:flex}",
    ".srd-bug .bb-to{border-radius:1px;background:currentColor;opacity:.95}",
    ".srd-bug .bb-to.used{opacity:.22}",
    ".srd-bug .bb-poss{display:none;background:var(--bb-poss,#ffc72c)}",
    ".srd-bug .bb-team.has-ball .bb-poss{display:block}",
    ".srd-bug .bb-clock{font-variant-numeric:tabular-nums}",
    ".srd-bug .bb-clocktext:empty,.srd-bug .bb-sit:empty,#broadcastbug .bb-sit:empty,#ribbonbug .bb-sit:empty{display:none}",
    ".srd-bug .bb-clock.text .bb-mmss{display:none}",
    ".srd-bug .bb-mark img{width:auto;filter:brightness(0) invert(1);opacity:.85}",

    /* Broadcast */
    "#broadcastbug{width:760px;height:96px}",
    "#broadcastbug .bb-main{position:absolute;top:0;left:0;right:0;height:60px;display:flex;box-shadow:0 4px 14px rgba(0,0,0,.45)}",
    "#broadcastbug .bb-team{position:relative;flex:1 1 50%;display:flex;align-items:stretch;background:var(--bb-grad);color:var(--bb-fg)}",
    "#broadcastbug .bb-away{flex-direction:row-reverse}",
    "#broadcastbug .bb-logo{position:absolute;top:-16px;width:92px;height:92px;z-index:2}",
    "#broadcastbug .bb-home .bb-logo{left:-44px}",
    "#broadcastbug .bb-away .bb-logo{right:-44px}",
    "#broadcastbug .bb-id{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;min-width:0}",
    "#broadcastbug .bb-home .bb-id{align-items:flex-end;padding:0 14px 0 64px}",
    "#broadcastbug .bb-away .bb-id{align-items:flex-start;padding:0 64px 0 14px}",
    "#broadcastbug .bb-logo.none + .bb-id{padding-left:18px;padding-right:18px}",
    "#broadcastbug .bb-name{font-size:27px;letter-spacing:.2px;transform:scaleX(.9)}",
    "#broadcastbug .bb-home .bb-name{transform-origin:100% 50%}",
    "#broadcastbug .bb-away .bb-name{transform-origin:0 50%}",
    "#broadcastbug .bb-tos{gap:5px;margin-top:6px;height:4px}",
    "#broadcastbug .bb-to{width:20px;height:4px}",
    "#broadcastbug .bb-score{position:relative;flex:0 0 78px;display:flex;align-items:center;justify-content:center;font-size:46px;background:rgba(0,0,0,.18)}",
    "#broadcastbug .bb-poss{position:absolute;left:10px;right:10px;bottom:0;height:5px}",
    "#broadcastbug .bb-strip{position:absolute;top:60px;left:50%;transform:translateX(-50%);height:34px;display:flex;align-items:stretch;background:#141418;border:1px solid rgba(255,255,255,.28);border-top:0;border-radius:0 0 6px 6px;box-shadow:0 4px 12px rgba(0,0,0,.4)}",
    "#broadcastbug .bb-cell{display:flex;align-items:center;justify-content:center;padding:0 20px;min-width:88px;font-size:21px}",
    "#broadcastbug .bb-cell + .bb-cell{border-left:1px solid rgba(255,255,255,.14)}",
    "#broadcastbug .bb-clock{min-width:96px}",
    "#broadcastbug .bb-mark{padding:0 12px;min-width:0}",
    "#broadcastbug .bb-mark img{height:16px}",

    /* Ribbon */
    "#ribbonbug{display:flex;align-items:stretch;height:48px;background:#121216;border-radius:5px;overflow:hidden;box-shadow:0 4px 14px rgba(0,0,0,.45)}",
    "#ribbonbug .bb-cell{display:flex;align-items:center;justify-content:center;padding:0 16px;font-size:21px}",
    "#ribbonbug .bb-cell + .bb-cell{border-left:1px solid rgba(255,255,255,.12)}",
    "#ribbonbug .bb-mark{padding:0 14px;background:#0a0a0c}",
    "#ribbonbug .bb-mark img{height:17px}",
    "#ribbonbug .bb-team{position:relative;display:flex;align-items:stretch;background:var(--bb-grad);color:var(--bb-fg)}",
    "#ribbonbug .bb-team + .bb-team{border-left:2px solid #121216}",
    "#ribbonbug .bb-logo{width:52px;padding:5px 2px 5px 8px}",
    "#ribbonbug .bb-id{display:flex;flex-direction:column;justify-content:center;padding:0 14px 0 8px;min-width:0}",
    "#ribbonbug .bb-logo.none + .bb-id{padding-left:14px}",
    "#ribbonbug .bb-name{font-size:21px;max-width:170px;transform:scaleX(.92);transform-origin:0 50%}",
    "#ribbonbug .bb-tos{gap:3px;margin-top:5px;height:3px}",
    "#ribbonbug .bb-to{width:12px;height:3px}",
    "#ribbonbug .bb-score{position:relative;min-width:54px;display:flex;align-items:center;justify-content:center;font-size:30px;padding:0 10px;background:rgba(0,0,0,.26)}",
    "#ribbonbug .bb-poss{position:absolute;left:8px;right:8px;bottom:0;height:4px}",
    "#ribbonbug .bb-period{min-width:70px}",
    "#ribbonbug .bb-clock{min-width:86px}",
    "#ribbonbug .bb-sit{color:#ffc72c}",

    /* Corner */
    "#cornerbug{width:450px;box-shadow:0 4px 14px rgba(0,0,0,.45);border-radius:4px;overflow:hidden;background:#17171c}",
    "#cornerbug .bb-top{display:flex;align-items:stretch}",
    "#cornerbug .bb-rows{flex:1 1 auto;min-width:0}",
    "#cornerbug .bb-team{display:flex;align-items:center;height:42px;background:linear-gradient(90deg,var(--bb-tc) 0 7px,transparent 7px)}",
    "#cornerbug .bb-team + .bb-team{border-top:1px solid rgba(255,255,255,.08)}",
    "#cornerbug .bb-logo{flex:0 0 46px;height:42px;padding:5px 4px 5px 12px}",
    "#cornerbug .bb-id{flex:1 1 auto;display:flex;align-items:center;gap:8px;min-width:0;padding:0 8px 0 10px}",
    "#cornerbug .bb-logo.none + .bb-id{padding-left:16px}",
    "#cornerbug .bb-name{font-size:21px;flex:0 1 auto}",
    "#cornerbug .bb-poss{flex:0 0 auto;width:8px;height:8px;border-radius:50%;background:#ffc72c}",
    "#cornerbug .bb-tos{gap:3px;margin-left:auto;color:rgba(255,255,255,.9)}",
    "#cornerbug .bb-to{width:4px;height:14px}",
    "#cornerbug .bb-score{flex:0 0 54px;align-self:stretch;display:flex;align-items:center;justify-content:center;font-size:28px;background:var(--bb-grad);color:var(--bb-fg)}",
    "#cornerbug .bb-info{flex:0 0 92px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;background:#0d0d10;border-left:1px solid rgba(255,255,255,.08)}",
    "#cornerbug .bb-period{font-size:15px;color:#ffc72c;letter-spacing:.5px}",
    "#cornerbug .bb-clock{font-size:27px}",
    "#cornerbug .bb-foot{display:flex;align-items:center;height:22px;padding:0 10px;background:#0d0d10;border-top:1px solid rgba(255,255,255,.08);font-size:14px;color:rgba(255,255,255,.9)}",
    "#cornerbug .bb-mark{margin-left:auto}",
    "#cornerbug .bb-mark img{height:12px}",

    /* Pill */
    "#pillbug{display:flex;align-items:center;gap:8px}",
    "#pillbug .bb-pill{display:flex;align-items:stretch;height:42px;border-radius:21px;overflow:hidden;background:#141418;box-shadow:0 4px 12px rgba(0,0,0,.45)}",
    "#pillbug .bb-team{position:relative;display:flex;align-items:center;gap:9px}",
    "#pillbug .bb-home{padding-left:16px;background:linear-gradient(90deg,var(--bb-tc) 0 9px,transparent 9px)}",
    "#pillbug .bb-away{flex-direction:row-reverse;padding-right:16px;background:linear-gradient(270deg,var(--bb-tc) 0 9px,transparent 9px)}",
    "#pillbug .bb-logo{width:30px;height:30px}",
    "#pillbug .bb-abbr{font-size:22px;letter-spacing:.5px}",
    "#pillbug .bb-score{position:relative;align-self:stretch;display:flex;align-items:center;justify-content:center;min-width:44px;padding:0 8px;font-size:26px;background:#f4f4f6;color:#121216}",
    "#pillbug .bb-home .bb-score{margin-left:4px}",
    "#pillbug .bb-away .bb-score{margin-right:4px;border-left:1px solid #c9c9cf}",
    "#pillbug .bb-poss{position:absolute;left:8px;right:8px;bottom:0;height:4px;background:#e0a800}",
    "#pillbug .bb-time{display:flex;align-items:center;gap:10px;height:34px;padding:0 14px;border-radius:17px;background:rgba(20,20,24,.92);box-shadow:0 4px 12px rgba(0,0,0,.4)}",
    "#pillbug .bb-period{font-size:16px;color:#ffc72c}",
    "#pillbug .bb-clock{font-size:21px}",
    "#pillbug .bb-sit{font-size:15px;color:rgba(255,255,255,.85);padding-left:10px;border-left:1px solid rgba(255,255,255,.2)}",

    /* Split */
    "#splitbug{display:flex;align-items:stretch;height:104px;border-radius:6px;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.5)}",
    "#splitbug .bb-team{display:flex;align-items:center;width:270px;background:var(--bb-grad);color:var(--bb-fg);padding:0 16px}",
    "#splitbug .bb-away{flex-direction:row-reverse}",
    "#splitbug .bb-logo{flex:0 0 96px;height:88px}",
    "#splitbug .bb-score{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:72px;line-height:.9}",
    "#splitbug .bb-tos{gap:6px;margin-top:10px;height:5px;font-size:0;line-height:0;align-items:flex-start}",
    "#splitbug .bb-to{display:block;flex:0 0 auto}",
    "#splitbug .bb-to{width:20px;height:5px}",
    "#splitbug .bb-mid{width:330px;display:flex;flex-direction:column;background:#0c0c10}",
    "#splitbug .bb-ban{flex:0 0 50px;display:flex;align-items:center;justify-content:center;background:var(--bb-ban,#24242c);color:var(--bb-banfg,#fff);font-size:34px;letter-spacing:.5px;text-transform:uppercase}",
    "#splitbug .bb-ban .bb-sit:empty{display:none}",
    "#splitbug .bb-ban .bb-sit:not(:empty) + .bb-mark{display:none}",
    "#splitbug .bb-mark img{height:24px}",
    "#splitbug .bb-row{flex:1 1 auto;display:flex;align-items:center;justify-content:center;padding:0 14px;font-size:34px}",
    "#splitbug .bb-period{padding-right:18px;border-right:2px solid rgba(255,255,255,.35)}",
    "#splitbug .bb-clock{padding-left:18px}",
    "#splitbug .bb-shot{margin-left:16px;min-width:46px;height:36px;padding:0 6px;display:flex;align-items:center;justify-content:center;border:2px solid #e5243b;border-radius:3px;font-size:24px;font-family:Inter,Arial,sans-serif;font-weight:600}",
    "#splitbug .bb-shot:empty{display:none}",

    /* On the overlay: where each sits, scaled to the window */
    "body.s26d-viewer .srd-bug{top:auto;left:auto;transform:scale(var(--bb-scale,1))}",
    "body.s26d-viewer #splitbug{left:50%;bottom:5vh;transform:translateX(-50%) scale(var(--bb-scale,1));transform-origin:50% 100%}",
    "body.s26d-viewer #broadcastbug{left:50%;bottom:5.5vh;transform:translateX(-50%) scale(var(--bb-scale,1));transform-origin:50% 100%}",
    "body.s26d-viewer #ribbonbug{left:3vw;bottom:5.5vh;transform-origin:0 100%}",
    "body.s26d-viewer #cornerbug,body.s26d-viewer #pillbug{left:3vw;top:4.5vh;transform-origin:0 0}"
  ].join("\n");
  var st = document.createElement("style");
  st.id = "broadcastbug-style";
  st.textContent = css;
  document.head.appendChild(st);

  var anchor = document.getElementById("wideoverlay");
  DESIGNS.forEach(function (d) {
    if (document.getElementById(d.id)) return;
    var el = document.createElement("div");
    el.id = d.id;
    el.className = "srd-bug";
    el.style.visibility = "hidden";
    el.innerHTML = d.html(d.key);
    if (anchor && anchor.parentNode) { anchor.parentNode.insertBefore(el, anchor.nextSibling); anchor = el; }
    else document.body.appendChild(el);
  });

  /* The overlay (Wirecast) page: it only shows copies of the controller's
     boards, so all it needs is the size (the bugs scale with the window). */
  function scale() {
    var s = Math.max(0.55, Math.min(1.5, window.innerWidth / 1600));
    document.documentElement.style.setProperty("--bb-scale", s.toFixed(3));
  }
  if (viewer) {
    scale();
    window.addEventListener("resize", scale);
    return;
  }

  var byKey = {};
  DESIGNS.forEach(function (d) { byKey[d.key] = d; });

  /* ---------- Design menus ---------- */
  ["input_scoreboard", "lightbox_scoreboard_sel"].forEach(function (sid) {
    var sel = document.getElementById(sid);
    if (!sel) return;
    DESIGNS.forEach(function (d) {
      if (sel.querySelector('option[value="' + d.key + '"]')) return;
      var o = document.createElement("option");
      o.value = d.key;
      o.textContent = "Design: " + d.label;
      sel.appendChild(o);
    });
  });
  // The app looks up the chosen design's controls; these share Mark I's
  if (window.inputs && inputs.mark) DESIGNS.forEach(function (d) { if (!inputs[d.key]) inputs[d.key] = inputs.mark; });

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

  function current() { return byKey[window.scoreboardVisible] || null; }
  function enforce() {
    var cur = current();
    if (cur) APP_BOARDS.forEach(function (o) { var e = document.getElementById(o); if (e && e.style.visibility !== "hidden") e.style.visibility = "hidden"; });
    DESIGNS.forEach(function (d) {
      var el = document.getElementById(d.id), want = cur === d ? "visible" : "hidden";
      if (el && el.style.visibility !== want) el.style.visibility = want;
    });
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
      if (prev && prev !== id) copyClock(prev, id);
      var r = orig.apply(this, arguments);
      last = "";
      sync();
      return r;
    };
    window.SetScoreboard.__bb = true;
  }

  /* ---------- Copying the game across ---------- */
  function txt(sel, root) { var e = (root || document).querySelector(sel); return e ? e.textContent.replace(/\s+/g, " ").trim() : ""; }
  function shown(e) { return !!e && getComputedStyle(e).display !== "none"; }
  function hex(h) { h = String(h || "").replace("#", ""); return /^[0-9a-f]{6}$/i.test(h) ? h : (/^[0-9a-f]{3}$/i.test(h) ? h.replace(/./g, "$&$&") : "666666"); }
  function lum(h) {
    h = hex(h);
    var c = [0, 2, 4].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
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
  // A short name for the compact designs: initials of a two-word name, else its first three letters
  function shortName(name) {
    var w = String(name || "").toUpperCase().replace(/[^A-Z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
    if (!w.length) return "";
    if (w.length > 1) return w.slice(0, 3).map(function (x) { return x[0]; }).join("");
    return w[0].slice(0, 3);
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
    if (shown(document.getElementById("widebaseball"))) return (txt("#widebaseball .outs") + " " + txt("#widebaseball .meta")).trim();
    return "";
  }
  function period() {
    if (shown(document.getElementById("widebaseball"))) return txt("#widebaseball .wideperiod");
    return txt("#wideoverlay .upper-meta .wideperiod");
  }
  // Basketball's shot clock, when the app is showing one
  function shotClock() {
    var w = document.getElementById("wideoverlay");
    return w && w.classList.contains("has-shot") ? txt("#wideoverlay .shotclock").replace(/^:/, "") : "";
  }
  // Words in place of the clock: overtime labels and volleyball set scores (written to Mark I's clock)
  function clockText() {
    if (document.querySelector("#widetime .temp")) return txt("#widetime .temp");
    if (window.currentSport && currentSport.taxonomy === "volleyball") return txt("#widetime");
    return "";
  }

  function paint(root, d) {
    if (!root) return;
    var col = teamColor(d.color);
    // The team's own text color if it reads on its color, else white or near-black, whichever reads better
    var tc = String(d.text || "").replace("#", "");
    var fg = /^[0-9a-f]{6}$/i.test(tc) && ratio(tc, col) >= 3 ? "#" + tc : (ratio("ffffff", col) >= ratio("111111", col) ? "#fff" : "#111");
    root.style.setProperty("--bb-tc", "#" + col);
    root.style.setProperty("--bb-fg", fg);
    root.style.setProperty("--bb-grad", "linear-gradient(180deg," + shade(col, 0.12) + " 0%,#" + col + " 55%," + shade(col, -0.22) + " 100%)");
    // Possession mark: gold, unless the team color is gold-ish
    root.style.setProperty("--bb-poss", ratio("ffc72c", col) >= 1.8 ? "#ffc72c" : fg);
    var set = function (sel, v) { var e = root.querySelector(sel); if (e && e.textContent !== v) e.textContent = v; };
    set(".bb-name", d.name);
    set(".bb-abbr", d.abbr);
    set(".bb-num", d.score);
    var lg = root.querySelector(".bb-logo");
    if (lg) {
      if (d.logo) { lg.classList.remove("none"); var im = lg.querySelector("img"); if (im.getAttribute("src") !== d.logo) im.setAttribute("src", d.logo); }
      else lg.classList.add("none");
    }
    var box = root.querySelector(".bb-tos");
    if (box) {
      var h = "";
      for (var i = 0; i < d.total; i++) h += '<span class="bb-to' + (i >= d.left ? " used" : "") + '"></span>';
      if (box.innerHTML !== h) box.innerHTML = h;
    }
    root.classList.toggle("has-ball", !!d.ball);
  }

  var last = "";
  function sync() {
    enforce();
    var cur = current();
    if (!cur) return;
    var el = document.getElementById(cur.id);
    var t = tos();
    var team = function (side, left) {
      var name = txt("#wide" + side + "name");
      return {
        name: name, abbr: shortName(name), score: txt("#wide" + side + "score") || "0",
        color: colors[side] || schoolColor(side), text: colors[side + "text"], logo: logoOf(side),
        total: t.total, left: left, ball: !!document.querySelector("#wide" + side + "cont .possession.active")
      };
    };
    var clk = shown(document.getElementById("widebaseball")) ? "" : (txt(".bb-mmss", el) || " ");
    var s = { d: cur.key, home: team("home", t.home), away: team("away", t.away), period: period(), clock: clk, ctext: clockText(), sit: situation(), shot: shotClock() };
    var sig = JSON.stringify(s);
    if (sig === last) return;
    last = sig;
    paint(el.querySelector(".bb-home"), s.home);
    paint(el.querySelector(".bb-away"), s.away);
    var p = el.querySelector(".bb-period");
    if (p) p.textContent = s.period;
    var c = el.querySelector(".bb-clock");
    if (c) {
      c.querySelector(".bb-clocktext").textContent = s.ctext;
      c.classList.toggle("text", !!s.ctext);
      c.style.display = s.clock || s.ctext ? "" : "none";
    }
    var si = el.querySelector(".bb-sit");
    if (si) si.textContent = s.sit;
    var sh = el.querySelector(".bb-shot");
    if (sh) sh.textContent = s.shot;
    // A banner in the color of the team with the ball
    var ball = s.home.ball ? s.home : (s.away.ball ? s.away : null);
    if (ball) {
      var bc = teamColor(ball.color);
      el.style.setProperty("--bb-ban", "#" + bc);
      el.style.setProperty("--bb-banfg", ratio("ffffff", bc) >= ratio("111111", bc) ? "#fff" : "#111");
    } else {
      el.style.removeProperty("--bb-ban");
      el.style.removeProperty("--bb-banfg");
    }
  }
  setInterval(sync, 150);
  sync();
})();
