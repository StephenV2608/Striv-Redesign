/* ======================================================================
   Striv redesign: Privacy Policy and Terms of Service.
   Keeps striv.tv's own wording exactly; only changes how it looks:
     - a header with the title and the "Effective" / "Last updated" date
     - section headings pulled out of the text, with a "On this page" list
       that stays beside the text on wide screens
     - the old inline font sizes and justified text removed
   ====================================================================== */
(function () {
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }
  var SMALL = /^(a|an|and|as|at|by|for|in|of|on|or|the|to|with)$/;
  function nice(s) {   // "CHILDREN’S PRIVACY" -> "Children’s Privacy"
    s = s.replace(/[.:]\s*$/, "");
    if (s !== s.toUpperCase()) return s;
    return s.toLowerCase().split(/(\s+|\/)/).map(function (w, i) {
      if (!/\w/.test(w)) return w;
      if (i > 0 && SMALL.test(w)) return w;
      return w.charAt(0).toUpperCase() + w.slice(1);
    }).join("").replace(/\bstriv\b/gi, "Striv").replace(/\bdmca\b/gi, "DMCA");
  }
  function onlyBold(p) {
    var b = $$("b, strong", p).map(txt).join(" ").replace(/\s+/g, " ").trim();
    return b && b === txt(p);
  }
  function onlyItalic(p) {
    var i = $$("i, em", p).map(txt).join(" ").replace(/\s+/g, " ").trim();
    return i && i === txt(p);
  }

  function init() {
    var text = $("#content .pagetext");
    if (!text || $("#lg-page")) return;
    var h1 = $("h1", text);
    var title = h1 ? txt(h1) : document.title.replace(/^Striv\s*-\s*/, "");
    document.body.classList.add("lg-redesign");

    // Work on a copy of the text
    var body = document.createElement("div");
    body.innerHTML = text.innerHTML;
    var bh1 = $("h1", body); if (bh1) bh1.remove();
    // Old formatting: inline font sizes, justified text, Word classes
    $$("[style]", body).forEach(function (el) { el.removeAttribute("style"); });
    $$("[align]", body).forEach(function (el) { el.removeAttribute("align"); });
    $$("p, span, a", body).forEach(function (el) { el.removeAttribute("class"); });
    $$("a[name]:not([href])", body).forEach(function (a) { a.remove(); });

    var date = "", sections = [], n = 0;
    $$("p", body).forEach(function (p) {
      var t = txt(p);
      if (!t) { p.remove(); return; }
      var d = t.match(/^(effective date|last updated)\s*:\s*(.+)$/i);
      if (d) { date = (/^eff/i.test(d[1]) ? "Effective " : "Last updated ") + d[2]; p.remove(); return; }
      // Repeats of the title at the top ("STRIV.TV", "PRIVACY POLICY", "Agreement and Terms of Service for Striv")
      if (!sections.length && onlyBold(p) && (/^striv\.tv$/i.test(t) || t.toLowerCase() === title.toLowerCase() || /^agreement and terms/i.test(t))) {
        if (/^agreement and terms/i.test(t)) { var sub = document.createElement("p"); sub.className = "lg-sub"; sub.textContent = t; p.replaceWith(sub); }
        else p.remove();
        return;
      }
      // A paragraph that is only bold: a section heading (Privacy Policy)
      if (onlyBold(p) && t.length < 90) {
        var h = document.createElement("h2"); h.id = "lg-s" + (++n); h.textContent = nice(t);
        p.replaceWith(h); sections.push({ id: h.id, name: h.textContent }); return;
      }
      // Only italic: a smaller heading
      if (onlyItalic(p) && t.length < 90) { var h3 = document.createElement("h3"); h3.textContent = t; p.replaceWith(h3); return; }
      // Starts with "FAIR USE POLICY." in bold (sometimes split over a few bold pieces):
      // a section heading, then the paragraph (Terms of Service)
      var bolds = $$("b, strong", p), lead = "", used = [];
      for (var i = 0; i < bolds.length; i++) {
        var next = (lead ? lead + " " : "") + txt(bolds[i]);
        if (t.replace(/\s+/g, " ").indexOf(next.replace(/\s+/g, " ")) !== 0) break;
        lead = next; used.push(bolds[i]);
      }
      lead = lead.replace(/\s+/g, " ").trim();
      if (lead && /^[A-Z0-9&;,'’\-\s]{4,}[.:]?$/.test(lead) && /[A-Z]{3}/.test(lead) && (/[.:]$/.test(lead) || t.charAt(lead.length) === ".")) {
        var h2 = document.createElement("h2"); h2.id = "lg-s" + (++n); h2.textContent = nice(lead);
        p.parentNode.insertBefore(h2, p);
        var lastB = used[used.length - 1], dot = lastB.nextSibling;
        used.forEach(function (b) { b.remove(); });
        // "NOTICE FOR CALIFORNIA USERS<i>.</i>": the period after the heading goes too
        if (dot && dot.nodeType === 1 && txt(dot) === ".") dot.remove();
        sections.push({ id: h2.id, name: h2.textContent });
        return;
      }
      // "2. Reporting Claims of Copyright Infringement of Your Copyright Material." (a numbered heading)
      var num = t.match(/^\d+\.\s+([A-Z][^.]{10,90})\.\s/);
      if (num) {
        var h2n = document.createElement("h2"); h2n.id = "lg-s" + (++n); h2n.textContent = num[1];
        p.parentNode.insertBefore(h2n, p);
        p.innerHTML = p.innerHTML.replace(/^((?:\s|<span>)*)\d+\.(?:\s|&nbsp;|<\/?span>)*([^<.]{10,90})\.(?:\s|&nbsp;|<\/span>(?=<span>))*/, "$1");
        sections.push({ id: h2n.id, name: h2n.textContent });
      }
    });
    // Short address lines (the copyright agent's address) read better grouped together
    function line(t) { return t.length < 40 && (!/[.!?]$/.test(t) || /\bInc\.$/.test(t)); }
    $$("p", body).forEach(function (p) {
      var t = txt(p);
      if (line(t) && p.previousElementSibling && p.previousElementSibling.classList.contains("lg-addr")) {
        p.previousElementSibling.appendChild(document.createElement("br"));
        while (p.firstChild) p.previousElementSibling.appendChild(p.firstChild);
        p.remove();
      } else if (line(t) && p.nextElementSibling && line(txt(p.nextElementSibling))) {
        p.classList.add("lg-addr");
      }
    });

    // The other policy, from the site's own footer link
    var other = /privacy/i.test(title) ? "Terms of Service" : "Privacy Policy";
    var otherLink = $$("a").filter(function (a) { return txt(a) === other; })[0];
    var otherHref = otherLink ? otherLink.getAttribute("href") : (/privacy/i.test(title) ? "https://striv.tv/terms-of-service/" : "https://striv.tv/privacy-policy/");

    var page = document.createElement("div");
    page.id = "lg-page";
    page.innerHTML =
      '<header class="lg-head">' +
        '<p class="lg-eyebrow">Legal</p><h1>' + esc(title) + '</h1>' +
        '<div class="lg-meta">' + (date ? '<span class="lg-date">' + esc(date) + '</span>' : '') +
          '<span>Questions? <a href="mailto:support@striv.tv">support@striv.tv</a></span></div>' +
      '</header>' +
      '<div class="lg-wrap">' +
        (sections.length ? '<nav class="lg-toc" aria-label="On this page"><details open><summary>On this page</summary><ol>' +
          sections.map(function (s) { return '<li><a href="#' + s.id + '">' + esc(s.name) + '</a></li>'; }).join("") +
          '</ol></details><a class="lg-other" href="' + esc(otherHref) + '">' + esc(other) + ' →</a></nav>' : '') +
        '<article class="lg-body"></article>' +
      '</div>';
    $(".lg-body", page).appendChild(body);
    text.parentNode.insertBefore(page, text);
    text.style.display = "none";

    // Same-page links: scroll to the section (the site's <base> tag would send them elsewhere)
    page.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('.lg-toc a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      var to = document.getElementById(a.getAttribute("href").slice(1));
      if (to) { to.scrollIntoView({ behavior: "smooth", block: "start" }); history.replaceState(null, "", "#" + to.id); }
      if (window.innerWidth < 900) { var d = $(".lg-toc details", page); if (d) d.open = false; }
    });
    if (window.innerWidth < 900) { var d = $(".lg-toc details", page); if (d) d.open = false; }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
