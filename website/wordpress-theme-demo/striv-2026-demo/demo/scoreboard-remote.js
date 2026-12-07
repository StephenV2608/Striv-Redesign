/* ======================================================================
   Striv 2026 Demo: remote.js for the Striv scoreboard app.

   On striv.tv, remote.js links the scoreboard controller to the Wirecast
   overlay through Striv's own live server. This version links them through
   the demo's WordPress site instead:
     - the controller (RemoteBroadcast) starts the game, then sends a copy of
       the finished scoreboard graphics whenever they change;
     - the overlay (RemoteViewer) checks about once a second and shows that copy,
       so it always looks exactly like the controller's scoreboard.
   Settings come from window.STRIV_SB (set by the theme for each school).
   ====================================================================== */
(function () {
  var C = window.STRIV_SB || {};
  // The scoreboard graphics the overlay shows (every design, plus extras)
  var OVERLAYS = ["basicboard", "wideoverlay", "newscorewindow", "oldscorewindow", "stackscorewindow", "baseballdataholder", "gamescroller", "broadcastbug", "ribbonbug", "cornerbug", "pillbug", "splitbug", "stadiumbug", "tabbug", "towerbug", "slantbug"];

  function post(fields) {
    var fd = new FormData();
    Object.keys(fields).forEach(function (k) { fd.append(k, fields[k]); });
    return fetch(C.ajax, { method: "POST", body: fd, credentials: "same-origin", cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }

  /* The interface the app expects (same names as Striv's remote.js) */
  function Hub() {
    this.sock = { readyState: 0, CONNECTING: 0, OPEN: 1, CLOSED: 3 };
    this.handlers = { connect: [], disconnect: [], listing: [], error: [] };
    this.listeners = {};
  }
  Hub.prototype.addOnConnectHandler = function (f) { this.handlers.connect.push(f); };
  Hub.prototype.addOnDisconnectHandler = function (f) { this.handlers.disconnect.push(f); };
  Hub.prototype.addOnListingEventHandler = function (f) { this.handlers.listing.push(f); };
  Hub.prototype.addConnectionErrorHandler = function (f) { this.handlers.error.push(f); };
  Hub.prototype.addMessageListener = function (type, f) { (this.listeners[type] = this.listeners[type] || []).push(f); };
  Hub.prototype.sendMessage = function () { /* not needed: everything travels as scoreboard copies */ };
  Hub.prototype._fire = function (name, arg) { (this.handlers[name] || []).forEach(function (f) { try { f(arg); } catch (e) { console.error(e); } }); };

  /* ---------- Controller ---------- */
  function RemoteBroadcast() { Hub.call(this); this.started = false; }
  RemoteBroadcast.prototype = Object.create(Hub.prototype);
  RemoteBroadcast.prototype.connect = function () {
    var self = this;
    // We can always save to WordPress while signed in, so we're "connected" right away
    self.sock.readyState = self.sock.OPEN;
    setTimeout(function () { self._fire("connect"); self._fire("listing", []); }, 0);
  };

  // "Start Your Event": start the game with the settings in the window, then begin sending copies
  RemoteBroadcast.prototype.initializeEvent = function (id) {
    if (this.started) return;
    this.started = true;
    var pick = function (box) { var s = $("#" + box).data("selection"); return s && s.dataset ? s.dataset.abbr : undefined; };
    var params = {
      hometeamabbr: pick("hometeampick"), awayteamabbr: pick("awayteampick"),
      pd_min: $("#lb_input_pd_min").val(), pd_sec: $("#lb_input_pd_sec").val(),
      half_min: $("#lb_input_half_min").val(), half_sec: $("#lb_input_half_sec").val(),
      ot_min: $("#lb_input_ot_min").val(), ot_sec: $("#lb_input_ot_sec").val(),
      input_to: $("#lb_input_to").val(), quickvbsinput: $("#quickvbsinput").val(),
      scoreboard_sel: $("#lightbox_scoreboard_sel").val(),
      live_reporting: !!(GE("lb_input_live_reporting") || {}).checked,
      hometeamname: $("#hometeampick").val(), awayteamname: $("#awayteampick").val()
    };
    _start_with_settings_preset(params);
    this._mirror(C.id || id);
  };

  RemoteBroadcast.prototype._mirror = function (id) {
    var self = this, last = "", busy = false, lastSent = 0, failures = 0;
    function snapshot() {
      var items = {};
      OVERLAYS.forEach(function (o) { var el = document.getElementById(o); if (el) items[o] = el.outerHTML; });
      return JSON.stringify({ bg: getComputedStyle(document.body).backgroundColor, items: items });
    }
    function tick() {
      if (busy) return;
      var snap = snapshot(), now = Date.now();
      if (snap === last && now - lastSent < 15000) return;   // unchanged: resend every 15s so new overlays get it
      busy = true;
      post({ action: "s26d_sb_push", nonce: C.nonce, school: C.school, id: id, state: snap })
        .then(function () {
          last = snap; lastSent = now; busy = false;
          if (failures) { failures = 0; self.sock.readyState = self.sock.OPEN; self._fire("connect"); }
        })
        .catch(function () {
          busy = false;
          if (++failures === 3) { self.sock.readyState = self.sock.CLOSED; self._fire("disconnect"); }
        });
    }
    setInterval(tick, 500);
    tick();
  };

  /* ---------- Wirecast overlay ---------- */
  function RemoteViewer(id) { Hub.call(this); this.id = C.id || id; this.version = ""; }
  RemoteViewer.prototype = Object.create(Hub.prototype);
  RemoteViewer.prototype.connect = function () {
    var self = this, failures = 0, connected = false;
    function apply(state) {
      var data = JSON.parse(state);
      Object.keys(data.items || {}).forEach(function (o) {
        var el = document.getElementById(o);
        if (el && el.outerHTML !== data.items[o]) el.outerHTML = data.items[o];
      });
      if (C.keepBackground && data.bg) document.body.style.backgroundColor = data.bg;
    }
    function poll() {
      post({ action: "s26d_sb_pull", id: self.id, v: self.version })
        .then(function (res) {
          failures = 0;
          if (!connected) { connected = true; self.sock.readyState = self.sock.OPEN; self._fire("connect"); }
          if (res && res.success && res.data && res.data.state) { self.version = res.data.v; apply(res.data.state); }
        })
        .catch(function () {
          if (++failures === 5 && connected) { connected = false; self.sock.readyState = self.sock.CLOSED; self._fire("disconnect"); }
        })
        .then(function () { setTimeout(poll, 900); });
    }
    poll();
  };

  window.RemoteBroadcast = RemoteBroadcast;
  window.RemoteViewer = RemoteViewer;
})();
