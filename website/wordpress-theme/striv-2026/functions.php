<?php
/**
 * Striv 2026: child theme of the Striv theme.
 *
 * Adds the new design on top of the Striv theme. Every Striv template and
 * feature keeps working because they all still come from the parent theme.
 * The design files in assets/ are the same ones the Striv Redesign plugin uses.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const S26_VERSION        = '1.0.0';
const S26_PARENT         = 'striv';
const S26_COOKIE         = 'srd_newlook';    // same cookie as the plugin: 'on' | 'off'
const S26_DASHBOARD_PAGE = 1854;             // the Dashboard page (body class page-id-1854)
const S26_CHANNEL_TYPE   = 'channels';       // school channel pages (body class single-channels)

/* ======================================================================
   Keep the Striv theme's own files working
   The Striv theme may look up its own CSS, JS and PHP files with the
   "stylesheet" functions, which point at the active (child) theme. Point
   those back at the Striv theme so nothing goes missing. This child theme
   has no templates of its own, and finds its own files with s26_asset().
   ====================================================================== */

add_filter( 'stylesheet_directory', function () {
	return get_template_directory();
} );
add_filter( 'stylesheet_directory_uri', function () {
	return get_template_directory_uri();
} );

function s26_asset( $file ) {
	return trailingslashit( get_theme_root_uri() ) . 'striv-2026/assets/' . $file;
}

/* ======================================================================
   On first activation, copy the Striv theme's settings (menu locations,
   Customizer options) so the site looks and works the same.
   ====================================================================== */

add_action( 'after_switch_theme', function () {
	$mine = get_option( 'theme_mods_striv-2026' );
	if ( empty( $mine ) ) {
		$parent = get_option( 'theme_mods_' . S26_PARENT );
		if ( ! empty( $parent ) ) {
			update_option( 'theme_mods_striv-2026', $parent );
		}
	}
} );

/* ======================================================================
   Who sees the new look
   With this theme active, everyone sees the new look. Anyone can compare
   with ?newlook=off (classic) and ?newlook=on (new), remembered for 30 days.
   If the Striv Redesign plugin is also active, the plugin handles it instead.
   ====================================================================== */

function s26_plugin_active() {
	return function_exists( 'srd_is_enabled' );
}

function s26_is_staff() {
	return is_user_logged_in() && current_user_can( 'edit_others_posts' );
}

function s26_is_enabled() {
	$pref = isset( $_COOKIE[ S26_COOKIE ] ) ? sanitize_key( wp_unslash( $_COOKIE[ S26_COOKIE ] ) ) : '';
	return (bool) apply_filters( 's26_is_enabled', 'off' !== $pref, $pref );
}

add_action( 'init', function () {
	if ( s26_plugin_active() || ! isset( $_GET['newlook'] ) ) {
		return;
	}
	$value = 'off' === sanitize_key( wp_unslash( $_GET['newlook'] ) ) ? 'off' : 'on';
	setcookie( S26_COOKIE, $value, time() + 30 * DAY_IN_SECONDS, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), true );
	$_COOKIE[ S26_COOKIE ] = $value;
} );

/* ======================================================================
   Load the right design files on each page
   ====================================================================== */

add_action( 'wp_enqueue_scripts', function () {
	if ( s26_plugin_active() || ! s26_is_enabled() ) {
		return;
	}

	$is_home    = is_front_page();
	$is_channel = is_singular( S26_CHANNEL_TYPE );
	$is_dash    = is_page( S26_DASHBOARD_PAGE );
	$is_schools = is_page( 'schools' );         // the Schools page (/schools/)
	$is_about   = is_page( 'our-team' );        // About (/our-team/)
	$is_contact = is_page( 'contact' );         // Contact (/contact/)
	$is_legal   = is_page( array( 'privacy-policy', 'terms-of-service' ) );   // the two policies
	$signed_in  = is_user_logged_in();

	// Font + shared site styles (every page). Channel styles load first so the shared ones win.
	wp_enqueue_style( 's26-font', 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap', array(), null );
	if ( $is_channel ) {
		wp_enqueue_style( 's26-channel', s26_asset( 'striv-channel.css' ), array( 's26-font' ), S26_VERSION );
	}
	wp_enqueue_style( 's26-site', s26_asset( 'striv-site.css' ), array( 's26-font' ), S26_VERSION );
	if ( $is_home ) {
		wp_enqueue_style( 's26-home', s26_asset( 'striv-home.css' ), array( 's26-site' ), S26_VERSION );
	}
	if ( $is_contact ) {
		wp_enqueue_style( 's26-contact', s26_asset( 'striv-contact.css' ), array( 's26-site' ), S26_VERSION );
	}
	if ( $is_legal ) {
		wp_enqueue_style( 's26-legal', s26_asset( 'striv-legal.css' ), array( 's26-site' ), S26_VERSION );
	}
	if ( $is_about ) {
		wp_enqueue_style( 's26-about', s26_asset( 'striv-about.css' ), array( 's26-site' ), S26_VERSION );
	}
	if ( $is_schools ) {
		wp_enqueue_style( 's26-schools', s26_asset( 'striv-schools.css' ), array( 's26-site' ), S26_VERSION );
	}
	if ( $is_dash && $signed_in ) {
		wp_enqueue_style( 's26-dashboard', s26_asset( 'dashboard-reskin.css' ), array( 's26-site' ), S26_VERSION );
	}

	// Scripts (in the footer)
	if ( $is_home || $is_channel || $is_schools ) {
		wp_enqueue_script( 's26-colors', s26_asset( 'school-colors.js' ), array(), S26_VERSION, true );
	}
	if ( $is_home ) {
		wp_enqueue_script( 's26-home', s26_asset( 'striv-home.js' ), array( 's26-colors' ), S26_VERSION, true );
		wp_localize_script( 's26-home', 'STRIV_REDESIGN', array(
			'urls' => array(
				'schools'  => home_url( '/schools/' ),
				'schedule' => home_url( '/upcoming-events/' ),
			),
		) );
	}
	if ( $is_contact ) {
		wp_enqueue_script( 's26-contact', s26_asset( 'striv-contact.js' ), array(), S26_VERSION, true );
	}
	if ( $is_legal ) {
		wp_enqueue_script( 's26-legal', s26_asset( 'striv-legal.js' ), array(), S26_VERSION, true );
	}
	if ( $is_about ) {
		wp_enqueue_script( 's26-about', s26_asset( 'striv-about.js' ), array(), S26_VERSION, true );
	}
	if ( $is_schools ) {
		wp_enqueue_script( 's26-schools', s26_asset( 'striv-schools.js' ), array( 's26-colors' ), S26_VERSION, true );
	}
	if ( $is_channel ) {
		wp_enqueue_script( 's26-channel', s26_asset( 'striv-channel.js' ), array( 's26-colors' ), S26_VERSION, true );
	}
	if ( $is_dash && $signed_in ) {
		// Signed-in dashboard: BroadcastOps button + "Switch to classic look" link
		wp_enqueue_script( 's26-dashboard', s26_asset( 'dashboard-reskin.js' ), array(), S26_VERSION, true );
		wp_localize_script( 's26-dashboard', 'SRD', array(
			'classicUrl' => esc_url_raw( add_query_arg( 'newlook', 'off' ) ),
		) );
	} else {
		// Everything else (including the dashboard login screen)
		wp_enqueue_script( 's26-site', s26_asset( 'striv-site.js' ), array(), S26_VERSION, true );
	}
}, 100 );

/* ======================================================================
   Lock a school's dashboard (Channels -> edit a school -> "Lock this
   school's dashboard"). Shared with the plugin; if the plugin is active,
   it runs this instead.
   ====================================================================== */

if ( ! function_exists( 'striv_lock_boot' ) ) { // the plugin may have loaded it already
	require_once __DIR__ . '/includes/striv-lock.php';
}
add_action( 'after_setup_theme', function () {
	if ( ! s26_plugin_active() ) {
		striv_lock_boot( s26_asset( '' ) );
	}
} );

/* Quick switch in the admin bar for staff: "New look ✓" / "Classic look" */
add_action( 'admin_bar_menu', function ( $bar ) {
	if ( s26_plugin_active() || ! s26_is_staff() || is_admin() ) {
		return;
	}
	$on = s26_is_enabled();
	$bar->add_node( array(
		'id'    => 's26-toggle',
		'title' => $on ? 'Striv: New look ✓' : 'Striv: Classic look',
		'href'  => add_query_arg( 'newlook', $on ? 'off' : 'on' ),
		'meta'  => array( 'title' => $on ? 'Switch to the classic look' : 'Switch to the new look' ),
	) );
}, 100 );

/* Note on the Themes screen if the plugin is also active */
add_action( 'admin_notices', function () {
	if ( s26_plugin_active() && current_user_can( 'switch_themes' ) ) {
		echo '<div class="notice notice-info"><p><strong>Striv 2026</strong> theme: the Striv Redesign plugin is also active, so the plugin controls the new look (Settings → Striv Redesign). You only need one of them.</p></div>';
	}
} );
