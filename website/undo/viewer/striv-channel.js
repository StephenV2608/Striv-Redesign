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

      // Show 8 videos, then a "Show all" button
      var slider = $("#ondemand-slider");
      if (videos.length > 8) {
        slider.classList.add("ch-collapsed");
        var more = el("button", { id: "ch-more", type: "button", "class": "ch-btn ghost" }, "Show all " + videos.length + " videos");
        more.onclick = function () {
          var open = slider.classList.toggle("ch-collapsed") === false;
          more.textContent = open ? "Show fewer" : "Show all " + videos.length + " videos";
        };
        slider.parentNode.appendChild(more);
      }
      // Clicking a video plays it in the player above: bring the player into view
      videos.forEach(function (v) {
        v.addEventListener("click", function () {
          var p = $("#ondemand-player");
          if (p) setTimeout(function () { p.scrollIntoView({ behavior: "smooth", block: "start" }); }, 50);
        });
      });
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

    // Stagger the entrance animation
    $$(".ch-card").forEach(function (c, i) { c.style.animationDelay = (0.08 + i * 0.06) + "s"; });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
