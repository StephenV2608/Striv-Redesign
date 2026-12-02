/* Striv redesign: channel pages.
   Moves the schedule, links and sponsors into a right-hand rail.
   Same layout logic as the channel bookmarklet, minus the CSS injection
   (the CSS is linked from each page instead). */
(function () {
  function init() {
    var inner = document.getElementById('innercontent');
    if (!inner || document.getElementById('rs-rail')) return;
    var rail = document.createElement('aside');
    rail.id = 'rs-rail';
    inner.appendChild(rail);

    function card(id, title, child) {
      if (!child) return;
      var c = document.createElement('div');
      c.id = id;
      var h = document.createElement('h2');
      h.textContent = title;
      c.appendChild(h);
      c.appendChild(child);
      rail.appendChild(c);
    }

    var events = document.getElementById('events');
    if (events) {
      var eh = events.querySelector('h2');
      if (eh) eh.textContent = 'Upcoming';
      rail.appendChild(events);
    }
    // "On-Demand | <title>" -> just the title (the CSS adds its own label)
    var odh = document.querySelector('#on-demand > h2');
    if (odh) Array.prototype.slice.call(odh.childNodes).forEach(function (n) { if (n.nodeType === 3) n.remove(); });

    card('rs-links', 'Links', document.getElementById('side-links'));
    card('rs-ads', 'Presented by', document.getElementById('right-ads'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
