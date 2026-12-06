<?php
/**
 * Striv 2026 Demo: a standalone theme that shows the redesigned striv.tv pages.
 *
 * The pages are a saved copy (the site/ folder, built from striv.tv-redesign).
 * For each address, this file finds the matching saved page and sends it:
 *   /                      -> site/index.html
 *   /schools/              -> site/schools/index.html
 *   /channel/milford/      -> site/channel/milford/index.html
 *   /dashboard/app/        -> site/dashboard/app.html
 * Links between the saved pages are changed to WordPress addresses, and a
 * <base> tag makes the pages' own files (CSS, scripts, images) load from site/.
 *
 * It's a demo: signing in, saving, and new schools or events don't work.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const S26D_PARAM = 'striv-page'; // used for links when WordPress has "Plain" permalinks

require_once __DIR__ . '/inc/schools.php'; // Schools menu and school logins
require_once __DIR__ . '/inc/teams.php';   // Schools -> Other teams (opponents)
require_once __DIR__ . '/inc/dashboard-api.php'; // saving from the dashboard
require_once __DIR__ . '/inc/sponsors.php';      // sponsors on school pages
require_once __DIR__ . '/inc/team.php';          // the people on the About page
require_once __DIR__ . '/inc/scoreboard.php';    // the Striv scoreboard app, per school
require_once __DIR__ . '/inc/site-pages.php';    // Site images, and your own pages
require_once __DIR__ . '/inc/export.php';        // Move to striv.tv (export)

/** Changes with every build, so caches (WordPress.com keeps files for years) fetch the new scripts. */
function s26d_build() {
	static $v = null;
	if ( null === $v ) {
		$file = get_template_directory() . '/demo/build.txt';
		$v    = is_readable( $file ) ? trim( (string) file_get_contents( $file ) ) : wp_get_theme()->get( 'Version' );
		$v    = preg_replace( '/[^0-9A-Za-z.]/', '', $v );
	}
	return $v;
}

function s26d_site_dir() {
	return trailingslashit( get_template_directory() ) . 'site/';
}

function s26d_site_uri() {
	return trailingslashit( get_template_directory_uri() ) . 'site/';
}

/**
 * Turn an address or file path into a page name: '' (home), 'schools',
 * 'channel/milford', 'dashboard/app'. Returns null for anything else
 * (files with dots like robots.txt, or unsafe paths).
 */
function s26d_clean( $path ) {
	$path = trim( (string) $path, '/' );
	$path = preg_replace( '#(^|/)index\.html$#', '', $path );
	$path = preg_replace( '#\.html$#', '', $path );
	$path = trim( $path, '/' );
	if ( ! preg_match( '#^[A-Za-z0-9_/\-]*$#', $path ) || false !== strpos( $path, '//' ) ) {
		return null;
	}
	return $path;
}

/** The page name this request asks for. */
function s26d_requested_path() {
	if ( isset( $_GET[ S26D_PARAM ] ) ) {
		$raw = is_string( $_GET[ S26D_PARAM ] ) ? wp_unslash( $_GET[ S26D_PARAM ] ) : '';
		return s26d_clean( $raw );
	}
	$uri  = isset( $_SERVER['REQUEST_URI'] ) ? wp_unslash( $_SERVER['REQUEST_URI'] ) : '/';
	$path = (string) wp_parse_url( $uri, PHP_URL_PATH );
	$base = untrailingslashit( (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH ) ); // '' or '/my-site'
	if ( '' !== $base && ( $path === $base || 0 === strpos( $path, $base . '/' ) ) ) {
		$path = substr( $path, strlen( $base ) );
	}
	return s26d_clean( rawurldecode( $path ) );
}

/** The saved file for a page name (relative to site/), or null. */
function s26d_file( $path ) {
	if ( null === $path ) {
		return null;
	}
	$try = ( '' === $path ) ? array( 'index.html' ) : array( $path . '/index.html', $path . '.html' );
	foreach ( $try as $rel ) {
		if ( is_file( s26d_site_dir() . $rel ) ) {
			return $rel;
		}
	}
	return null;
}

/** The WordPress address for a page name. */
function s26d_page_url( $path ) {
	if ( '' === $path ) {
		return home_url( '/' );
	}
	if ( get_option( 'permalink_structure' ) ) {
		return home_url( '/' . $path . '/' );
	}
	return add_query_arg( S26D_PARAM, $path, home_url( '/' ) );
}

/** Join a page's folder and a relative link, resolving ./ and ../ */
function s26d_resolve( $dir, $rel ) {
	$out = array();
	foreach ( explode( '/', $dir . $rel ) as $seg ) {
		if ( '' === $seg || '.' === $seg ) {
			continue;
		}
		if ( '..' === $seg ) {
			array_pop( $out );
			continue;
		}
		$out[] = $seg;
	}
	return implode( '/', $out );
}

/**
 * Dark mode, the same files the Striv Redesign plugin uses (site/redesign/striv-dark*):
 * follows the visitor's device, with a sun / moon button in the top bar that remembers
 * their choice. On the redesigned pages, Schedule, Sponsors, Support and the demo dashboard;
 * Product and the Blog keep their own light colors.
 */
function s26d_dark_tags( $html, $rel, $is_wp_page = false ) {
	$redesigned = array( 'index.html', 'schools/index.html', 'our-team/index.html', 'contact/index.html', 'privacy-policy/index.html', 'terms-of-service/index.html', 'dashboard/app.html', 'upcoming-events/index.html', 'sponsors/index.html', 'support/index.html' );
	if ( $is_wp_page || ! ( in_array( $rel, $redesigned, true ) || 0 === strpos( $rel, 'channel/' ) ) ) {
		return $html;
	}
	$dir  = s26d_site_dir() . 'redesign/';
	$boot = is_readable( $dir . 'striv-dark-boot.js' ) ? (string) file_get_contents( $dir . 'striv-dark-boot.js' ) : '';
	if ( '' === $boot ) {
		return $html;
	}
	$v    = '?v=' . rawurlencode( s26d_build() );
	$uri  = s26d_site_uri() . 'redesign/';
	$css  = 'dashboard/app.html' === $rel ? 'striv-dark-app.css' : 'striv-dark.css';
	// First step at the very top of <head>, so the page is drawn in the right colors (no white flash)
	$html = preg_replace( '#<head\b[^>]*>#i', '$0<script>' . str_replace( '$', '\\$', $boot ) . '</script>', $html, 1 );
	// The dark styles last in <head> so they win; the button script at the end of <body>
	$link = '<link rel="stylesheet" href="' . esc_url( $uri . $css . $v ) . '">';
	$pos  = stripos( $html, '</head>' );
	$html = ( false === $pos ) ? $link . $html : substr_replace( $html, $link, $pos, 0 );
	$js   = '<script src="' . esc_url( $uri . 'striv-dark.js' . $v ) . '"></script>';
	$pos  = strripos( $html, '</body>' );
	return ( false === $pos ) ? $html . $js : substr_replace( $html, $js, $pos, 0 );
}

/** Read a saved page and adjust it for WordPress. */
function s26d_render( $rel, $path, $extra = array() ) {
	$html     = isset( $extra['html'] ) ? $extra['html'] : (string) file_get_contents( s26d_site_dir() . $rel );
	if ( 'our-team/index.html' === $rel ) {
		$html = s26d_team_page_html( $html ); // the people from Striv Demo -> About team
	}
	// Pages marked "Show in the top menu" (Pages -> edit -> Striv site menu), before Dashboard
	$menu = s26d_menu_items( $path );
	if ( $menu ) {
		$html = preg_replace_callback(
			'#<li id="menu-item-3146"#',
			function ( $m ) use ( $menu ) {
				return $menu . $m[0];
			},
			$html,
			1
		);
	}
	$page_dir = dirname( $rel );
	$page_dir = ( '.' === $page_dir ) ? '' : $page_dir . '/';
	$here     = s26d_page_url( $path );
	if ( ! empty( $extra['login'] ) ) {
		$html = s26d_login_form( $html );
	}
	$has_base = (bool) preg_match( '#<base\b#i', $html ); // dashboard/app.html has its own (striv.tv)

	// 1. Links between the saved pages -> WordPress addresses
	if ( ! $has_base ) {
		$html = preg_replace_callback(
			'#(<a\b[^>]*?\bhref=)(["\'])([^"\']*)\2#i',
			function ( $m ) use ( $page_dir, $here ) {
				$url = $m[3];
				if ( '' === $url ) {
					return $m[0];
				}
				if ( '#' === $url[0] ) {
					// Same-page links keep working with the <base> tag in place
					return $m[1] . $m[2] . esc_attr( $here ) . $url . $m[2];
				}
				// About, Contact and the policies (striv.tv pages) -> this site's redesigned copies
				if ( preg_match( '#^https?://(www\.)?striv\.tv/(our-team|contact|privacy-policy|terms-of-service)/?$#i', $url, $sp ) && null !== s26d_file( strtolower( $sp[2] ) ) ) {
					return $m[1] . $m[2] . esc_attr( s26d_page_url( strtolower( $sp[2] ) ) ) . $m[2];
				}
				if ( preg_match( '#^([a-z][a-z0-9+.\-]*:|//|/)#i', $url ) ) {
					return $m[0]; // full addresses (striv.tv, social sites) stay as they are
				}
				$parts  = preg_split( '/(?=[?#])/', $url, 2 );
				$target = s26d_resolve( $page_dir, $parts[0] );
				$suffix = isset( $parts[1] ) ? $parts[1] : '';
				if ( ! preg_match( '#\.html$#', $target ) && '/' !== substr( $parts[0], -1 ) ) {
					return $m[0]; // a file, not a page: the <base> tag loads it from site/
				}
				$name = s26d_clean( $target );
				if ( null === s26d_file( $name ) ) {
					return $m[0];
				}
				return $m[1] . $m[2] . esc_attr( s26d_page_url( $name ) ) . $suffix . $m[2];
			},
			$html
		);
	}

	// The redesign's own scripts and styles: a new address each build (see s26d_build)
	$html = preg_replace( '#((?:src|href)=["\'])([^"\'?\#]*redesign/[^"\'?\#]+\.(?:js|css))(["\'])#i', '$1$2?v=' . s26d_build() . '$3', $html );

	// The site icon (browser tab, phone home screen): the sharp striv logo, in place of the old blurry one
	$html = preg_replace( '#<link\b[^>]*\brel=["\'](?:shortcut icon|icon|apple-touch-icon)["\'][^>]*>\s*#i', '', $html );

	// 2. <base> for the page's own files, plus the addresses the home page script uses
	$icon   = esc_url( s26d_site_uri() . 'redesign/img/icon/' );
	$iv     = rawurlencode( s26d_build() );
	$inject = '<link rel="icon" href="' . $icon . 'striv-icon-32.png?v=' . $iv . '" sizes="32x32">'
		. '<link rel="icon" href="' . $icon . 'striv-icon-192.png?v=' . $iv . '" sizes="192x192">'
		. '<link rel="apple-touch-icon" href="' . $icon . 'striv-icon-180.png?v=' . $iv . '">';
	if ( ! $has_base ) {
		$inject .= '<base href="' . esc_url( s26d_site_uri() . $page_dir ) . '">';
	}
	$config  = array(
		'urls' => array(
			'schools'  => s26d_page_url( 'schools' ),
			'schedule'     => s26d_page_url( 'upcoming-events' ),
			'dashboardApp' => s26d_page_url( 'dashboard/app' ),
		),
	);
	// Other teams (Schools -> Other teams): colors and logos only, never in the school lists
	$teams = s26d_other_teams();
	if ( $teams ) {
		$inject .= '<script>window.STRIV_DEMO_TEAMS=' . wp_json_encode( $teams, JSON_UNESCAPED_SLASHES ) . ';</script>';
	}
	// Schools added in WordPress: on every page (colors, school lists, their own channel page)
	$added = s26d_schools_for_pages();
	if ( $added ) {
		$inject .= '<script>window.STRIV_DEMO_SCHOOLS=' . wp_json_encode( $added, JSON_UNESCAPED_SLASHES ) . ';'
			. ( ! empty( $extra['school_page'] ) ? 'window.STRIV_SCHOOL_PAGE=' . wp_json_encode( $extra['school_page'] ) . ';' : '' )
			. '</script><script src="' . esc_url( trailingslashit( get_template_directory_uri() ) . 'demo/striv-demo-schools.js?v=' . rawurlencode( s26d_build() ) ) . '"></script>';
	}
	if ( 'dashboard/app.html' === $rel ) {
		// Team picker when scheduling: schools added in WordPress and other teams, with their logos
		$picker = array_map(
			function ( $t ) {
				return array( $t['name'], $t['abbr'] );
			},
			s26d_all_teams()
		);
		$inject .= '<script>window.STRIV_EXTRA_TEAMS=' . wp_json_encode( $picker, JSON_UNESCAPED_SLASHES ) . ';window.STRIV_TEAM_LOGOS=' . wp_json_encode( (object) s26d_team_logos(), JSON_UNESCAPED_SLASHES ) . ';</script>';
		$dash = s26d_schools_for_dashboard();
		if ( ! empty( $extra['only_schools'] ) ) {
			// A school user gets only their own schools' details (and people)
			$dash = array_intersect_key( $dash, array_flip( $extra['only_schools'] ) );
		}
		if ( is_user_logged_in() ) {
			$inject .= '<script>window.STRIV_API=' . wp_json_encode( s26d_api_config(), JSON_UNESCAPED_SLASHES ) . ';</script>';
		}
		if ( $dash ) {
			$inject .= '<script>window.STRIV_SCHOOLS_EXTRA=' . wp_json_encode( (object) $dash, JSON_UNESCAPED_SLASHES ) . ';</script>';
		}
		if ( ! empty( $extra['only_schools'] ) ) {
			$inject .= '<script>window.STRIV_ONLY_SCHOOLS=' . wp_json_encode( array_values( $extra['only_schools'] ) ) . ';</script>';
		}
		$locks = s26d_locks_for_page();
		if ( null !== $locks ) {
			$inject .= '<script>window.STRIV_LOCKS=' . wp_json_encode( (object) $locks, JSON_UNESCAPED_SLASHES ) . ';</script>';
		}
	}
	if ( ! empty( $extra['login'] ) ) {
		$inject .= '<script>window.STRIV_DEMO_LOGIN=true;</script>';
	}
	$inject .= s26d_image_swap_script(); // Striv Demo -> Site images
	$inject .= '<script>window.STRIV_DEMO=true;window.STRIV_REDESIGN=' . wp_json_encode( $config, JSON_UNESCAPED_SLASHES ) . ';'
		// Same-page links that scripts add later (like "#hm-schools") would follow the <base>
		// tag to the theme folder; keep them on this page instead.
		. 'document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest(\'a[href^="#"]\');'
		. 'if(!a||e.defaultPrevented)return;e.preventDefault();var h=a.getAttribute("href");if(h.length>1)location.hash=h;});'
		. '</script>';
	$html    = preg_replace_callback(
		'#<head\b[^>]*>#i',
		function ( $m ) use ( $inject ) {
			return $m[0] . $inject;
		},
		$html,
		1
	);

	// Dark mode on the redesigned pages and the demo dashboard (see s26d_dark_tags)
	$html = s26d_dark_tags( $html, $rel, ! empty( $extra['html'] ) );

	// 3. A small link back to WordPress admin for signed-in admins
	if ( is_user_logged_in() ) {
		$pill  = 'position:fixed;right:12px;bottom:12px;z-index:100001;padding:6px 12px;border-radius:999px;background:#111;color:#fff;font:600 12px/1.4 system-ui,sans-serif;text-decoration:none;opacity:.85';
		$admin = current_user_can( 'edit_posts' )
			? '<a href="' . esc_url( admin_url() ) . '" style="' . $pill . '">WordPress admin</a>'
			: '<a href="' . esc_url( wp_logout_url( home_url( '/' ) ) ) . '" style="' . $pill . '">Log out</a>';
		$pos   = strripos( $html, '</body>' );
		$html  = ( false === $pos ) ? $html . $admin : substr_replace( $html, $admin, $pos, 0 );
	}

	return $html;
}

/* Serve the saved page for every front-end address */
add_action(
	'template_redirect',
	function () {
		if ( is_admin() || is_feed() || is_robots() || is_trackback() ) {
			return;
		}
		$path = s26d_requested_path();
		if ( null === $path ) {
			return; // not a page address: WordPress handles it (falls back to index.php)
		}
		// Your pages when WordPress has "Plain" permalinks (?page_id=)
		if ( is_page() && isset( $_GET['page_id'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
			$p = get_queried_object();
			if ( $p instanceof WP_Post && 'publish' === $p->post_status && '' === $p->post_password ) {
				status_header( 200 );
				header( 'Content-Type: text/html; charset=UTF-8' );
				echo s26d_render( 'support/index.html', $path, array( 'html' => s26d_page_html( $p ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput
				exit;
			}
		}
		// Dashboard: sign in first; school users see only their own school
		if ( 'dashboard' === $path || 'dashboard/app' === $path ) {
			nocache_headers();
			if ( ! is_user_logged_in() ) {
				if ( 'dashboard' !== $path ) {
					wp_safe_redirect( s26d_page_url( 'dashboard' ) );
					exit;
				}
				status_header( 200 );
				header( 'Content-Type: text/html; charset=UTF-8' );
				echo s26d_render( 'dashboard/index.html', 'dashboard', array( 'login' => true ) ); // phpcs:ignore WordPress.Security.EscapeOutput
				exit;
			}
			$extra = array();
			if ( ! current_user_can( 'edit_posts' ) ) {
				$keys = s26d_user_schools( get_current_user_id() );
				if ( ! $keys ) {
					header( 'Content-Type: text/html; charset=UTF-8' );
					echo s26d_no_school_page(); // phpcs:ignore WordPress.Security.EscapeOutput
					exit;
				}
				$extra['only_schools'] = $keys;
			}
			status_header( 200 );
			header( 'Content-Type: text/html; charset=UTF-8' );
			echo s26d_render( 'dashboard/app.html', 'dashboard/app', $extra ); // phpcs:ignore WordPress.Security.EscapeOutput
			exit;
		}
		$rel   = s26d_file( $path );
		$extra = array();
		// A saved channel page whose school is in the Schools menu: use its WordPress details
		if ( null !== $rel && preg_match( '#^channel/([a-z0-9\-]+)$#', $path, $m ) && isset( s26d_added_schools()[ $m[1] ] ) ) {
			$extra = array( 'school_page' => $m[1] );
		}
		// A school added in WordPress: its channel page, built on a saved channel page
		if ( null === $rel && preg_match( '#^channel/([a-z0-9\-]+)$#', $path, $m ) && isset( s26d_added_schools()[ $m[1] ] ) ) {
			$rel   = S26D_TEMPLATE_PAGE;
			$extra = array( 'school_page' => $m[1] );
		}
		// A page you made in WordPress (Pages -> Add New), in the site's header, menu and footer
		if ( null === $rel ) {
			$wp_page = s26d_wp_page( $path );
			if ( $wp_page ) {
				status_header( 200 );
				header( 'Content-Type: text/html; charset=UTF-8' );
				echo s26d_render( 'support/index.html', $path, array( 'html' => s26d_page_html( $wp_page ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput
				exit;
			}
		}
		if ( null === $rel ) {
			status_header( 404 );
			nocache_headers();
			header( 'Content-Type: text/html; charset=UTF-8' );
			echo '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found</title>'
				. '<body style="font:16px/1.5 system-ui,sans-serif;max-width:520px;margin:15vh auto;padding:0 16px;color:#111">'
				. '<h1 style="font-size:24px">This page isn\'t in the demo</h1>'
				. '<p>The Striv 2026 Demo theme only has the saved striv.tv pages.</p>'
				. '<p><a href="' . esc_url( home_url( '/' ) ) . '">Go to the home page</a></p></body>';
			exit;
		}
		status_header( 200 );
		header( 'Content-Type: text/html; charset=UTF-8' );
		echo s26d_render( $rel, $path, $extra ); // phpcs:ignore WordPress.Security.EscapeOutput -- saved page HTML
		exit;
	},
	0
);

/* Reminder on the Themes screen that this is a demo */
add_action(
	'admin_notices',
	function () {
		$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
		if ( ! $screen || 'themes' !== $screen->id || ! current_user_can( 'switch_themes' ) ) {
			return;
		}
		echo '<div class="notice notice-info"><p><strong>Striv 2026 Demo</strong> shows a saved copy of the redesigned striv.tv pages, plus the schools you add under Schools. School users sign in with their WordPress accounts (Users). Don\'t use it on the live striv.tv.</p></div>';
	}
);

/* ======================================================================
   Striv Demo -> Schools: lock a school's demo dashboard
   The schools are the ones in the demo dashboard (dashboard/app.html).
   Until this page is saved, the dashboard's own settings apply (York locked).
   ====================================================================== */

const S26D_LOCK_OPTION           = 's26d_locks';
const S26D_LOCK_DEFAULT_TITLE    = 'Your Striv payment has ended';
const S26D_LOCK_DEFAULT_MESSAGE  = 'Please contact one of the people below if you believe this is a mistake.';
const S26D_LOCK_DEFAULT_CONTACTS = "Nathan Ladehoff | nathan@striv.education\nTaylor Siebert | taylor@striv.education";

/** Every school in the demo (built-in and added in WordPress): key => name. */
function s26d_schools() {
	return s26d_all_schools();
}

/** Saved settings, or the starting point (York locked, like the dashboard file). */
function s26d_lock_settings() {
	$saved = get_option( S26D_LOCK_OPTION );
	if ( is_array( $saved ) && isset( $saved['schools'] ) ) {
		return $saved['schools'];
	}
	return array( 'york' => array( 'locked' => true, 'title' => '', 'message' => '', 'contacts' => '' ) );
}

/** What the dashboard page gets: null until saved, else { key: {title, message, contacts[]} } for locked schools. */
function s26d_locks_for_page() {
	$saved = get_option( S26D_LOCK_OPTION );
	if ( ! is_array( $saved ) || ! isset( $saved['schools'] ) ) {
		return null;
	}
	$out = array();
	foreach ( $saved['schools'] as $key => $s ) {
		if ( empty( $s['locked'] ) ) {
			continue;
		}
		$contacts = array();
		$lines    = '' !== trim( (string) $s['contacts'] ) ? $s['contacts'] : S26D_LOCK_DEFAULT_CONTACTS;
		foreach ( preg_split( '/\r\n|\r|\n/', $lines ) as $line ) {
			$parts = array_map( 'trim', explode( '|', $line, 2 ) );
			if ( '' !== $parts[0] ) {
				$contacts[] = array( 'name' => $parts[0], 'email' => isset( $parts[1] ) ? sanitize_email( $parts[1] ) : '' );
			}
		}
		$out[ $key ] = array(
			'title'    => '' !== trim( (string) $s['title'] ) ? $s['title'] : S26D_LOCK_DEFAULT_TITLE,
			'message'  => '' !== trim( (string) $s['message'] ) ? $s['message'] : S26D_LOCK_DEFAULT_MESSAGE,
			'contacts' => $contacts,
		);
	}
	return $out;
}

add_action(
	'admin_menu',
	function () {
		add_menu_page( 'Striv Demo Schools', 'Striv Demo', 'manage_options', 's26d-schools', 's26d_schools_page', 'dashicons-lock', 61 );
	}
);

add_action(
	'admin_post_s26d_save_locks',
	function () {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( 'Not allowed.' );
		}
		check_admin_referer( 's26d_save_locks' );
		$in      = isset( $_POST['school'] ) && is_array( $_POST['school'] ) ? wp_unslash( $_POST['school'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		$schools = array();
		foreach ( array_keys( s26d_schools() ) as $key ) {
			$row             = isset( $in[ $key ] ) && is_array( $in[ $key ] ) ? $in[ $key ] : array();
			$schools[ $key ] = array(
				'locked'   => ! empty( $row['locked'] ),
				'title'    => isset( $row['title'] ) ? sanitize_text_field( $row['title'] ) : '',
				'message'  => isset( $row['message'] ) ? sanitize_textarea_field( $row['message'] ) : '',
				'contacts' => isset( $row['contacts'] ) ? sanitize_textarea_field( $row['contacts'] ) : '',
			);
		}
		update_option( S26D_LOCK_OPTION, array( 'schools' => $schools ), false );
		wp_safe_redirect( add_query_arg( 'updated', '1', admin_url( 'admin.php?page=s26d-schools' ) ) );
		exit;
	}
);

function s26d_schools_page() {
	$settings = s26d_lock_settings();
	?>
	<div class="wrap">
		<h1>Striv Demo: Schools</h1>
		<?php if ( isset( $_GET['updated'] ) ) : // phpcs:ignore WordPress.Security.NonceVerification ?>
			<div class="notice notice-success is-dismissible"><p>Saved.</p></div>
		<?php endif; ?>
		<p>Lock a school to show its logo, a message and contacts instead of its dashboard. This only locks the demo dashboard on this site; real schools are locked on striv.tv. Leave the text boxes empty to use the standard wording.</p>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="s26d_save_locks">
			<?php wp_nonce_field( 's26d_save_locks' ); ?>
			<table class="widefat striped" style="max-width:1100px">
				<thead><tr><th style="width:190px">School</th><th style="width:80px">Locked</th><th>Heading</th><th>Message</th><th>Contacts (Name | email, one per line)</th></tr></thead>
				<tbody>
				<?php foreach ( s26d_schools() as $key => $name ) :
					$s   = isset( $settings[ $key ] ) ? $settings[ $key ] : array();
					$f   = 'school[' . $key . ']';
					$url = add_query_arg( 'school', $key, s26d_page_url( 'dashboard/app' ) );
					?>
					<tr>
						<td><strong><?php echo esc_html( $name ); ?></strong><br><a href="<?php echo esc_url( $url ); ?>" target="_blank">View dashboard ↗</a></td>
						<td><label><input type="checkbox" name="<?php echo esc_attr( $f ); ?>[locked]" value="1" <?php checked( ! empty( $s['locked'] ) ); ?>> Locked</label></td>
						<td><input type="text" class="widefat" name="<?php echo esc_attr( $f ); ?>[title]" value="<?php echo esc_attr( isset( $s['title'] ) ? $s['title'] : '' ); ?>" placeholder="<?php echo esc_attr( S26D_LOCK_DEFAULT_TITLE ); ?>"></td>
						<td><textarea class="widefat" rows="3" name="<?php echo esc_attr( $f ); ?>[message]" placeholder="<?php echo esc_attr( S26D_LOCK_DEFAULT_MESSAGE ); ?>"><?php echo esc_textarea( isset( $s['message'] ) ? $s['message'] : '' ); ?></textarea></td>
						<td><textarea class="widefat" rows="3" name="<?php echo esc_attr( $f ); ?>[contacts]" placeholder="<?php echo esc_attr( S26D_LOCK_DEFAULT_CONTACTS ); ?>"><?php echo esc_textarea( isset( $s['contacts'] ) ? $s['contacts'] : '' ); ?></textarea></td>
					</tr>
				<?php endforeach; ?>
				</tbody>
			</table>
			<?php submit_button( 'Save' ); ?>
		</form>
	</div>
	<?php
}

/* ======================================================================
   The saved Striv sign-in page (/dashboard/ when signed out), connected
   to this site's WordPress accounts
   ====================================================================== */

/** Point the saved page's sign-in and password-reset forms at WordPress. */
function s26d_login_form( $html ) {
	$dash = s26d_page_url( 'dashboard' );

	// Sign in: WordPress's sign-in, then back to /dashboard/
	$html = preg_replace_callback(
		'#<form id="login-form"[^>]*>(.*?)</form>#is',
		function ( $m ) use ( $dash ) {
			$inner = $m[1];
			$inner = preg_replace( '#name=["\']upload-user["\']#', 'name="log" autocomplete="username"', $inner, 1 );
			$inner = preg_replace( '#name=["\']upload-pass["\']#', 'name="pwd" autocomplete="current-password"', $inner, 1 );
			$inner = preg_replace( "#name=['\"]remember-me['\"] value=['\"]1['\"]#", 'name="rememberme" value="forever"', $inner, 1 );
			$msg   = '';
			if ( isset( $_GET['login'] ) && 'failed' === $_GET['login'] ) { // phpcs:ignore WordPress.Security.NonceVerification
				$msg = '<p class="login-error" style="color:#b3261e">The email or password isn\'t right. Please try again.</p>';
			} elseif ( isset( $_GET['reset'] ) && 'sent' === $_GET['reset'] ) { // phpcs:ignore WordPress.Security.NonceVerification
				$msg = '<p class="login-error" style="color:#1b6e3a">Check your email for a link to reset your password.</p>';
			}
			return '<form id="login-form" action="' . esc_url( site_url( 'wp-login.php', 'login_post' ) ) . '" method="POST">'
				. $msg
				. '<input type="hidden" name="redirect_to" value="' . esc_attr( $dash ) . '">'
				. '<input type="hidden" name="s26d_login" value="1">'
				. $inner . '</form>';
		},
		$html,
		1
	);

	// Forgot your password: WordPress's reset email, then back here
	$html = preg_replace_callback(
		'#(<div class="forgot-password"[^>]*>\s*)<form[^>]*>(.*?)</form>#is',
		function ( $m ) use ( $dash ) {
			$inner = preg_replace( '#<input type=[\'"]hidden[\'"] name="request-reset"[^>]*>#', '', $m[2] );
			$inner = preg_replace( '#name=["\']upload-user["\']#', 'name="user_login" autocomplete="username"', $inner, 1 );
			return $m[1] . '<form action="' . esc_url( wp_lostpassword_url() ) . '" method="POST">'
				. '<input type="hidden" name="redirect_to" value="' . esc_attr( add_query_arg( 'reset', 'sent', $dash ) ) . '">'
				. $inner . '</form>';
		},
		$html,
		1
	);
	return $html;
}

/* A wrong email or password on that page goes back to it with a message */
add_filter(
	'authenticate',
	function ( $user ) {
		if ( ( null === $user || is_wp_error( $user ) ) && ! empty( $_POST['s26d_login'] ) ) { // null: empty email and password // phpcs:ignore WordPress.Security.NonceVerification
			wp_safe_redirect( add_query_arg( 'login', 'failed', s26d_page_url( 'dashboard' ) ) );
			exit;
		}
		return $user;
	},
	100
);
