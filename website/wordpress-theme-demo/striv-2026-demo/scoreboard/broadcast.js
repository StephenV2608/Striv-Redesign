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
     Stadium    an arena LED board: team names in their colors over glowing
                amber scores, a red clock in the middle. Bottom center.
     Tab        clock first, then short names and scores with team-color bars
                under them. Top left on the overlay.
     Tower      a tall card: period, the two teams stacked, the clock under
                them. Top right on the overlay.
     Slant      angled team panels either side of the clock, with a tab under
                them for the situation. Bottom center.

   Every design also shows what Mark I shows: team fouls (basketball), the
   shot clock, the stat pop-up, possession, timeouts and FINAL.

   Each adds a "Design: ..." choice to the app's Design menus. None keeps its
   own game data: they read the Mark I board (which the app keeps up to date
   whatever design is showing) a few times a second and copy the names,
   scores, timeouts and possession across, so every control in the app works
   with them. The situation is down & distance in football, outs and count in
   baseball.

   Demo only: the build copies this file to scoreboard/broadcast.js and the
   theme loads it after the app (inc/scoreboard.php). The overlay copies each
   design's element (ids in scoreboard-remote.js: broadcastbug, ribbonbug,
   cornerbug, pillbug, splitbug,
   stadiumbug, tabbug, towerbug, slantbug).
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
            '<div class="bb-id"><div class="bb-name"></div><div class="bb-sub"><div class="bb-tos"></div><div class="bb-fouls"></div></div></div>' +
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
            '<div class="bb-id"><div class="bb-name"></div><div class="bb-sub"><div class="bb-tos"></div><div class="bb-fouls"></div></div></div>' +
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
            '<div class="bb-id"><div class="bb-name"></div><span class="bb-poss"></span><div class="bb-fouls"></div><div class="bb-tos"></div></div>' +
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
            '<div class="bb-id"><div class="bb-abbr"></div><div class="bb-tos"></div></div>' +
            '<div class="bb-score"><span class="bb-num">0</span><span class="bb-poss"></span></div></div>';
        }
        return '<div class="bb-pill">' + team("home") + team("away") + "</div>" +
          '<div class="bb-time"><div class="bb-period"></div><div class="bb-clock">' + clockHTML(d) + "</div>" +
          '<div class="bb-sit"></div><div class="bb-fl"></div></div>';
      }
    }
    ,{
      key: "split", id: "splitbug", label: "Split",
      html: function (d) {
        function team(side) {
          return '<div class="bb-team bb-' + side + '">' + LOGO + '<div class="bb-abbr"></div>' +
            '<div class="bb-score"><span class="bb-num">0</span><div class="bb-tos"></div><div class="bb-fouls"></div></div></div>';
        }
        return team("home") +
          '<div class="bb-mid"><div class="bb-ban"><span class="bb-sit"></span><span class="bb-mark">' + MARK + '</span></div>' +
          '<div class="bb-row"><div class="bb-period"></div><div class="bb-clock">' + clockHTML(d) + '</div>' +
          '<div class="bb-shot"></div></div></div>' + team("away");
      }
    },
    {
      key: "stadium", id: "stadiumbug", label: "Stadium",
      html: function (d) {
        function team(side) {
          return '<div class="bb-team bb-' + side + '"><div class="bb-label"><div class="bb-name"></div></div>' +
            '<div class="bb-digits"><span class="bb-num">0</span></div>' +
            '<div class="bb-sub"><span class="bb-poss"></span><div class="bb-tos"></div><div class="bb-fouls"></div></div></div>';
        }
        return team("home") + '<div class="bb-center"><div class="bb-mark">' + MARK + '</div>' +
          '<div class="bb-clock">' + clockHTML(d) + '</div><div class="bb-meta"><span class="bb-period"></span><span class="bb-shot"></span></div>' +
          '<div class="bb-sit"></div></div>' + team("away");
      }
    },
    {
      key: "tab", id: "tabbug", label: "Tab",
      html: function (d) {
        function team(side) {
          return '<div class="bb-team bb-' + side + '">' + LOGO +
            '<div class="bb-id"><div class="bb-abbr"></div><div class="bb-tos"></div></div><span class="bb-poss"></span>' +
            '<div class="bb-score"><span class="bb-num">0</span></div></div>';
        }
        return '<div class="bb-bar"><div class="bb-mark">' + MARK + '</div><div class="bb-clockbox"><div class="bb-clock">' + clockHTML(d) + '</div>' +
          '<div class="bb-period"></div></div>' + team("home") + team("away") + '<div class="bb-shot"></div></div>' +
          '<div class="bb-under"><div class="bb-sit"></div><div class="bb-fl"></div></div>';
      }
    },
    {
      key: "tower", id: "towerbug", label: "Tower",
      html: function (d) {
        function team(side) {
          return '<div class="bb-team bb-' + side + '"><span class="bb-poss"></span>' + LOGO +
            '<div class="bb-id"><div class="bb-abbr"></div><div class="bb-tos"></div><div class="bb-fouls"></div></div>' +
            '<div class="bb-score"><span class="bb-num">0</span></div></div>';
        }
        return '<div class="bb-head"><div class="bb-mark">' + MARK + '</div><div class="bb-period"></div></div>' + team("home") + team("away") +
          '<div class="bb-foot"><div class="bb-clock">' + clockHTML(d) + '</div><div class="bb-shot"></div></div><div class="bb-sit"></div>';
      }
    },
    {
      key: "slant", id: "slantbug", label: "Slant",
      html: function (d) {
        function team(side) {
          return '<div class="bb-team bb-' + side + '"><div class="bb-in">' + LOGO +
            '<div class="bb-id"><div class="bb-name"></div><div class="bb-sub"><div class="bb-tos"></div><div class="bb-fouls"></div></div></div>' +
            '<div class="bb-score"><span class="bb-num">0</span><span class="bb-poss"></span></div></div></div>';
        }
        return '<div class="bb-row">' + team("home") + '<div class="bb-mid"><div class="bb-in"><div class="bb-period"></div><div class="bb-clock">' + clockHTML(d) + '</div>' +
          '<div class="bb-shot"></div></div></div>' + team("away") + '</div>' +
          '<div class="bb-tag"><span class="bb-sit"></span><span class="bb-mark">' + MARK + '</span></div>';
      }
    }
  ];

  /* ---------- Look ---------- */
  var FONT = "font-family:SportsMyriadPro,'Arial Narrow',Arial,sans-serif;";
  var css = [
    /* shared */
    ".srd-bug{position:absolute;top:34px;left:44px;" + FONT + "color:#fff;z-index:4;pointer-events:none;-webkit-font-smoothing:antialiased;white-space:nowrap;font-weight:bolder;line-height:1}",
    ".srd-bug *{box-sizing:border-box;margin:0;padding:0}",
    ".srd-bug > .bb-body{position:relative}",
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
    ".srd-bug .bb-sub{display:flex;align-items:center;gap:8px}",
    ".srd-bug .bb-abbr{letter-spacing:.5px}",
    /* team fouls (basketball, when the app shows them) */
    ".srd-bug .bb-fouls,.srd-bug .bb-fl{display:none;text-transform:uppercase;letter-spacing:.4px;opacity:.92}",
    ".srd-bug.has-fouls .bb-fouls,.srd-bug.has-fouls .bb-fl{display:block}",
    /* the app's stat pop-up ("7 Rebounds 4"), slid out under the bug */
    ".srd-bug .bb-stat{position:absolute;left:50%;top:calc(100% + 8px);display:flex;align-items:stretch;height:30px;font-size:19px;text-transform:uppercase;" +
      "transform:translate(-50%,-6px);opacity:0;transition:opacity .3s,transform .3s;box-shadow:0 3px 10px rgba(0,0,0,.45);border-radius:4px;overflow:hidden}",
    ".srd-bug.has-stat .bb-stat{opacity:1;transform:translate(-50%,0)}",
    ".srd-bug .bb-stat span{display:flex;align-items:center;padding:0 14px;background:#121216}",
    ".srd-bug .bb-stat .bb-sm{background:#f4f4f6;color:#121216;padding:0 18px}",
    ".srd-bug .bb-stat .bb-sl{background:var(--bb-hc,#121216);color:var(--bb-hf,#fff)}",
    ".srd-bug .bb-stat .bb-sr{background:var(--bb-ac,#121216);color:var(--bb-af,#fff)}",
    ".srd-bug .bb-stat.nums span.bb-sl,.srd-bug .bb-stat.nums span.bb-sr{min-width:46px;justify-content:center}",
    ".srd-bug .bb-stat:not(.nums) .bb-sl,.srd-bug .bb-stat:not(.nums) .bb-sr{display:none}",
    ".srd-bug .bb-stat span:empty{display:none}",

    /* Broadcast */
    "#broadcastbug > .bb-body{width:760px;height:96px}",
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
    "#broadcastbug .bb-sub{margin-top:6px;min-height:4px}",
    "#broadcastbug .bb-tos{gap:5px;height:4px}",
    "#broadcastbug .bb-fouls{font-size:13px;line-height:13px}",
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
    "#ribbonbug > .bb-body{display:flex;align-items:stretch;height:48px;background:#121216;border-radius:5px;overflow:hidden;box-shadow:0 4px 14px rgba(0,0,0,.45)}",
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
    "#ribbonbug .bb-sub{margin-top:5px;min-height:3px;gap:6px}",
    "#ribbonbug .bb-tos{gap:3px;height:3px}",
    "#ribbonbug .bb-fouls{font-size:11px;line-height:11px}",
    "#ribbonbug .bb-to{width:12px;height:3px}",
    "#ribbonbug .bb-score{position:relative;min-width:54px;display:flex;align-items:center;justify-content:center;font-size:30px;padding:0 10px;background:rgba(0,0,0,.26)}",
    "#ribbonbug .bb-poss{position:absolute;left:8px;right:8px;bottom:0;height:4px}",
    "#ribbonbug .bb-period{min-width:70px}",
    "#ribbonbug .bb-clock{min-width:86px}",
    "#ribbonbug .bb-sit{color:#ffc72c}",

    /* Corner */
    "#cornerbug > .bb-body{width:450px;box-shadow:0 4px 14px rgba(0,0,0,.45);border-radius:4px;overflow:hidden;background:#17171c}",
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
    "#cornerbug .bb-fouls{margin-left:auto;font-size:13px;color:rgba(255,255,255,.75)}",
    "#cornerbug .bb-fouls + .bb-tos{margin-left:8px}",
    "#cornerbug .bb-to{width:4px;height:14px}",
    "#cornerbug .bb-score{flex:0 0 54px;align-self:stretch;display:flex;align-items:center;justify-content:center;font-size:28px;background:var(--bb-grad);color:var(--bb-fg)}",
    "#cornerbug .bb-info{flex:0 0 92px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;background:#0d0d10;border-left:1px solid rgba(255,255,255,.08)}",
    "#cornerbug .bb-period{font-size:15px;color:#ffc72c;letter-spacing:.5px}",
    "#cornerbug .bb-clock{font-size:27px}",
    "#cornerbug .bb-foot{display:flex;align-items:center;height:22px;padding:0 10px;background:#0d0d10;border-top:1px solid rgba(255,255,255,.08);font-size:14px;color:rgba(255,255,255,.9)}",
    "#cornerbug .bb-mark{margin-left:auto}",
    "#cornerbug .bb-mark img{height:12px}",

    /* Pill */
    "#pillbug > .bb-body{display:flex;align-items:center;gap:8px}",
    "#pillbug .bb-pill{display:flex;align-items:stretch;height:42px;border-radius:21px;overflow:hidden;background:#141418;box-shadow:0 4px 12px rgba(0,0,0,.45)}",
    "#pillbug .bb-team{position:relative;display:flex;align-items:center;gap:9px}",
    "#pillbug .bb-home{padding-left:16px;background:linear-gradient(90deg,var(--bb-tc) 0 9px,transparent 9px)}",
    "#pillbug .bb-away{flex-direction:row-reverse;padding-right:16px;background:linear-gradient(270deg,var(--bb-tc) 0 9px,transparent 9px)}",
    "#pillbug .bb-logo{width:30px;height:30px}",
    "#pillbug .bb-id{display:flex;flex-direction:column;align-items:center;gap:3px}",
    "#pillbug .bb-abbr{font-size:22px;letter-spacing:.5px}",
    "#pillbug .bb-tos{gap:2px;height:3px}",
    "#pillbug .bb-to{width:7px;height:3px}",
    "#pillbug .bb-fl{font-size:14px;padding-left:10px;border-left:1px solid rgba(255,255,255,.2)}",
    "#pillbug .bb-score{position:relative;align-self:stretch;display:flex;align-items:center;justify-content:center;min-width:44px;padding:0 8px;font-size:26px;background:#f4f4f6;color:#121216}",
    "#pillbug .bb-home .bb-score{margin-left:4px}",
    "#pillbug .bb-away .bb-score{margin-right:4px;border-left:1px solid #c9c9cf}",
    "#pillbug .bb-poss{position:absolute;left:8px;right:8px;bottom:0;height:4px;background:#e0a800}",
    "#pillbug .bb-time{display:flex;align-items:center;gap:10px;height:34px;padding:0 14px;border-radius:17px;background:rgba(20,20,24,.92);box-shadow:0 4px 12px rgba(0,0,0,.4)}",
    "#pillbug .bb-period{font-size:16px;color:#ffc72c}",
    "#pillbug .bb-clock{font-size:21px}",
    "#pillbug .bb-sit{font-size:15px;color:rgba(255,255,255,.85);padding-left:10px;border-left:1px solid rgba(255,255,255,.2)}",

    /* Split */
    "#splitbug > .bb-body{display:flex;align-items:stretch;height:104px;border-radius:6px;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.5)}",
    "#splitbug .bb-team{display:flex;align-items:center;width:270px;background:var(--bb-grad);color:var(--bb-fg);padding:0 16px}",
    "#splitbug .bb-away{flex-direction:row-reverse}",
    "#splitbug .bb-logo{flex:0 0 96px;height:88px}",
    "#splitbug .bb-abbr{display:none;flex:0 0 96px;align-items:center;justify-content:center;font-size:36px}",
    "#splitbug .bb-logo.none + .bb-abbr{display:flex}",
    "#splitbug .bb-fouls{font-size:14px;line-height:14px;margin-top:6px}",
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

    /* Stadium: an arena LED board */
    "#stadiumbug > .bb-body{display:flex;align-items:stretch;gap:6px;padding:6px;background:#0a0a0c;border:2px solid #2c2c33;border-radius:8px;box-shadow:0 6px 18px rgba(0,0,0,.55),inset 0 0 0 1px #000}",
    "#stadiumbug .bb-team{width:220px;display:flex;flex-direction:column;align-items:stretch;background:#050506;border-radius:4px;overflow:hidden}",
    "#stadiumbug .bb-label{height:30px;display:flex;align-items:center;justify-content:center;padding:0 10px;background:var(--bb-grad);color:var(--bb-fg)}",
    "#stadiumbug .bb-name{font-size:19px;letter-spacing:.8px}",
    "#stadiumbug .bb-digits,#stadiumbug .bb-clock{position:relative;font-family:'Courier New',monospace;font-weight:700;color:#ffb21a;text-shadow:0 0 8px rgba(255,160,0,.75),0 0 2px #ffcf6a}",
    "#stadiumbug .bb-digits{flex:1 1 auto;display:flex;align-items:center;justify-content:center;font-size:64px;letter-spacing:-2px;height:70px}",
    "#stadiumbug .bb-digits:before,#stadiumbug .bb-center .bb-clock:before{content:'';position:absolute;inset:0;background:radial-gradient(circle,rgba(0,0,0,0) 55%,rgba(0,0,0,.55) 56%) 0 0/4px 4px;pointer-events:none}",
    "#stadiumbug .bb-sub{justify-content:center;height:20px;gap:8px;color:#ff4a3a;padding-bottom:4px}",
    "#stadiumbug .bb-tos{gap:4px;height:6px}",
    "#stadiumbug .bb-to{width:6px;height:6px;border-radius:50%;box-shadow:0 0 5px rgba(255,74,58,.8)}",
    "#stadiumbug .bb-to.used{opacity:.15;box-shadow:none}",
    "#stadiumbug .bb-poss{width:0;height:0;background:none;border-style:solid;border-width:6px 0 6px 9px;border-color:transparent transparent transparent #ffb21a;filter:drop-shadow(0 0 3px #ffa000)}",
    "#stadiumbug .bb-away .bb-sub{flex-direction:row-reverse}",
    "#stadiumbug .bb-away .bb-poss{border-width:6px 9px 6px 0;border-color:transparent #ffb21a transparent transparent}",
    "#stadiumbug .bb-fouls{font-size:12px;color:#ffb21a}",
    "#stadiumbug .bb-center{width:200px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:#050506;border-radius:4px;padding:6px 0}",
    "#stadiumbug .bb-mark img{height:15px}",
    "#stadiumbug .bb-center .bb-clock{font-size:44px;letter-spacing:-1px;color:#ff3b2f;text-shadow:0 0 8px rgba(255,50,30,.75),0 0 2px #ff9a8a;padding:0 8px}",
    "#stadiumbug .bb-clock.text{font-family:SportsMyriadPro,'Arial Narrow',Arial,sans-serif;font-size:30px;letter-spacing:0}",
    "#stadiumbug .bb-meta{display:flex;gap:12px;align-items:center;font-size:18px;color:#fff}",
    "#stadiumbug .bb-shot{font-family:'Courier New',monospace;font-weight:700;color:#ffb21a;font-size:20px}",
    "#stadiumbug .bb-shot:empty,#stadiumbug .bb-sit:empty{display:none}",
    "#stadiumbug .bb-sit{font-size:14px;color:#9fd8ff;letter-spacing:.5px}",

    /* Tab: clock first, then the two teams with color bars */
    "#tabbug .bb-bar{display:flex;align-items:stretch;height:40px;background:#16161b;border-radius:4px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,.45)}",
    "#tabbug .bb-mark{display:flex;align-items:center;padding:0 10px;background:#0b0b0e}",
    "#tabbug .bb-mark img{height:14px}",
    "#tabbug .bb-clockbox{display:flex;align-items:center;gap:8px;padding:0 12px;background:#f4f4f6;color:#121216}",
    "#tabbug .bb-clock{font-size:24px;min-width:56px;text-align:center}",
    "#tabbug .bb-period{font-size:15px;color:#555}",
    "#tabbug .bb-team{position:relative;display:flex;align-items:center;gap:8px;padding:0 0 0 10px;box-shadow:inset 0 -5px 0 var(--bb-tc)}",
    "#tabbug .bb-away{flex-direction:row-reverse;padding:0 10px 0 0}",
    "#tabbug .bb-logo{width:26px;height:26px}",
    "#tabbug .bb-id{display:flex;flex-direction:column;align-items:center;gap:3px;padding-bottom:3px}",
    "#tabbug .bb-abbr{font-size:21px}",
    "#tabbug .bb-tos{gap:2px;height:3px}",
    "#tabbug .bb-to{width:6px;height:3px}",
    "#tabbug .bb-poss{width:7px;height:7px;border-radius:50%}",
    "#tabbug .bb-score{align-self:stretch;display:flex;align-items:center;justify-content:center;min-width:40px;padding:0 6px 5px;font-size:26px;background:rgba(255,255,255,.08)}",
    "#tabbug .bb-home .bb-score{border-right:1px solid rgba(255,255,255,.14)}",
    "#tabbug .bb-shot{display:flex;align-items:center;padding:0 10px;font-size:20px;color:#ff5a4d;background:#0b0b0e}",
    "#tabbug .bb-shot:empty{display:none}",
    "#tabbug .bb-under{display:flex;gap:10px;margin:4px 0 0 0}",
    "#tabbug .bb-under > div{background:rgba(18,18,22,.92);padding:4px 10px;border-radius:3px;font-size:15px}",
    "#tabbug .bb-sit{color:#ffc72c}",
    "#tabbug .bb-under > div:empty,#tabbug .bb-under > .bb-fl{display:none}",
    "#tabbug.has-fouls .bb-under > .bb-fl{display:block}",

    /* Tower: a tall card */
    "#towerbug > .bb-body{width:220px;background:#141419;border-radius:6px;overflow:hidden;box-shadow:0 6px 16px rgba(0,0,0,.5)}",
    "#towerbug .bb-head{display:flex;align-items:center;justify-content:space-between;height:28px;padding:0 12px;background:#0a0a0d}",
    "#towerbug .bb-mark img{height:13px}",
    "#towerbug .bb-period{font-size:16px;color:#ffc72c}",
    "#towerbug .bb-team{position:relative;display:flex;align-items:center;height:58px;padding:0 0 0 12px;background:var(--bb-grad);color:var(--bb-fg)}",
    "#towerbug .bb-team + .bb-team{border-top:2px solid #141419}",
    "#towerbug .bb-poss{position:absolute;left:0;top:8px;bottom:8px;width:5px;border-radius:0 3px 3px 0}",
    "#towerbug .bb-logo{flex:0 0 40px;height:40px;margin-right:8px}",
    "#towerbug .bb-id{flex:1 1 auto;display:flex;flex-direction:column;gap:5px;min-width:0}",
    "#towerbug .bb-abbr{font-size:24px}",
    "#towerbug .bb-tos{gap:3px;height:4px}",
    "#towerbug .bb-to{width:10px;height:4px}",
    "#towerbug .bb-fouls{font-size:12px}",
    "#towerbug .bb-score{flex:0 0 70px;align-self:stretch;display:flex;align-items:center;justify-content:center;font-size:40px;background:rgba(0,0,0,.2)}",
    "#towerbug .bb-foot{display:flex;align-items:center;justify-content:center;gap:12px;height:44px;background:#0a0a0d}",
    "#towerbug .bb-clock{font-size:32px}",
    "#towerbug .bb-shot{font-size:18px;color:#ff5a4d;border:2px solid #e5243b;border-radius:3px;padding:2px 5px}",
    "#towerbug .bb-shot:empty{display:none}",
    "#towerbug .bb-sit{padding:6px 12px;font-size:15px;text-align:center;background:#1d1d24;color:#fff}",

    /* Slant: angled panels */
    "#slantbug > .bb-body{width:880px;height:96px}",
    "#slantbug .bb-row{display:flex;align-items:stretch;height:64px;filter:drop-shadow(0 4px 10px rgba(0,0,0,.5))}",
    "#slantbug .bb-team,#slantbug .bb-mid{transform:skewX(-14deg);overflow:hidden}",
    "#slantbug .bb-in{transform:skewX(14deg);display:flex;align-items:center;height:100%}",
    "#slantbug .bb-team{flex:1 1 50%;background:var(--bb-grad);color:var(--bb-fg)}",
    "#slantbug .bb-home{margin-right:-1px;border-radius:6px 0 0 6px}",
    "#slantbug .bb-away{margin-left:-1px;border-radius:0 6px 6px 0}",
    "#slantbug .bb-away .bb-in{flex-direction:row-reverse}",
    "#slantbug .bb-in{padding:0 18px}",
    "#slantbug .bb-logo{flex:0 0 50px;height:50px}",
    "#slantbug .bb-id{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;min-width:0;padding:0 12px}",
    "#slantbug .bb-away .bb-id{align-items:flex-end}",
    "#slantbug .bb-name{font-size:21px;letter-spacing:-.2px}",
    "#slantbug .bb-sub{margin-top:5px;min-height:4px}",
    "#slantbug .bb-away .bb-sub{flex-direction:row-reverse}",
    "#slantbug .bb-tos{gap:4px;height:4px}",
    "#slantbug .bb-to{width:16px;height:4px}",
    "#slantbug .bb-fouls{font-size:12px;line-height:12px}",
    "#slantbug .bb-score{position:relative;font-size:44px;min-width:54px;text-align:center}",
    "#slantbug .bb-poss{position:absolute;left:8px;right:8px;bottom:-8px;height:5px}",
    "#slantbug .bb-mid{flex:0 0 170px;background:#0d0d11;border-left:3px solid #fff;border-right:3px solid #fff;z-index:1}",
    "#slantbug .bb-mid .bb-in{flex-direction:column;justify-content:center;gap:3px;padding:0}",
    "#slantbug .bb-period{font-size:16px;color:#ffc72c}",
    "#slantbug .bb-clock{font-size:30px}",
    "#slantbug .bb-shot{font-size:15px;color:#ff5a4d}",
    "#slantbug .bb-shot:empty{display:none}",
    "#slantbug .bb-tag{position:absolute;top:64px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;height:28px;padding:0 16px;background:#ffc72c;color:#111;font-size:17px;border-radius:0 0 5px 5px}",
    "#slantbug .bb-tag .bb-mark img{height:13px;filter:brightness(0);opacity:.8}",
    "#slantbug .bb-tag .bb-sit:empty + .bb-mark{display:flex}",
    "#slantbug .bb-tag{background:#16161b;color:#fff}",
    "#slantbug .bb-tag .bb-mark img{filter:brightness(0) invert(1)}",
    "#slantbug.has-sit .bb-tag{background:#ffc72c;color:#111}",
    "#slantbug.has-sit .bb-tag .bb-mark{display:none}",

    /* The game scroller (other scores) under the bug in the controller */
    "body.scroller #gamescroller.srd-scroll{left:44px}",

    /* On the overlay: where each sits, scaled to the window */
    "body.s26d-viewer .srd-bug{top:auto;left:auto;transform:scale(var(--bb-scale,1))}",
    "body.s26d-viewer #splitbug{left:50%;bottom:5vh;transform:translateX(-50%) scale(var(--bb-scale,1));transform-origin:50% 100%}",
    "body.s26d-viewer #broadcastbug{left:50%;bottom:5.5vh;transform:translateX(-50%) scale(var(--bb-scale,1));transform-origin:50% 100%}",
    "body.s26d-viewer #ribbonbug{left:3vw;bottom:5.5vh;transform-origin:0 100%}",
    "body.s26d-viewer #cornerbug,body.s26d-viewer #pillbug,body.s26d-viewer #tabbug{left:3vw;top:4.5vh;transform-origin:0 0}",
    "body.s26d-viewer #towerbug{right:3vw;top:4.5vh;transform-origin:100% 0}",
    "body.s26d-viewer #stadiumbug,body.s26d-viewer #slantbug{left:50%;bottom:5vh;transform:translateX(-50%) scale(var(--bb-scale,1));transform-origin:50% 100%}",
    /* bugs at the bottom of the screen: the stat pops up above them */
    "body.s26d-viewer #broadcastbug .bb-stat,body.s26d-viewer #splitbug .bb-stat,body.s26d-viewer #stadiumbug .bb-stat,body.s26d-viewer #slantbug .bb-stat,body.s26d-viewer #ribbonbug .bb-stat{top:auto;bottom:calc(100% + 12px)}",
    "body.s26d-viewer #broadcastbug .bb-stat{bottom:calc(100% + 26px)}",
    "body.s26d-viewer #ribbonbug .bb-stat{left:0;transform:translate(0,6px)}",
    "body.s26d-viewer #ribbonbug.has-stat .bb-stat{transform:none}",
    "body.s26d-viewer #towerbug .bb-stat{left:auto;right:0;transform:translate(0,-6px)}",
    "body.s26d-viewer #towerbug.has-stat .bb-stat{transform:none}"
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
    el.innerHTML = '<div class="bb-body">' + d.html(d.key) + '</div>' +
      '<div class="bb-stat"><span class="bb-sl"></span><span class="bb-sm"></span><span class="bb-sr"></span></div>';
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
      var gs = document.getElementById("gamescroller");
      if (gs && !byKey[id] && gs.classList.contains("srd-scroll")) { gs.classList.remove("srd-scroll"); gs.style.top = ""; }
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
    var w = document.getElementById("wideoverlay"), sc = w && w.querySelector(".shotclock");
    return w && w.classList.contains("has-shot") && shown(sc) && !window.FINAL_MODE ? txt("#wideoverlay .shotclock").replace(/^:/, "") : "";
  }
  // Team fouls, when the app is showing them on Mark I
  function fouls() {
    var w = document.getElementById("wideoverlay");
    if (!w || !w.classList.contains("has-data") || !document.querySelector("#widehomecont .fouls.active")) return null;
    return [txt("#widehomecont .fouls .count"), txt("#wideawaycont .fouls .count")];
  }
  // The stat pop-up: the app slides Mark I's into view, so follow it
  function stat() {
    var c = document.querySelector("#wideoverlay .statcontent");
    if (!c || !(parseFloat(getComputedStyle(c).top) < 16)) return null;
    var nums = shown(document.getElementById("widestathome"));
    return { l: txt("#widestathome"), m: txt("#widestatname"), r: txt("#widestataway"), nums: nums };
  }
  // Words in place of the clock: overtime labels and volleyball set scores (written to Mark I's clock)
  function clockText() {
    // Final: the app blanks Mark I's clock and the Logo board says FINAL (OT)
    if (window.FINAL_MODE) return ("FINAL " + txt("#widetime .temp")).trim();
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
    var s = { d: cur.key, home: team("home", t.home), away: team("away", t.away), period: period(), clock: clk, ctext: clockText(), sit: situation(), shot: shotClock(),
      fouls: fouls(), stat: stat(), scroll: document.body.classList.contains("scroller") };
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
    el.classList.toggle("has-sit", !!s.sit);
    // Team fouls
    el.classList.toggle("has-fouls", !!s.fouls);
    var f = s.fouls || ["", ""];
    var hf = el.querySelector(".bb-home .bb-fouls"), af = el.querySelector(".bb-away .bb-fouls"), fl = el.querySelector(".bb-fl");
    if (hf) hf.textContent = "Fouls " + f[0];
    if (af) af.textContent = "Fouls " + f[1];
    if (fl) fl.textContent = "Fouls " + f[0] + " \u2013 " + f[1];
    // Stat pop-up, in the teams' colors
    var sb = el.querySelector(".bb-stat");
    if (sb) {
      if (s.stat) {
        sb.querySelector(".bb-sl").textContent = s.stat.l;
        sb.querySelector(".bb-sm").textContent = s.stat.m;
        sb.querySelector(".bb-sr").textContent = s.stat.r;
        sb.classList.toggle("nums", s.stat.nums);
      }
      el.classList.toggle("has-stat", !!s.stat);
      [["home", "h"], ["away", "a"]].forEach(function (x) {
        var c = teamColor(s[x[0]].color);
        el.style.setProperty("--bb-" + x[1] + "c", "#" + c);
        el.style.setProperty("--bb-" + x[1] + "f", ratio("ffffff", c) >= ratio("111111", c) ? "#fff" : "#111");
      });
    }
    // The game scroller sits under the bug in the controller
    var gs = document.getElementById("gamescroller");
    if (gs) {
      if (s.scroll) {
        var r = el.querySelector(".bb-body").getBoundingClientRect();
        gs.classList.add("srd-scroll");
        gs.style.top = Math.round(r.bottom + 10) + "px";
      } else if (gs.classList.contains("srd-scroll")) {
        gs.classList.remove("srd-scroll"); gs.style.top = "";
      }
    }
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
