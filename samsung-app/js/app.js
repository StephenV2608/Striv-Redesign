/*
 * Striv for Samsung TVs (Tizen) - screens, remote-control focus and the video player.
 * Same screens as the Apple TV app: Home, Schools, Schedule, Search, a page per school, full-screen player.
 * Copied from the Vizio app; the Samsung parts are the key codes, registerSamsungKeys(), exitApp(),
 * the visibility handler and native-first HLS in attach().
 * Plain ES2017 for 2017+ Samsung TVs (Tizen 3.0 = Chromium 47): no optional chaining / ??.
 */
(function () {
  "use strict";
  var store = Striv.store, fmt = Striv.fmt;
  var HLS_JS = "https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js";

  // ---------- remote keys ----------
  var KEY = {
    LEFT: [37], UP: [38], RIGHT: [39], DOWN: [40], OK: [13],
    // Samsung's Back (Return) button is 10009. Backspace/Escape are for testing on a computer.
    BACK: [10009, 8, 27],
    PLAY: [415], PAUSE: [19], PLAYPAUSE: [10252, 179], STOP: [413], FF: [417], RW: [412]
  };
  var tizen = window.tizen || null;
  // Samsung TVs only send the media buttons to an app that asks for them.
  function registerSamsungKeys() {
    if (!tizen || !tizen.tvinputdevice) return;
    ["MediaPlayPause", "MediaPlay", "MediaPause", "MediaStop", "MediaFastForward", "MediaRewind"].forEach(function (name) {
      try { tizen.tvinputdevice.registerKey(name); } catch (e) { /* not on this remote */ }
    });
  }
  function is(k, list) { return list.indexOf(k) >= 0; }

  // ---------- helpers ----------
  function $(sel) { return document.querySelector(sel); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function initials(name) {
    return String(name || "").split(" ").filter(function (w) { return /^[A-Za-z]/.test(w); })
      .slice(0, 2).map(function (w) { return w.charAt(0); }).join("").toUpperCase();
  }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function params() {
    var o = {};
    location.search.replace(/^\?/, "").split("&").forEach(function (kv) {
      if (!kv) return;
      var p = kv.split("=");
      o[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || "");
    });
    return o;
  }
  var qp = params();

  // Fit the 1920x1080 stage to whatever size the TV's browser is.
  function fitStage() {
    var s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    $("#stage").style.transform = "scale(" + s + ")";
    $("#stage").style.left = Math.round((window.innerWidth - 1920 * s) / 2) + "px";
    $("#stage").style.top = Math.round((window.innerHeight - 1080 * s) / 2) + "px";
  }

  // ---------- building blocks (match the Apple TV app's tiles) ----------
  var actions = {}, keyCount = {};
  // A focusable element. `key` keeps focus in place when the page re-renders
  // (the same school can appear in two rows, so repeats get #2, #3...).
  function focusAttrs(key, fn) {
    var n = keyCount[key] = (keyCount[key] || 0) + 1;
    var k = n > 1 ? key + "#" + n : key;
    actions[k] = fn || null;
    return ' data-key="' + esc(k) + '"';
  }

  function logoImg(url, size, name, color, ringed) {
    var inner = url
      ? '<img src="' + esc(url) + '" alt="" onerror="this.parentNode.innerHTML=\'<span class=initials style=&quot;color:' + esc(color) + ';font-size:' + Math.round(size * (ringed ? 0.32 : 0.4)) + 'px&quot;>' + esc(initials(name)) + '</span>\'">'
      : '<span class="initials" style="color:' + esc(color) + ';font-size:' + Math.round(size * (ringed ? 0.32 : 0.4)) + 'px">' + esc(initials(name)) + "</span>";
    if (ringed) {
      var bw = Math.max(3, Math.round(size * 0.045));
      return '<div class="logo-ring" style="width:' + size + "px;height:" + size + "px;box-shadow:inset 0 0 0 " + bw + "px " + esc(color) + '">' + inner + "</div>";
    }
    return '<div class="plain-logo" style="width:' + size + "px;height:" + size + 'px">' + inner + "</div>";
  }

  function shelf(title, cards, opts) {
    opts = opts || {};
    if (!cards.length) return "";
    return '<div class="section">' +
      '<div class="shelf-title">' + (opts.dot ? '<span class="dot"></span>' : "") + "<h2>" + esc(title) + "</h2>" +
      (opts.trailing ? '<span class="trailing">' + esc(opts.trailing) + "</span>" : "") + "</div>" +
      '<div class="track"><div class="track-inner">' + cards.join("") + "</div></div></div>";
  }
  function noteSection(title, text) {
    return '<div class="section"><div class="shelf-title"><h2>' + esc(title) + '</h2></div><div class="note-card">' + esc(text) + "</div></div>";
  }

  function schoolTile(s) {
    var color = Striv.schoolColor(s.slug, s.name);
    return '<div class="card school-tile f"' + focusAttrs("school-" + s.slug, function () { openSchool(s.slug); }) + ">" +
      logoImg(s.logo, 140, s.name, color, true) +
      '<div class="name">' + esc(s.name) + "</div>" +
      (store.isSchoolLive(s) ? '<span class="badge-live">LIVE</span>' : "") +
      (store.isFavorite(s.slug) ? '<span class="star">\u2605</span>' : "") + "</div>";
  }

  function liveTile(s, cam) {
    var color = Striv.schoolColor(s.slug, s.name);
    return '<div class="card striped live-tile f"' + focusAttrs("live-" + cam.id, function () {
      play({ account: s.account, kind: "live", id: cam.id, title: s.name + " \u00B7 " + cam.label });
    }) + '><div class="stripe" style="background:' + esc(color) + '"></div><div class="body">' +
      '<div class="top"><span class="badge-live">LIVE</span><span class="now">Streaming now</span></div>' +
      '<div class="who">' + logoImg(s.logo, 72, s.name, color, false) +
      '<div class="txt"><div class="school">' + esc(s.name) + '</div><div class="label">' + esc(cam.label) + "</div></div></div>" +
      '<div class="watch">\u25B6&nbsp; Watch now</div></div></div>';
  }

  function team(name, logo) {
    var abbr = Striv.abbrFromLogo(logo) || Striv.abbrFor(null, name) || initials(name);
    return '<div class="team">' + logoImg(logo, 70, name, Striv.logoColor(logo), false) + '<div class="abbr">' + esc(abbr) + "</div></div>";
  }
  function matchupTile(e, opts) {
    opts = opts || {};
    var color = Striv.logoColor(e.homeLogo || e.awayLogo, e.school);
    var sportLine = e.gender ? e.gender + " \u00B7 " + e.sport : e.sport;
    var middle;
    if (!e.homeName && !e.awayName) middle = '<div class="solo">' + esc(e.title) + "</div>";
    else {
      middle = '<div class="teams">' + (e.awayName ? team(e.awayName, e.awayLogo) : "") +
        (e.awayName && e.homeName ? '<div class="at">at</div>' : "") + (e.homeName ? team(e.homeName, e.homeLogo) : "") + "</div>";
    }
    var host = store.school(e.school);
    var act = opts.noAction || !host ? function () {} : function () { openSchool(e.school); };
    return '<div class="card striped matchup f"' + focusAttrs("ev-" + e.school + "-" + e.start, act) + '>' +
      '<div class="stripe" style="background:' + esc(color) + '"></div><div class="body">' +
      '<div class="top"><span>' + (opts.hideDay ? "" : esc(fmt.shortDate(e.start))) + '</span><span class="time">' + esc(fmt.time(e.start)) + "</span></div>" +
      middle +
      '<div class="sport"><b>\u25CF</b>' + esc(sportLine) + (host && !opts.noAction ? " \u00B7 on " + esc(host.name) : "") + "</div></div></div>";
  }

  function videoTile(s, v) {
    return '<div class="card video-tile f"' + focusAttrs("vod-" + v.id, function () {
      play({ account: s.account, kind: "vod", id: v.id, title: v.title });
    }) + '><div class="thumb">' + (v.thumb ? '<img src="' + esc(v.thumb) + '" alt="" onerror="this.style.display=\'none\'">' : "") +
      '<div class="play">\u25B6</div></div><div class="title">' + esc(v.title) + "</div></div>";
  }

  function pill(label, kind, key, fn, icon) {
    return '<div class="pill ' + kind + ' f"' + focusAttrs(key, fn) + ">" + (icon ? '<span class="ic">' + icon + "</span>" : "") + esc(label) + "</div>";
  }
  function chip(text, bold, cls) {
    return '<span class="chip' + (cls ? " " + cls : "") + '">' + (bold != null ? "<b>" + esc(bold) + "</b>" : "") + esc(text) + "</span>";
  }
  function offlineChip() { return store.status === "offline" ? chip("Offline \u2014 showing saved info", null, "offline") : ""; }

  // ---------- screens ----------
  function liveCameras() {
    var out = [];
    (store.feed ? store.feed.schools : []).forEach(function (s) {
      s.live.forEach(function (c) { if (store.liveIds[c.id]) out.push([s, c]); });
    });
    return out;
  }

  var screens = {
    home: function () {
      var schools = store.feed.schools, upcoming = store.upcoming();
      var html = '<div class="section hero">' +
        '<img class="photo" src="img/hero.jpg" alt=""><div class="shade"></div><div class="content">' +
        '<div class="eyebrow">Education-based live streaming</div>' +
        "<h1>Watch your school live</h1>" +
        "<p>High school games, concerts and events from across Nebraska \u2014 live and on replay, free.</p>" +
        '<div class="chips">' + chip("schools", schools.length) + chip("upcoming events", upcoming.length) + chip("Free to watch") + offlineChip() + "</div>" +
        '<div class="buttons">' + pill("Browse schools", "primary", "hero-schools", function () { goTab("schools"); }) +
        pill("Full schedule", "glass", "hero-schedule", function () { goTab("schedule"); }) + "</div></div></div>";

      var cams = liveCameras();
      if (cams.length) {
        html += shelf("Live now", cams.map(function (p) { return liveTile(p[0], p[1]); }), { dot: true, trailing: cams.length + " on now" });
      } else {
        var next = upcoming.filter(function (e) { return e.start > Date.now(); })[0];
        html += noteSection("Live now", next ? "No games are on right now. Next up: " + next.title + ", " + fmt.when(next.start) + "."
          : "No games are on right now. Check back soon.");
      }
      var favs = schools.filter(function (s) { return store.isFavorite(s.slug); });
      html += shelf("My schools", favs.map(schoolTile));
      html += shelf("Coming up", upcoming.slice(0, 15).map(function (e) { return matchupTile(e); }), { trailing: "Next two weeks" });
      html += shelf("Schools on Striv", schools.map(schoolTile), { trailing: schools.length + " schools" });
      return html;
    },

    schools: function () {
      var schools = store.feed.schools;
      return '<div class="section"><div class="page-title">Schools</div><div class="page-sub">' +
        esc(schools.length + " schools stream their games on Striv. Pick one to watch live or catch a replay.") + "</div></div>" +
        '<div class="grid">' + schools.map(schoolTile).join("") + "</div>";
    },

    schedule: function () {
      var events = store.upcoming(), days = [], byDay = {};
      events.forEach(function (e) {
        var k = fmt.dayKey(e.start);
        if (!byDay[k]) { byDay[k] = []; days.push(k); }
        byDay[k].push(e);
      });
      var html = '<div class="section"><div class="page-title">Schedule</div><div class="page-sub">' +
        esc(events.length ? plural(events.length, "game", "games") + " in the next two weeks. Times are Central." : "No games are scheduled in the next two weeks.") +
        "</div></div>";
      days.forEach(function (k) {
        var list = byDay[k];
        html += '<div class="section"><div class="day-header" style="margin-top:26px">' + esc(fmt.dayHeader(list[0].start)) + "</div>" +
          '<div class="track"><div class="track-inner">' + list.map(function (e) { return matchupTile(e, { hideDay: true }); }).join("") + "</div></div></div>";
      });
      return html;
    },

    search: function () {
      var rows = ["ABCDEF", "GHIJKL", "MNOPQR", "STUVWX", "YZ1234", "567890"];
      var kb = '<div class="query">' + (searchText ? esc(searchText) : '<span class="ph">Search schools</span>') + '<span class="caret"></span></div>';
      rows.forEach(function (r) {
        for (var i = 0; i < r.length; i++) {
          (function (ch) { kb += '<div class="key f"' + focusAttrs("key-" + ch, function () { typeChar(ch); }) + ">" + ch + "</div>"; })(r.charAt(i));
        }
        kb += "<br>";
      });
      kb += '<div class="key wide f"' + focusAttrs("key-space", function () { typeChar(" "); }) + ">Space</div>" +
        '<div class="key wide f"' + focusAttrs("key-del", function () { searchText = searchText.slice(0, -1); render(); }) + ">\u232B Delete</div>";
      var results = store.search(searchText);
      var right = results.length
        ? '<div class="shelf-title" style="padding:0 0 26px"><h2>' + esc(searchText ? "Results" : "All schools") + '</h2><span class="trailing">' +
          esc(plural(results.length, "school", "schools")) + '</span></div><div class="grid">' + results.map(schoolTile).join("") + "</div>"
        : '<div class="note-card" style="margin:0">No schools match \u201C' + esc(searchText) + "\u201D.</div>";
      return '<div class="section"><div class="page-title" style="margin-bottom:30px">Search</div></div>' +
        '<div class="search-wrap"><div class="keyboard">' + kb + '</div><div class="results">' + right + "</div></div>";
    },

    school: function (page) {
      var s = store.school(page.slug);
      if (!s) return '<div class="note-card">This school isn\u2019t on Striv right now.</div>';
      var color = Striv.schoolColor(s.slug, s.name), events = store.upcoming(s.slug), fav = store.isFavorite(s.slug);
      var buttons = s.live.map(function (cam) {
        var on = !!store.liveIds[cam.id];
        return pill(on ? "Watch live \u00B7 " + cam.label : cam.label, on ? "live" : "glass", "cam-" + cam.id, function () {
          play({ account: s.account, kind: "live", id: cam.id, title: s.name + " \u00B7 " + cam.label });
        }, on ? "\u25CF" : "\u25B6");
      }).join("") + pill(fav ? "In My schools" : "Add to My schools", fav ? "primary" : "glass", "fav", function () {
        store.toggleFavorite(s.slug);
      }, fav ? "\u2605" : "\u2606");
      var bg = s.banner ? '<img class="photo" src="' + esc(s.banner) + '" alt="">'
        : '<div class="photo" style="background:linear-gradient(90deg,#111117,' + esc(color) + ')"></div>';
      var html = '<div class="section hero school-hero">' + bg + '<div class="shade"></div><div class="content">' +
        '<div class="who">' + logoImg(s.logo, 130, s.name, color, true) + "<h1>" + esc(s.name) + "</h1></div>" +
        '<div class="chips">' + chip("videos", s.videos.length) + chip("upcoming games", events.length) + offlineChip() + "</div>" +
        '<div class="buttons">' + buttons + "</div></div></div>";
      html += s.videos.length ? shelf("On-demand", s.videos.map(function (v) { return videoTile(s, v); }), { trailing: plural(s.videos.length, "video", "videos") })
        : noteSection("On-demand", "No replays yet.");
      html += events.length ? shelf("Coming up", events.map(function (e) { return matchupTile(e, { noAction: true }); }), { trailing: plural(events.length, "game", "games") })
        : noteSection("Coming up", "No games scheduled in the next two weeks.");
      return html;
    }
  };

  // ---------- navigation state ----------
  var TABS = [["home", "Home"], ["schools", "Schools"], ["schedule", "Schedule"], ["search", "Search"]];
  var tab = "home", stack = [{ name: "home" }], searchText = "";
  function page() { return stack[stack.length - 1]; }

  function goTab(name) {
    tab = name; stack = [{ name: name }];
    render({ focusFirstContent: true });
  }
  function openSchool(slug) {
    page().focusKey = focused ? focused.getAttribute("data-key") : null;
    page().scrollY = scrollY;
    stack.push({ name: "school", slug: slug });
    render({ focusFirstContent: true });
  }
  function back() {
    if (stack.length > 1) {
      stack.pop();
      render({ restore: true });
    } else if (tab !== "home") {
      goTab("home");
    } else if (!focused || !focused.closest("#nav")) {
      focus(navTabEl());
    } else {
      openDialog();
    }
  }
  function typeChar(ch) {
    if (searchText.length < 30) searchText += ch;
    render();
  }

  // ---------- render ----------
  var scrollY = 0;
  function renderNav() {
    var current = page().name === "school" ? tab : page().name;
    $("#nav-tabs").innerHTML = TABS.map(function (t) {
      return '<div class="tab f' + (t[0] === current ? " current" : "") + '"' + focusAttrs("tab-" + t[0], function () { goTab(t[0]); }) + ">" + t[1] + "</div>";
    }).join("");
    var st = $("#nav .status");
    st.className = "status" + (store.status === "offline" ? " show" : "");
  }
  function navTabEl() { return $("#nav .tab.current") || $("#nav .tab"); }

  function render(opts) {
    opts = opts || {};
    if (!store.feed) return;
    var keepKey = focused ? focused.getAttribute("data-key") : null;
    var inNav = focused && focused.closest && focused.closest("#nav");
    // Keep the exit dialog's buttons working if the page re-renders underneath it.
    var keep = {};
    Object.keys(actions).forEach(function (k) { if (k.indexOf("dlg-") === 0) keep[k] = actions[k]; });
    actions = keep; keyCount = {};
    renderNav();
    $("#scroller").innerHTML = screens[page().name](page());
    $("#screen").style.display = "block";
    $("#loading").style.display = "none";

    var target = null;
    if (opts.restore && page().focusKey) {
      target = document.querySelector('[data-key="' + cssEsc(page().focusKey) + '"]');
      setScroll(page().scrollY || 0);
    } else if (opts.focusFirstContent) {
      setScroll(0);
      target = $("#scroller .f");
    } else if (keepKey) {
      target = document.querySelector('[data-key="' + cssEsc(keepKey) + '"]');
      if (!target && inNav) target = navTabEl();
    }
    if (!target) target = $("#scroller .f") || navTabEl();
    focus(target, { instant: !!opts.restore });
  }
  function cssEsc(s) { return String(s).replace(/["\\]/g, "\\$&"); }

  // ---------- focus engine (spatial navigation for the remote's arrows) ----------
  var focused = null;
  function setScroll(y) {
    scrollY = Math.max(0, y);
    $("#scroller").style.transform = "translateY(" + (-scrollY) + "px)";
  }
  function offsetWithin(el, ancestor) {
    var x = 0, y = 0, n = el;
    while (n && n !== ancestor) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x: x, y: y };
  }

  function focus(el, opts) {
    if (!el) return;
    if (focused) focused.classList.remove("focused");
    focused = el;
    el.classList.add("focused");
    var group = el.closest(".track, .grid, #nav, .keyboard, .buttons");
    if (group) group._last = el.getAttribute("data-key");
    if (!el.closest("#scroller")) return;

    // Horizontal rows: slide so the card is fully on screen.
    var inner = el.closest(".track-inner");
    if (inner) {
      var cur = inner._x || 0, left = el.offsetLeft, right = left + el.offsetWidth, pad = 80;
      var x = cur;
      if (left - x < pad) x = left - pad;
      if (right - x > 1920 - pad) x = right - 1920 + pad;
      var maxX = Math.max(0, inner.offsetWidth - 1920);
      x = Math.max(0, Math.min(x, maxX));
      inner._x = x;
      inner.style.transform = "translateX(" + (-x) + "px)";
    }

    // Page: keep the focused row (title included) on screen below the top bar.
    var scroller = $("#scroller");
    var section = el.closest(".section");
    var box = section && section.offsetHeight < 760 ? section : el;
    var pos = offsetWithin(box, scroller);
    var top = pos.y, bottom = top + box.offsetHeight;
    var y = scrollY;
    // Anything that fits on the first screen shows the page from the top.
    if ((section && section === scroller.firstElementChild) || bottom <= 1080 - 30) y = 0;
    else {
      if (top < y + 130) y = top - 130;
      if (bottom > y + 1080 - 30) y = bottom - 1080 + 30;
    }
    if (opts && opts.instant) { scroller.style.transition = "none"; setScroll(y); scroller.offsetHeight; scroller.style.transition = ""; }
    else setScroll(y);
  }

  function focusables() {
    var root = $("#dialog").classList.contains("open") ? $("#dialog") : $("#stage");
    return Array.prototype.slice.call(root.querySelectorAll(".f")).filter(function (el) {
      return !el.closest("#dialog") || root.id === "dialog";
    });
  }

  function move(dir) {
    if (!focused) { focus($("#scroller .f") || navTabEl()); return; }
    var cur = focused.getBoundingClientRect();
    var cx = cur.left + cur.width / 2, cy = cur.top + cur.height / 2;
    var best = null, bestScore = Infinity;
    focusables().forEach(function (el) {
      if (el === focused) return;
      var r = el.getBoundingClientRect();
      var ex = r.left + r.width / 2, ey = r.top + r.height / 2, primary, secondary;
      if (dir === "left" || dir === "right") {
        primary = dir === "right" ? r.left - cur.right : cur.left - r.right;
        if ((dir === "right" ? ex <= cx + 2 : ex >= cx - 2)) return;
        var overlap = Math.min(r.bottom, cur.bottom) - Math.max(r.top, cur.top);
        if (overlap <= 0) return; // only move within the same line
        secondary = Math.abs(ey - cy);
      } else {
        primary = dir === "down" ? r.top - cur.bottom : cur.top - r.bottom;
        if ((dir === "down" ? ey <= cy + 2 : ey >= cy - 2)) return;
        secondary = Math.abs(ex - cx);
        // Off-screen cards in a row are reachable with left/right, not up/down.
        if (r.right < 0 || r.left > window.innerWidth) secondary += 100000;
      }
      var score = Math.max(primary, -40) + secondary * (dir === "left" || dir === "right" ? 3 : 0.6);
      if (score < bestScore) { bestScore = score; best = el; }
    });
    if (!best) return;
    // Entering a row or the top bar from above/below: return to the card you were on last time.
    if (dir === "up" || dir === "down") {
      var g = best.closest(".track, #nav");
      if (g && g !== focused.closest(".track, #nav")) {
        var remembered = g.closest("#nav") ? navTabEl() : (g._last && g.querySelector('[data-key="' + cssEsc(g._last) + '"]'));
        if (remembered) best = remembered;
      }
    }
    focus(best);
  }

  function activate() {
    if (!focused) return;
    var fn = actions[focused.getAttribute("data-key")];
    if (fn) fn();
  }

  // ---------- exit dialog ----------
  var dialogReturn = null;
  function openDialog() {
    dialogReturn = focused;
    $("#dialog .buttons").innerHTML =
      pill("Keep watching", "white", "dlg-stay", closeDialog) + pill("Exit Striv", "primary", "dlg-exit", exitApp);
    $("#dialog").classList.add("open");
    focus($("#dialog .f"));
  }
  function closeDialog() {
    $("#dialog").classList.remove("open");
    focus(dialogReturn);
  }
  function exitApp() {
    try { tizen.application.getCurrentApplication().exit(); }
    catch (e) { window.close(); }
    closeDialog();
  }

  // ---------- player ----------
  var player = { open: false, req: null, hls: null, hideTimer: null, token: 0, stallChecks: 0 };
  var video = null;

  function loadHlsJs() {
    if (window.Hls) return Promise.resolve(window.Hls);
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = HLS_JS;
      s.onload = function () { resolve(window.Hls); };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function playerMsg(html) {
    var m = $("#player .msg");
    m.innerHTML = html || "";
    m.className = "msg" + (html ? " show" : "");
  }
  function showOverlay() {
    $("#player .overlay").classList.remove("hidden");
    clearTimeout(player.hideTimer);
    player.hideTimer = setTimeout(function () {
      if (video && !video.paused) $("#player .overlay").classList.add("hidden");
    }, 4000);
  }
  function clock(t) {
    if (!isFinite(t)) return "0:00";
    t = Math.max(0, Math.floor(t));
    var h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = t % 60;
    return (h ? h + ":" + (m < 10 ? "0" : "") : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }
  function updateBar() {
    if (!video || !player.req) return;
    var live = player.req.kind === "live";
    $("#player .pp").textContent = video.paused ? "\u25B6" : "\u275A\u275A";
    $("#player .bar").style.display = live ? "none" : "block";
    $("#player .times").textContent = live ? "Live" : clock(video.currentTime) + " / " + clock(video.duration);
    if (!live && video.duration) $("#player .fill").style.width = (100 * video.currentTime / video.duration) + "%";
  }

  function play(req) {
    player.open = true; player.req = req; player.stallChecks = 0;
    var token = ++player.token;
    $("#player").classList.add("open");
    $("#player .p-title").textContent = req.title;
    $("#player .p-top .badge-live").style.display = req.kind === "live" ? "inline-flex" : "none";
    $("#player .hint").textContent = req.kind === "live" ? "OK: pause  \u00B7  Back: close" : "OK: pause  \u00B7  \u25C0 \u25B6: skip 10s  \u00B7  Back: close";
    playerMsg('<div class="spinner"></div>');
    showOverlay(); updateBar();

    Striv.resolvePlayback(req.account, req.kind, req.id).then(function (res) {
      if (token !== player.token) return;
      if (!res.ok) { playerMsg(esc(res.message) + '<div class="sub">Press Back to return.</div>'); return; }
      return attach(res.url).then(function () {
        if (token !== player.token) return;
        var p = video.play();
        if (p && p.catch) p.catch(function () { /* autoplay blocked: OK starts it */ });
      });
    }).catch(function () {
      if (token === player.token) playerMsg(esc(Striv.UNAVAILABLE) + '<div class="sub">Press Back to return.</div>');
    });
  }

  function attach(url) {
    detach();
    // Samsung TVs play HLS in <video> themselves (Samsung's own player), so use that on the TV.
    // hls.js is only for testing in Chrome on a computer (or ?hlsjs=1 on the TV).
    if (qp.native === "1" || (tizen && qp.hlsjs !== "1")) { video.src = url; return Promise.resolve(); }
    return loadHlsJs().catch(function () { return null; }).then(function (Hls) {
      if (!Hls || !Hls.isSupported()) { video.src = url; return; }
      var h = new Hls({ enableWorker: true, lowLatencyMode: false, backBufferLength: 60 });
      player.hls = h;
      h.on(Hls.Events.ERROR, function (ev, data) {
        if (!data.fatal) return;
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR && player.stallChecks++ < 3) { h.startLoad(); return; }
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR && player.stallChecks++ < 3) { h.recoverMediaError(); return; }
        onPlaybackFailed();
      });
      h.loadSource(url);
      h.attachMedia(video);
    });
  }
  function detach() {
    if (player.hls) { try { player.hls.destroy(); } catch (e) { /* ignore */ } player.hls = null; }
    if (video) { video.pause(); video.removeAttribute("src"); try { video.load(); } catch (e) { /* ignore */ } }
  }
  function onPlaybackFailed() {
    var req = player.req, token = player.token;
    if (!req) return;
    if (req.kind !== "live") { playerMsg(esc(Striv.UNAVAILABLE) + '<div class="sub">Press Back to return.</div>'); return; }
    Striv.isOnAir(req.account, req.id).then(function (on) {
      if (token !== player.token) return;
      if (on) play(req); // the camera hiccupped: start again
      else playerMsg("The broadcast has ended." + '<div class="sub">Check the schedule for the next game. Press Back to return.</div>');
    });
  }
  function closePlayer() {
    player.open = false; player.req = null; player.token++;
    detach();
    playerMsg("");
    $("#player").classList.remove("open");
  }
  function togglePlay() {
    if (!video) return;
    if (video.paused) { var p = video.play(); if (p && p.catch) p.catch(function () {}); } else video.pause();
    showOverlay(); updateBar();
  }
  function seek(sec) {
    if (!video || !player.req || player.req.kind === "live" || !isFinite(video.duration)) return;
    video.currentTime = Math.max(0, Math.min(video.duration - 1, video.currentTime + sec));
    showOverlay(); updateBar();
  }

  function playerKey(k) {
    if (is(k, KEY.BACK) || is(k, KEY.STOP)) closePlayer();
    else if (is(k, KEY.OK) || is(k, KEY.PLAYPAUSE)) togglePlay();
    else if (is(k, KEY.PLAY)) { if (video.paused) togglePlay(); }
    else if (is(k, KEY.PAUSE)) { if (!video.paused) togglePlay(); }
    else if (is(k, KEY.LEFT) || is(k, KEY.RW)) seek(-10);
    else if (is(k, KEY.RIGHT) || is(k, KEY.FF)) seek(10);
    else showOverlay();
  }

  // ---------- keys ----------
  function onKey(ev) {
    var k = ev.keyCode;
    var handled = true;
    if (player.open) playerKey(k);
    else if ($("#dialog").classList.contains("open") && is(k, KEY.BACK)) closeDialog();
    else if (is(k, KEY.LEFT)) move("left");
    else if (is(k, KEY.RIGHT)) move("right");
    else if (is(k, KEY.UP)) move("up");
    else if (is(k, KEY.DOWN)) move("down");
    else if (is(k, KEY.OK)) activate();
    else if (is(k, KEY.BACK)) back();
    else if (page().name === "search" && !ev.ctrlKey && !ev.metaKey && ev.key && /^[a-z0-9 ]$/i.test(ev.key)) typeChar(ev.key.toUpperCase());
    else handled = false;
    if (handled) ev.preventDefault();
  }

  // Mouse/pointer (Samsung's Smart Remote pointer, and testing on a computer).
  function onClick(ev) {
    var el = ev.target.closest(".f");
    if (!el) return;
    focus(el);
    activate();
  }

  // ---------- debug helpers (URL parameters) ----------
  // ?fakelive=alma,crete  shows those schools' first camera as live (for screenshots)
  // ?tab=schools|schedule|search   ?school=<slug>   ?hlsjs=1 (force hls.js)
  Striv.debug = {
    fakeLive: function (feed, live) {
      if (!qp.fakelive) return;
      var want = qp.fakelive.split(",");
      feed.schools.forEach(function (s) { if (want.indexOf(s.slug) >= 0 && s.live[0]) live[s.live[0].id] = true; });
    }
  };

  // ---------- start ----------
  function tick() {
    var d = new Date(), h = d.getHours(), m = d.getMinutes();
    $("#nav .clock").textContent = ((h % 12) || 12) + ":" + (m < 10 ? "0" : "") + m + (h < 12 ? " AM" : " PM");
  }

  var first = true;
  function onStore(what) {
    if (!store.feed) {
      if (store.status === "error") {
        $("#loading").innerHTML = '<img class="logo" src="img/logo.png" alt="Striv"><h1>Can\u2019t reach Striv</h1>' +
          "<p>Check your TV\u2019s internet connection and try again.</p>" +
          '<div class="buttons">' + pill("Try again", "primary", "retry", function () {
            $("#loading").innerHTML = '<img class="logo" src="img/logo.png" alt="Striv"><div class="spinner"></div>';
            store.refresh();
          }) + "</div>";
        focus($("#loading .f"));
      }
      return;
    }
    if (first) {
      first = false;
      if (qp.school && store.school(qp.school)) { stack = [{ name: "home" }, { name: "school", slug: qp.school }]; }
      else if (qp.tab && screens[qp.tab]) { tab = qp.tab; stack = [{ name: qp.tab }]; }
      render({ focusFirstContent: true });
      // ?keys=down,down,right,ok  presses remote keys after loading (for testing without a TV)
      if (qp.keys) {
        var codes = { left: 37, up: 38, right: 39, down: 40, ok: 13, back: 8 };
        qp.keys.split(",").forEach(function (name, i) {
          setTimeout(function () { onKey({ keyCode: codes[name] || +name, preventDefault: function () {} }); }, 300 * (i + 1));
        });
      }
      return;
    }
    if (player.open && what === "live") return; // nothing visible changes under the player
    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    video = $("#player video");
    ["play", "pause", "timeupdate", "durationchange"].forEach(function (e) { video.addEventListener(e, updateBar); });
    video.addEventListener("playing", function () { playerMsg(""); showOverlay(); });
    video.addEventListener("waiting", function () { playerMsg('<div class="spinner"></div>'); });
    video.addEventListener("ended", function () { if (player.req && player.req.kind === "live") onPlaybackFailed(); else closePlayer(); });
    video.addEventListener("error", function () { if (!player.hls) onPlaybackFailed(); });

    fitStage();
    window.addEventListener("resize", fitStage);
    document.addEventListener("keydown", onKey);
    registerSamsungKeys();
    // Samsung's rule: when the viewer switches apps or opens the TV menu, pause, and carry on when they return.
    var pausedByHide = false;
    document.addEventListener("visibilitychange", function () {
      if (!player.open || !video) return;
      if (document.hidden) { pausedByHide = !video.paused; if (pausedByHide) video.pause(); }
      else if (pausedByHide) { pausedByHide = false; togglePlay(); }
    });
    document.addEventListener("click", onClick);
    tick(); setInterval(tick, 15000);
    store.onChange(onStore);
    store.start();
  });
})();
