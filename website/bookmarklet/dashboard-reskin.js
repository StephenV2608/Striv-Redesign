// Striv dashboard reskin: bookmarklet source. `__CSS__` is replaced by build.py.
// Click once on striv.tv/dashboard/ to apply; click again to restore (reloads).
// Works for whichever school's dashboard is open. All the real forms keep working.
(function () {
  if (document.getElementById('sd-style')) { location.reload(); return; }
  if (!document.getElementById('dashboard-content')) { alert('Open your striv.tv dashboard first.'); return; }

  var font = document.createElement('link');
  font.rel = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap';
  document.head.appendChild(font);

  var style = document.createElement('style');
  style.id = 'sd-style';
  style.textContent = __CSS__;
  document.head.appendChild(style);

  // BroadcastOps button, pinned bottom-left. Added to <body> so the dashboard's
  // sidebar click handler (which blocks normal links) never touches it.
  var b = document.createElement('a');
  b.id = 'sd-bops';
  b.href = 'https://www.broadcast-ops.com/';
  b.target = '_blank';
  b.rel = 'noopener';
  b.innerHTML = '<img src="https://broadcast-ops.com/favicon.ico" alt=""><span>BroadcastOps</span>';
  document.body.appendChild(b);

  // Short note so it's clear the new look is on and how to undo it.
  var badge = document.createElement('div');
  badge.id = 'sd-badge';
  badge.textContent = 'New look on · click the bookmark again to undo';
  document.body.appendChild(badge);
  setTimeout(function () { badge.remove(); }, 4000);
})();
