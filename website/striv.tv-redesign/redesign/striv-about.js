/* ======================================================================
   Striv redesign: About (Our Team) page.
   Rebuilds striv.tv's Our Team page (#content .team-member blocks) into:
     - a short "About Striv" intro with a few facts
     - team cards: photo, name, role, bio, "Current favorites" as chips,
       email button and social links
     - a closing "Questions?" box with Contact and Support
   Reads the team from the page itself, so changes made on striv.tv show up.
   ====================================================================== */
(function () {
  // The banner photo: the same one as the home and Schools pages (img/ next to this script)
  var IMG = (function () {
    var s = document.currentScript && document.currentScript.src;
    return s ? s.split("?")[0].replace(/[^\/]*$/, "img/") : "img/";
  })();
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  var URLS = (window.STRIV_REDESIGN && STRIV_REDESIGN.urls) || {};
  var SUPPORT = URLS.support || (document.querySelector('a[href*="support"]') || {}).href || "https://striv.tv/support/";
  var CONTACT = "https://striv.tv/contact/";

  function init() {
    var text = $("#content .pagetext");
    var members = $$("#content .team-member");
    if (!text || !members.length || $("#ab-page")) return;
    document.body.classList.add("ab-redesign");

    var team = members.map(function (m) {
      var img = $("img", m);
      var p = $$("p", m).filter(function (x) { return !x.classList.contains("links"); })[0];
      // Bio text, with the "Current favorites" lines pulled out into a list
      var lines = p ? p.innerHTML.split(/<br\s*\/?>/i).map(function (l) { return l.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(); }) : [];
      var bio = [], favs = [], inFavs = false;
      lines.forEach(function (l) {
        if (!l) return;
        if (/^current favou?rites:?/i.test(l)) { inFavs = true; var rest = l.replace(/^current favou?rites:?/i, "").trim(); if (rest) favs.push(rest); return; }
        (inFavs ? favs : bio).push(l);
      });
      var email = ($('a[href^="mailto:"]', m) || {}).getAttribute ? $('a[href^="mailto:"]', m).getAttribute("href").replace(/^mailto:/, "") : "";
      var social = $$('.links a:not([href^="mailto:"])', m).map(function (a) {
        var c = a.className, label = /twitter/.test(c) ? "X / Twitter" : /instagram/.test(c) ? "Instagram" : /linkedin/.test(c) ? "LinkedIn" : /facebook/.test(c) ? "Facebook" : "Link";
        return { label: label, href: a.getAttribute("href") };
      });
      return {
        photo: img ? (img.currentSrc || img.getAttribute("src")) : "",
        name: (($("h3", m) || {}).textContent || "").trim(),
        role: (($("h4", m) || {}).textContent || "").trim(),
        bio: bio.join(" "), favs: favs, email: email, social: social
      };
    });

    var page = document.createElement("div");
    page.id = "ab-page";
    page.innerHTML =
      '<section class="ab-hero">' +
        '<p class="ab-eyebrow">About Striv</p>' +
        '<h1>Helping schools share their story</h1>' +
        '<p class="ab-lead">Striv started in 2012 in Henderson, Nebraska. We help high schools live stream their games and events, so families, grandparents and fans can watch from anywhere.</p>' +
        '<div class="ab-facts">' +
          '<div><b>2012</b><span>Started in Henderson, NE</span></div>' +
          '<div><b>Live</b><span>games, plus replays on demand</span></div>' +
        '</div>' +
      '</section>' +
      '<section class="ab-team">' +
        '<div class="ab-head"><h2>Our team</h2><span>' + team.length + ' people</span></div>' +
        '<div class="ab-grid">' + team.map(function (t, i) {
          return '<article class="ab-card" style="animation-delay:' + (i * 0.06) + 's">' +
            '<div class="ab-top">' +
              (t.photo ? '<img class="ab-photo" src="' + esc(t.photo) + '" alt="' + esc(t.name) + '" loading="lazy">' : '<span class="ab-photo ab-initial">' + esc(t.name.charAt(0)) + '</span>') +
              '<div><h3>' + esc(t.name) + '</h3><p class="ab-role">' + esc(t.role) + '</p></div>' +
            '</div>' +
            (t.bio ? '<p class="ab-bio">' + esc(t.bio) + '</p>' : '') +
            (t.favs.length ? '<div class="ab-favs"><span>Current favorites</span><ul>' + t.favs.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join("") + '</ul></div>' : '') +
            '<div class="ab-links">' +
              (t.email ? '<a class="ab-email" href="mailto:' + esc(t.email) + '">✉ ' + esc(t.email) + '</a>' : '') +
              t.social.map(function (s) { return '<a class="ab-social" href="' + esc(s.href) + '" target="_blank" rel="noopener">' + esc(s.label) + '</a>'; }).join("") +
            '</div>' +
          '</article>';
        }).join("") + '</div>' +
      '</section>' +
      '<section class="ab-cta">' +
        '<div><h2>Questions about Striv?</h2><p>Want to bring Striv to your school, or need help with a stream? We\'re happy to help.</p></div>' +
        '<div class="ab-cta-btns"><a class="ab-btn" href="' + esc(CONTACT) + '">Contact us</a><a class="ab-btn ab-ghost" href="' + esc(SUPPORT) + '">Get support</a></div>' +
      '</section>';

    $(".ab-hero", page).style.setProperty("--st-hero-photo", "url('" + IMG + "hero.jpg')");
    text.parentNode.insertBefore(page, text);
    text.style.display = "none";
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
