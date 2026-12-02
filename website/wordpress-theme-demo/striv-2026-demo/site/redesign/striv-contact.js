/* ======================================================================
   Striv redesign: Contact page.
   Reads striv.tv's Contact page (phone, address, social links, intro) and
   shows it as a few large, easy-to-tap cards:
     Call or text · Visit · Email · Follow
   plus "Bring Striv to your school" (Get started) and Support.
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
  function txt(el) { return (el && el.textContent || "").replace(/\s+/g, " ").trim(); }
  var EMAIL = "support@striv.tv";   // the address striv.tv's Privacy Policy and Terms give for questions
  var GET_STARTED = "https://striv.tv/get-started/";

  function init() {
    var text = $("#content .pagetext");
    if (!text || $("#ct-page")) return;
    document.body.classList.add("ct-redesign");

    // The section under each <h4> ("Visit", "Call or Text")
    function after(label) {
      var h = $$("h4", text).filter(function (x) { return txt(x).toLowerCase().indexOf(label) === 0; })[0];
      var p = h && h.nextElementSibling;
      return p && p.tagName === "P" ? p : null;
    }
    var visit = after("visit");
    var addrLines = visit ? visit.innerHTML.split(/<br\s*\/?>/i).map(function (l) { return l.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(); }).filter(Boolean) : [];
    // "965 N. Main street" -> "965 N. Main Street"
    addrLines = addrLines.map(function (l) { return l.replace(/\bstreet\b/, "Street"); });
    if (addrLines.length === 3 && /^\d{5}$/.test(addrLines[2])) addrLines = [addrLines[0], addrLines[1] + " " + addrLines[2]];
    var callP = after("call");
    var callText = txt(callP);
    var phone = (callText.match(/\(?\d{3}\)?[\s.\-]?\d{3}[\s.\-]\d{4}/) || [""])[0];
    var tel = phone.replace(/\D/g, "");
    var hours = /24\s*\/\s*7/.test(callText) ? "Any time, 24/7" : "";
    var intro = $$("p", text).map(txt).filter(function (t) { return /contact us|hear from/i.test(t); })[0] ||
                "We are always happy to hear from our customers and folks watching school events, so feel free to contact us anytime!";
    var social = $$("#social_bar a", text).map(function (a) {
      var c = a.className, href = a.getAttribute("href") || "";
      if (/facebook/.test(c)) return { name: "Facebook", href: href, handle: "@" + href.replace(/\/$/, "").split("/").pop() };
      if (/twitter/.test(c)) return { name: "X / Twitter", href: href, handle: "@" + href.replace(/\/$/, "").split("/").pop() };
      if (/instagram/.test(c)) return { name: "Instagram", href: href, handle: "@" + href.replace(/\/$/, "").split("/").pop() };
      return null;   // Google+ is gone, and the old email page is empty
    }).filter(Boolean);
    var supportLink = $$("a").filter(function (a) { return /support\/(index\.html)?$/.test(a.getAttribute("href") || ""); })[0];
    var SUPPORT = supportLink ? supportLink.getAttribute("href") : "https://striv.tv/support/";
    var map = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(addrLines.join(", ") || "Henderson, NE");

    var page = document.createElement("div");
    page.id = "ct-page";
    page.innerHTML =
      '<section class="ct-hero">' +
        '<p class="ct-eyebrow">Contact Striv</p>' +
        '<h1>We\'re here to help</h1>' +
        '<p class="ct-lead">' + esc(intro) + '</p>' +
      '</section>' +
      '<div class="ct-grid">' +
        (phone ? '<a class="ct-card ct-main" href="tel:+1' + esc(tel) + '">' +
          '<span class="ct-icon">☎</span><span class="ct-label">Call or text</span>' +
          '<b class="ct-big">' + esc(phone.replace(/\./g, "-")) + '</b>' +
          (hours ? '<span class="ct-note">' + esc(hours) + '</span>' : '') +
          '<span class="ct-go">Tap to call</span></a>' : '') +
        '<a class="ct-card" href="mailto:' + EMAIL + '">' +
          '<span class="ct-icon">✉</span><span class="ct-label">Email</span>' +
          '<b class="ct-big ct-mid">' + EMAIL + '</b>' +
          '<span class="ct-note">For questions, help with a stream or your account</span>' +
          '<span class="ct-go">Send an email</span></a>' +
        (addrLines.length ? '<a class="ct-card" href="' + esc(map) + '" target="_blank" rel="noopener">' +
          '<span class="ct-icon">⌂</span><span class="ct-label">Visit</span>' +
          '<b class="ct-big ct-mid">' + addrLines.map(esc).join("<br>") + '</b>' +
          '<span class="ct-go">Open in Google Maps</span></a>' : '') +
        (social.length ? '<div class="ct-card ct-follow">' +
          '<span class="ct-icon">★</span><span class="ct-label">Follow Striv</span>' +
          '<div class="ct-social">' + social.map(function (s) {
            return '<a href="' + esc(s.href) + '" target="_blank" rel="noopener"><b>' + esc(s.name) + '</b><span>' + esc(s.handle) + '</span></a>';
          }).join("") + '</div></div>' : '') +
      '</div>' +
      '<section class="ct-cta">' +
        '<div><h2>Want Striv at your school?</h2><p>Find out how your school can start live streaming its games and events.</p></div>' +
        '<div class="ct-cta-btns"><a class="ct-btn" href="' + esc(GET_STARTED) + '">Get started</a><a class="ct-btn ct-ghost" href="' + esc(SUPPORT) + '">Help with a stream</a></div>' +
      '</section>';

    $(".ct-hero", page).style.setProperty("--st-hero-photo", "url('" + IMG + "hero.jpg')");
    text.parentNode.insertBefore(page, text);
    text.style.display = "none";
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
