/* Striv Dashboard Reskin: adds the BroadcastOps button and a "Classic look" link.
   Loaded by the plugin only on the Dashboard page when the new look is on. */
(function () {
	function init() {
		// BroadcastOps button, pinned bottom-left. Added to <body> so the dashboard's
		// sidebar click handler (which blocks normal links) never touches it.
		var b = document.createElement('a');
		b.id = 'sd-bops';
		b.href = 'https://www.broadcast-ops.com/';
		b.target = '_blank';
		b.rel = 'noopener';
		b.innerHTML = '<img src="https://broadcast-ops.com/favicon.ico" alt=""><span>BroadcastOps</span>';
		document.body.appendChild(b);

		// Small link to switch back to the old design (remembered per user).
		var classic = document.createElement('a');
		classic.id = 'sd-badge';
		classic.href = (window.SDR && SDR.classicUrl) || '?newlook=off';
		classic.textContent = 'Switch to classic look';
		classic.style.textDecoration = 'none';
		document.body.appendChild(classic);
	}
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
