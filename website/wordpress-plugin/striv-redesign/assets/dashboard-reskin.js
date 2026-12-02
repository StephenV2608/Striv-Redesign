/* Striv Redesign: signed-in dashboard extras.
   Adds the BroadcastOps button and a "Switch to classic look" link.
   (Kept in the plugin folder only; build-plugin.py doesn't overwrite it.) */
(function () {
	var IMG = (function () {
		var s = document.currentScript && document.currentScript.src;
		return s ? s.split('?')[0].replace(/[^\/]*$/, 'img/') : 'img/';
	})(); // bundled images in assets/img/
	function init() {
		if (!document.getElementById('sd-bops')) {
			// BroadcastOps button, pinned bottom-left. Added to <body> so the dashboard's
			// sidebar click handler (which blocks normal links) never touches it.
			var b = document.createElement('a');
			b.id = 'sd-bops';
			b.href = 'https://www.broadcast-ops.com/';
			b.target = '_blank';
			b.rel = 'noopener';
			b.innerHTML = '<img src="' + IMG + 'broadcastops-logo.png" alt=""><span>BroadcastOps</span>';
			document.body.appendChild(b);
		}
		if (!document.getElementById('sd-badge')) {
			var classic = document.createElement('a');
			classic.id = 'sd-badge';
			classic.href = (window.SRD && SRD.classicUrl) || '?newlook=off';
			classic.textContent = 'Switch to classic look';
			classic.style.textDecoration = 'none';
			document.body.appendChild(classic);
		}
	}
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
	else init();
})();
