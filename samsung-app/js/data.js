/*
 * Striv data layer for the Samsung (Tizen) app.
 * Reads striv.tv pages directly (there is no API) - a port of the Roku app's StrivParse.brs
 * and the iPhone/Apple TV app's StrivKit. striv.tv and Dacast both allow cross-site reads,
 * so no server of our own is needed.
 *
 * Written in plain ES2017 (no optional chaining, no ??) because 2017 Samsung TVs run Chromium 47.
 */
var Striv = window.Striv || {};
window.Striv = Striv;

Striv.config = {
  base: "https://striv.tv",
  scheduleDays: 14,
  syncMinutes: 15,          // re-read striv.tv this often
  liveRefreshSeconds: 90,   // re-check which cameras are on air
  maxVideosPerSchool: 40,
  dacastAccess: "https://playback.dacast.com/content/access",
  cacheKey: "striv-feed-v1",
  favoritesKey: "striv-favorites"
};

(function () {
  "use strict";
  var cfg = Striv.config;

  // ---------- text helpers ----------
  var ENTITIES = [["&amp;", "&"], ["&#039;", "'"], ["&#39;", "'"], ["&quot;", '"'], ["&lt;", "<"], ["&gt;", ">"],
    ["&#8217;", "’"], ["&#8216;", "‘"], ["&#8211;", "–"], ["&#8212;", "—"],
    ["&#8220;", "“"], ["&#8221;", "”"], ["&nbsp;", " "]];

  function cleanText(s) {
    s = String(s || "").replace(/\s+/g, " ");
    if (s.indexOf("&") >= 0) {
      for (var i = 0; i < ENTITIES.length; i++) s = s.split(ENTITIES[i][0]).join(ENTITIES[i][1]);
    }
    return s.replace(/\s+/g, " ").trim();
  }
  function absURL(u) { return u && u.charAt(0) === "/" ? cfg.base + u : u; }

  // Same ordered rules as the Roku/iPhone apps: first match wins.
  var SPORT_RULES = [
    ["Football", /football/i], ["Volleyball", /volleyball|\bvb\b/i],
    ["Basketball", /basketball|\bbb\b|\bbbb\b|\bgbb\b/i], ["Wrestling", /wrestl/i], ["Soccer", /soccer/i],
    ["Baseball", /baseball|legion/i], ["Softball", /softball/i], ["Track & Field", /track|\bfield\b/i],
    ["Cross Country", /cross ?country|\bxc\b/i], ["Golf", /golf/i], ["Tennis", /tennis/i],
    ["Swimming", /swim|dive/i], ["Bowling", /bowling/i],
    ["Music & Arts", /concert|band|choir|music|musical|play\b|theat|show choir|art/i],
    ["Graduation", /graduat|commencement/i]
  ];
  function sportOf(title) {
    for (var i = 0; i < SPORT_RULES.length; i++) if (SPORT_RULES[i][1].test(title)) return SPORT_RULES[i][0];
    return "Other";
  }

  // ---------- Central time ----------
  // All striv.tv times are Central. Build a Date from a Central wall-clock time.
  var TZ = "America/Chicago";
  var partsFmt = null;
  function centralParts(d) {
    if (!partsFmt) {
      partsFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour12: false, year: "numeric", month: "2-digit",
        day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    }
    var o = {};
    partsFmt.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    return { y: +o.year, m: +o.month, d: +o.day, h: (+o.hour) % 24, mi: +o.minute };
  }
  function centralWallClock(dateKey, hour, minute) {
    var p = dateKey.split("-").map(Number);
    if (p.length !== 3) return null;
    var guess = Date.UTC(p[0], p[1] - 1, p[2], hour, minute);
    // Find the Central offset at that moment and correct for it (twice handles DST edges).
    for (var i = 0; i < 2; i++) {
      var c = centralParts(new Date(guess));
      var asUTC = Date.UTC(c.y, c.m - 1, c.d, c.h, c.mi);
      guess += Date.UTC(p[0], p[1] - 1, p[2], hour, minute) - asUTC;
    }
    return guess;
  }
  function centralDateKey(ms) {
    var c = centralParts(new Date(ms));
    return c.y + "-" + (c.m < 10 ? "0" : "") + c.m + "-" + (c.d < 10 ? "0" : "") + c.d;
  }
  function nextDateKeys(n) {
    var keys = [], now = Date.now();
    for (var i = 0; i < n; i++) keys.push(centralDateKey(now + i * 86400000));
    return keys;
  }

  // ---------- parsers (change these if striv.tv's HTML changes) ----------
  var reSchool = /<a class="searchable" href="(https:\/\/striv\.tv\/channel\/([^\/"]+)\/)"[^>]*>([^<]+)<\/a>/g;
  var reBanner = /<div id="title-area"[^>]*background-image:\s*url\(['"]?([^'")]+)['"]?\)/;
  var reOGImage = /<meta property="og:image" content="([^"]+)"/;
  var reIframe = /iframe\.dacast\.com\/live\/([0-9a-f]{32})\/([0-9a-f-]{36})/;
  var reBigPlayer = /<div id="big-player">\s*<h2>([^<]*)<\/h2>([\s\S]*?)<!-- \/#big-player -->/;
  var reExtra = /<div class=["']stream-container["']>\s*<h2>([^<]*)<\/h2>([\s\S]*?)<\/div>/g;
  var reVod = /<a class="ondemand-thumb dacast[^"]*"[^>]*media_id="([0-9a-f-]{36})"[^>]*title="([^"]*)"[^>]*description="([^"]*)"[^>]*>\s*<img class="thumb[^"]*" src="([^"]+)"/g;
  var reBlock = /<div class="upcoming-event ([^"]*)">([\s\S]*?)<\/div>/g;
  var reSlug = /href="https:\/\/striv\.tv\/channel\/([^\/"]+)\/"/;
  var reAway = /<span class="school1"><img src="([^"]*)"\s*\/?>([^<]*)<\/span>/;
  var reHome = /<span class="school2[^"]*"><img src="([^"]*)"\s*\/?>([^<]*)<\/span>/;
  var reLevel = /<span class="level">([^<]*)<\/span>/;
  var reTime = /<span class="time">\s*(\d{1,2}):(\d{2})\s*([AaPp][Mm])?/;

  function allMatches(re, s) {
    var out = [], m;
    re.lastIndex = 0;
    while ((m = re.exec(s)) !== null) out.push(m);
    return out;
  }

  function parseSchoolList(html) {
    var seen = {}, out = [];
    allMatches(reSchool, html).forEach(function (g) {
      if (seen[g[2]]) return;
      seen[g[2]] = true;
      out.push({ slug: g[2], name: cleanText(g[3]), url: g[1] });
    });
    return out;
  }

  function parseChannelPage(html) {
    var og = reOGImage.exec(html), bn = reBanner.exec(html);
    var res = { logo: og ? og[1] : "", banner: bn ? absURL(bn[1].trim()) : "", account: "", live: [], videos: [] };
    var seen = {};
    var big = reBigPlayer.exec(html);
    if (big) {
      var f = reIframe.exec(big[2]);
      if (f) {
        res.account = f[1];
        res.live.push({ id: f[2], label: cleanText(big[1]) || "Main Stream" });
        seen[f[2]] = true;
      }
    }
    allMatches(reExtra, html).forEach(function (g) {
      var f2 = reIframe.exec(g[2]);
      if (!f2 || seen[f2[2]]) return;
      if (!res.account) res.account = f2[1];
      res.live.push({ id: f2[2], label: cleanText(g[1]) || "Stream " + (res.live.length + 1) });
      seen[f2[2]] = true;
    });
    var vods = allMatches(reVod, html);
    for (var i = 0; i < vods.length && res.videos.length < cfg.maxVideosPerSchool; i++) {
      var title = cleanText(vods[i][2]);
      res.videos.push({ id: vods[i][1], title: title, description: cleanText(vods[i][3]), thumb: vods[i][4], sport: sportOf(title) });
    }
    return res;
  }

  function parseSchedulePage(html, dateKey) {
    var out = [];
    allMatches(reBlock, html).forEach(function (g) {
      var s = reSlug.exec(g[2]);
      if (!s) return;
      var inner = g[2];
      var sportClass = g[1].split(" ").filter(function (c) { return c && c !== "not-varsity"; })[0];
      var sport = sportClass ? sportClass.charAt(0).toUpperCase() + sportClass.slice(1) : "Event";
      var ev = { school: s[1], title: "", sport: sport, gender: "", homeName: "", homeLogo: "", awayName: "", awayLogo: "", start: null };
      var h = reHome.exec(inner), a = reAway.exec(inner), l = reLevel.exec(inner), t = reTime.exec(inner);
      if (h) { ev.homeName = cleanText(h[2]); ev.homeLogo = absURL(h[1]); }
      if (a) { ev.awayName = cleanText(a[2]); ev.awayLogo = absURL(a[1]); }
      if (l) ev.gender = cleanText(l[1]);
      if (t) {
        var hr = +t[1], mi = +t[2], ap = (t[3] || "").toUpperCase();
        if (ap === "PM" && hr < 12) hr += 12;
        if (ap === "AM" && hr === 12) hr = 0;
        if (!ap && hr < 11) hr += 12; // same rule as the Roku app
        ev.start = centralWallClock(dateKey, hr, mi);
      }
      if (ev.awayName && ev.homeName) ev.title = ev.awayName + " at " + ev.homeName;
      else ev.title = ev.homeName || sport;
      // Games that already started show LIVE/FINAL instead of a time: leave them out.
      if (ev.start) out.push(ev);
    });
    return out;
  }

  // ---------- networking ----------
  function httpGet(url, timeoutMs) {
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, timeoutMs || 20000);
    return fetch(url, { signal: ctrl ? ctrl.signal : undefined, credentials: "omit" })
      .then(function (r) { return r.text().then(function (body) { return { code: r.status, body: body }; }); })
      .catch(function () { return { code: 0, body: "" }; })
      .then(function (res) { clearTimeout(timer); return res; });
  }

  // Runs fn over items, at most `limit` at a time. Keeps order.
  function mapLimit(items, limit, fn) {
    var results = new Array(items.length), next = 0;
    function worker() {
      if (next >= items.length) return Promise.resolve();
      var i = next++;
      return Promise.resolve(fn(items[i], i)).then(function (r) { results[i] = r; return worker(); });
    }
    var workers = [];
    for (var w = 0; w < Math.min(limit, items.length); w++) workers.push(worker());
    return Promise.all(workers).then(function () { return results; });
  }

  // ---------- school colors (same list the striv.tv redesign uses) ----------
  var colors = { accent: {}, channels: {}, names: {} };
  function loadColors() {
    return httpGet("data/school-colors.json", 8000).then(function (r) {
      try { if (r.code === 200 || (r.code === 0 && r.body)) colors = JSON.parse(r.body); } catch (e) { /* keep defaults */ }
    });
  }
  var reLogoAbbr = /Logo-([^.\/?]+)\./;
  Striv.abbrFor = function (slug, name) {
    return (slug && colors.channels[slug]) || (name && colors.names[String(name).toLowerCase()]) || "";
  };
  Striv.abbrFromLogo = function (url) { var m = reLogoAbbr.exec(url || ""); return m ? m[1].toUpperCase() : ""; };
  Striv.schoolColor = function (slug, name) { return colors.accent[Striv.abbrFor(slug, name)] || "#F98315"; };
  Striv.logoColor = function (url, fallbackSlug) {
    var a = Striv.abbrFromLogo(url);
    return (a && colors.accent[a]) || Striv.schoolColor(fallbackSlug);
  };

  // ---------- feed ----------
  function syncFromStriv() {
    return httpGet(cfg.base + "/schools/", 20000).then(function (list) {
      if (list.code !== 200) return null;
      var schools = parseSchoolList(list.body);
      if (!schools.length) return null;

      var keys = nextDateKeys(cfg.scheduleDays);
      var tag = "&_=" + Math.floor(Date.now() / 1000); // beat striv.tv's page cache
      var schedule = mapLimit(keys, 7, function (k) {
        return httpGet(cfg.base + "/upcoming-events/?date=" + k + tag, 20000).then(function (r) {
          return r.code === 200 ? parseSchedulePage(r.body, k) : [];
        });
      });
      var channels = mapLimit(schools, 8, function (s) {
        return httpGet(s.url, 25000).then(function (r) {
          if (r.code !== 200) return null;
          var d = parseChannelPage(r.body);
          return { slug: s.slug, name: s.name, url: s.url, logo: d.logo, banner: d.banner, account: d.account,
            live: d.live, videos: d.videos };
        });
      });
      return Promise.all([schedule, channels]).then(function (both) {
        var events = [].concat.apply([], both[0]);
        var out = both[1].filter(Boolean);
        if (!out.length) return null;
        var account = "";
        out.forEach(function (s) { if (!account && s.account) account = s.account; });
        out.forEach(function (s) { if (!s.account) s.account = account; });
        out.sort(function (a, b) { return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1; });
        return { generated: Date.now(), dacastAccount: account, schools: out, events: events };
      });
    });
  }

  function readCache() {
    try {
      var f = JSON.parse(localStorage.getItem(cfg.cacheKey) || "null");
      return f && f.schools && f.schools.length ? f : null;
    } catch (e) { return null; }
  }
  function writeCache(feed) {
    try { localStorage.setItem(cfg.cacheKey, JSON.stringify(feed)); } catch (e) { /* storage full: skip */ }
  }

  Striv.store = {
    feed: null,
    status: "loading",   // loading | ready | offline | error
    liveIds: {},          // streamId -> true for cameras on air right now
    listeners: [],
    onChange: function (fn) { this.listeners.push(fn); },
    emit: function (what) { this.listeners.forEach(function (fn) { fn(what); }); },

    start: function () {
      var self = this;
      return loadColors().then(function () {
        var cached = readCache();
        if (cached) { self.feed = cached; self.status = "ready"; self.emit("feed"); }
        // Show the saved copy right away; read striv.tv if it's older than syncMinutes (or missing).
        var stale = !cached || Date.now() - cached.generated > cfg.syncMinutes * 60000;
        var p = stale ? self.refresh() : Promise.resolve();
        setInterval(function () { self.refresh(); }, cfg.syncMinutes * 60000);
        setInterval(function () { self.checkLive(); }, cfg.liveRefreshSeconds * 1000);
        if (!stale) self.checkLive();
        return p;
      });
    },

    refresh: function () {
      var self = this;
      if (self.refreshing) return self.refreshing;
      self.refreshing = syncFromStriv().then(function (fresh) {
        if (fresh) {
          self.feed = fresh; self.status = "ready"; writeCache(fresh);
          self.emit("feed");
          self.checkLive();
        } else {
          self.status = self.feed ? "offline" : "error";
          self.emit("status");
        }
      }).catch(function () {
        self.status = self.feed ? "offline" : "error";
        self.emit("status");
      }).then(function () { self.refreshing = null; });
      return self.refreshing;
    },

    checkLive: function () {
      var self = this;
      if (!self.feed) return Promise.resolve();
      var streams = [];
      self.feed.schools.forEach(function (s) {
        s.live.forEach(function (c) { streams.push({ account: s.account, id: c.id }); });
      });
      return mapLimit(streams, 8, function (st) {
        return Striv.isOnAir(st.account, st.id).then(function (on) { return on ? st.id : null; });
      }).then(function (ids) {
        var live = {};
        ids.forEach(function (id) { if (id) live[id] = true; });
        if (Striv.debug && Striv.debug.fakeLive) Striv.debug.fakeLive(self.feed, live);
        self.liveIds = live;
        self.emit("live");
      });
    },

    school: function (slug) {
      var list = this.feed ? this.feed.schools : [];
      for (var i = 0; i < list.length; i++) if (list[i].slug === slug) return list[i];
      return null;
    },
    isSchoolLive: function (s) {
      var ids = this.liveIds;
      return s.live.some(function (c) { return ids[c.id]; });
    },
    // Games from 3 hours ago onward, soonest first.
    upcoming: function (slug) {
      var cutoff = Date.now() - 3 * 3600000;
      return (this.feed ? this.feed.events : [])
        .filter(function (e) { return (!slug || e.school === slug) && e.start && e.start >= cutoff; })
        .sort(function (a, b) { return a.start - b.start; });
    },
    // Every word typed must start a word of the school's name.
    search: function (q) {
      var tokens = String(q).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
      var list = this.feed ? this.feed.schools : [];
      if (!tokens.length) return list;
      return list.filter(function (s) {
        var words = s.name.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
        return tokens.every(function (t) { return words.some(function (w) { return w.indexOf(t) === 0; }); });
      });
    },

    favorites: function () {
      try { return JSON.parse(localStorage.getItem(cfg.favoritesKey) || "[]"); } catch (e) { return []; }
    },
    isFavorite: function (slug) { return this.favorites().indexOf(slug) >= 0; },
    toggleFavorite: function (slug) {
      var f = this.favorites(), i = f.indexOf(slug);
      if (i >= 0) f.splice(i, 1); else f.push(slug);
      try { localStorage.setItem(cfg.favoritesKey, JSON.stringify(f)); } catch (e) { /* ignore */ }
      this.emit("favorites");
    }
  };

  // ---------- Dacast ----------
  Striv.NOT_LIVE = "This stream isn't live right now. Check the schedule for the next broadcast.";
  Striv.UNAVAILABLE = "This video isn't available right now. Please try again later.";

  function accessURL(account, kind, id) {
    return cfg.dacastAccess + "?contentId=" + encodeURIComponent(account + "-" + kind + "-" + id) + "&provider=universe";
  }
  function hlsURL(account, kind, id) {
    return httpGet(accessURL(account, kind, id), 15000).then(function (r) {
      if (r.code !== 200) return "";
      try { return JSON.parse(r.body).hls || ""; } catch (e) { return ""; }
    });
  }
  function firstVariant(master, body) {
    var lines = body.split(/\r?\n/);
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line || line.charAt(0) === "#") continue;
      if (line.indexOf("http") === 0) return line;
      var base = master.split("?")[0];
      return base.slice(0, base.lastIndexOf("/") + 1) + line;
    }
    return "";
  }
  // A live playlist only has #EXTINF segments while the camera is broadcasting.
  function playlistOnAir(hls) {
    return httpGet(hls, 10000).then(function (p) {
      if (p.code !== 200) return false;
      if (p.body.indexOf("#EXTINF") >= 0) return true;
      var v = firstVariant(hls, p.body);
      if (!v) return false;
      return httpGet(v, 10000).then(function (vp) { return vp.code === 200 && vp.body.indexOf("#EXTINF") >= 0; });
    });
  }
  Striv.isOnAir = function (account, id) {
    return hlsURL(account, "live", id).then(function (h) { return h ? playlistOnAir(h) : false; });
  };
  // -> {ok, url} or {ok:false, message}
  Striv.resolvePlayback = function (account, kind, id) {
    return hlsURL(account, kind, id).then(function (h) {
      if (!h) return { ok: false, message: Striv.UNAVAILABLE };
      if (kind !== "live") return { ok: true, url: h };
      return playlistOnAir(h).then(function (on) { return on ? { ok: true, url: h } : { ok: false, message: Striv.NOT_LIVE }; });
    });
  };

  // ---------- formatting (Central time, like striv.tv) ----------
  function fmt(opts) { opts.timeZone = TZ; return new Intl.DateTimeFormat("en-US", opts); }
  var fTime = fmt({ hour: "numeric", minute: "2-digit" });
  var fDay = fmt({ weekday: "long", month: "long", day: "numeric" });
  var fShortDay = fmt({ weekday: "short", month: "short", day: "numeric" });
  var fMD = fmt({ month: "numeric", day: "numeric" });
  Striv.fmt = {
    time: function (ms) { return fTime.format(new Date(ms)); },
    shortDate: function (ms) { return fMD.format(new Date(ms)); },
    dayKey: centralDateKey,
    dayHeader: function (ms) {
      var s = fDay.format(new Date(ms)).toUpperCase();
      return centralDateKey(ms) === centralDateKey(Date.now()) ? "TODAY · " + s : s;
    },
    when: function (ms) {
      var k = centralDateKey(ms), now = Date.now();
      var day = k === centralDateKey(now) ? "Today" : k === centralDateKey(now + 86400000) ? "Tomorrow" : fShortDay.format(new Date(ms));
      return day + " · " + fTime.format(new Date(ms));
    }
  };

  // Exposed for tests.
  Striv._parse = { parseSchoolList: parseSchoolList, parseChannelPage: parseChannelPage,
    parseSchedulePage: parseSchedulePage, centralWallClock: centralWallClock, sportOf: sportOf, cleanText: cleanText };
})();
