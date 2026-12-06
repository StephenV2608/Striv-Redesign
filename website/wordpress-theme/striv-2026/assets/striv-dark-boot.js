/* Striv dark mode, first step. Printed inline at the very top of <head> so the page
   is drawn in the right colors from the start (no white flash on dark devices).
   Dark if the visitor chose dark with the button, otherwise if their device is set to dark. */
(function () {
  try {
    var d = document.documentElement, saved = null;
    try { saved = localStorage.getItem("srd-theme"); } catch (e) {}
    var dark = saved ? saved === "dark" : !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    d.setAttribute("data-srd-theme", dark ? "dark" : "light");
  } catch (e) {}
})();
