<?php
/**
 * Plugin Name: Striv Dashboard Reskin
 * Description: Light, modern look for the school dashboard (/dashboard/). It only adds CSS and a BroadcastOps button on top of the existing theme, so every form, upload and setting keeps working. Users can switch with ?newlook=on or ?newlook=off.
 * Version:     1.0.0
 * Requires PHP: 7.4
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const SDR_VERSION         = '1.0.0';
const SDR_DASHBOARD_PAGE  = 1854;          // the "Dashboard" page (body class page-id-1854)
const SDR_META_KEY        = 'sdr_newlook'; // per-user preference: 'on' or 'off'

/**
 * Should the new look be shown on this request?
 *
 * Rollout plan:
 *  - Only on the Dashboard page, only for signed-in users (the login screen is unchanged).
 *  - Anyone can opt in or out with ?newlook=on / ?newlook=off; the choice is remembered per user.
 *  - With no choice saved, it's on for Striv staff only (users who can edit others' posts).
 *    When you're ready for every school, add this line to a small plugin or the theme:
 *        add_filter( 'sdr_default_on', '__return_true' );
 */
function sdr_is_enabled() {
	if ( ! is_page( SDR_DASHBOARD_PAGE ) || ! is_user_logged_in() ) {
		return false;
	}

	$user_id = get_current_user_id();

	if ( isset( $_GET['newlook'] ) ) {
		$choice = sanitize_key( wp_unslash( $_GET['newlook'] ) ) === 'off' ? 'off' : 'on';
		update_user_meta( $user_id, SDR_META_KEY, $choice );
	}

	$pref = get_user_meta( $user_id, SDR_META_KEY, true );
	if ( 'on' === $pref ) {
		return true;
	}
	if ( 'off' === $pref ) {
		return false;
	}

	return (bool) apply_filters( 'sdr_default_on', current_user_can( 'edit_others_posts' ) );
}

/**
 * Load the font, the reskin CSS and the small script.
 * Priority 100 so the CSS prints after the theme's stylesheets.
 */
add_action( 'wp_enqueue_scripts', function () {
	if ( ! sdr_is_enabled() ) {
		return;
	}

	wp_enqueue_style(
		'sdr-font',
		'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap',
		array(),
		null
	);
	wp_enqueue_style(
		'sdr-reskin',
		plugins_url( 'assets/dashboard-reskin.css', __FILE__ ),
		array( 'sdr-font' ),
		SDR_VERSION
	);
	wp_enqueue_script(
		'sdr-reskin',
		plugins_url( 'assets/dashboard-reskin.js', __FILE__ ),
		array(),
		SDR_VERSION,
		true // load in the footer
	);
	wp_localize_script( 'sdr-reskin', 'SDR', array(
		'classicUrl' => esc_url_raw( add_query_arg( 'newlook', 'off' ) ),
	) );
}, 100 );
