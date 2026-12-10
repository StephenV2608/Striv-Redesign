<?php
/**
 * Plugin Name:  Striv Redesign
 * Description:  The new Striv look: shared site styles, the new home page, the new school channel pages and the dashboard reskin. It only adds styles and scripts on top of the existing Striv theme, so nothing in the theme changes. Switch it in Settings → Striv Redesign (Off / Staff preview / Everyone). Includes a dark mode that follows each visitor's device, with a sun / moon button, switched on and off in the same settings.
 * Version:      1.4.4
 * Requires PHP: 7.4
 * Author:       Striv
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const SRD_VERSION        = '1.4.4';
const SRD_OPTION         = 'srd_mode';       // 'off' | 'staff' | 'everyone'
const SRD_DARK_OPTION    = 'srd_dark';       // dark mode: 'off' | 'staff' | 'everyone'
const SRD_COOKIE         = 'srd_newlook';    // a visitor's own choice: 'on' | 'off'
const SRD_DASHBOARD_PAGE = 1854;             // the Dashboard page (body class page-id-1854)
const SRD_CHANNEL_TYPE   = 'channels';       // school channel pages (body class single-channels)

/* ======================================================================
   Who sees the new look
   ====================================================================== */

function srd_mode() {
	$mode = get_option( SRD_OPTION, 'staff' );
	return in_array( $mode, array( 'off', 'staff', 'everyone' ), true ) ? $mode : 'staff';
}

function srd_is_staff() {
	return is_user_logged_in() && current_user_can( 'edit_others_posts' );
}

/**
 * Off:          old look for everyone (staff can still preview with ?newlook=on).
 * Staff preview: new look for signed-in Striv staff, plus anyone who opens ?newlook=on.
 * Everyone:     new look for all visitors; anyone can opt out with ?newlook=off.
 */
function srd_is_enabled() {
	$mode = srd_mode();
	$pref = isset( $_COOKIE[ SRD_COOKIE ] ) ? sanitize_key( wp_unslash( $_COOKIE[ SRD_COOKIE ] ) ) : '';

	if ( 'off' === $mode ) {
		$on = srd_is_staff() && 'on' === $pref;
	} elseif ( 'staff' === $mode ) {
		$on = 'off' !== $pref && ( srd_is_staff() || 'on' === $pref );
	} else {
		$on = 'off' !== $pref;
	}
	return (bool) apply_filters( 'srd_is_enabled', $on, $mode, $pref );
}

/* ======================================================================
   Dark mode (only on pages that have the new look)
   ====================================================================== */

function srd_dark_mode() {
	$mode = get_option( SRD_DARK_OPTION, 'staff' );
	return in_array( $mode, array( 'off', 'staff', 'everyone' ), true ) ? $mode : 'staff';
}

/**
 * Off:           no dark mode and no sun / moon button.
 * Staff preview: signed-in Striv staff get dark mode (following their device) and the button.
 * Everyone:      every visitor who sees the new look.
 * Only on the redesigned pages (see srd_is_redesigned_page).
 */
/**
 * The pages dark mode runs on: the redesigned pages, plus Schedule, Sponsors and Support,
 * which have their own dark rules. Product (built with Elementor) and the Blog keep the
 * old theme's own light colors.
 */
function srd_is_redesigned_page() {
	return is_front_page()
		|| is_singular( SRD_CHANNEL_TYPE )
		|| is_page( array( 'schools', 'our-team', 'contact', 'privacy-policy', 'terms-of-service' ) )
		|| is_page( array( 'upcoming-events', 'sponsors', 'support' ) )
		|| ( is_page( SRD_DASHBOARD_PAGE ) && is_user_logged_in() );
}

function srd_dark_enabled() {
	if ( ! srd_is_enabled() || ! srd_is_redesigned_page() ) {
		return false;
	}
	$mode = srd_dark_mode();
	$on   = 'everyone' === $mode || ( 'staff' === $mode && srd_is_staff() );
	return (bool) apply_filters( 'srd_dark_enabled', $on, $mode );
}

/* Sets light / dark before the page is drawn, so dark devices never flash white */
add_action( 'wp_head', function () {
	if ( is_admin() || ! srd_dark_enabled() ) {
		return;
	}
	$boot = file_get_contents( __DIR__ . '/assets/striv-dark-boot.js' );
	if ( ! $boot ) {
		return;
	}
	if ( function_exists( 'wp_print_inline_script_tag' ) ) {
		wp_print_inline_script_tag( $boot, array( 'id' => 'srd-dark-boot' ) );
	} else {
		echo '<script id="srd-dark-boot">' . $boot . '</script>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput -- our own file
	}
}, 1 );

/* The dark styles load after every other style so they win; the button script goes in the footer */
add_action( 'wp_enqueue_scripts', function () {
	if ( ! srd_dark_enabled() ) {
		return;
	}
	$assets = plugins_url( 'assets/', __FILE__ );
	$after  = array_values( array_filter(
		array( 'srd-site', 'srd-home', 'srd-channel', 'srd-contact', 'srd-legal', 'srd-about', 'srd-schools', 'srd-dashboard', 'srd-dashboard-demo' ),
		function ( $handle ) { return wp_style_is( $handle, 'enqueued' ); }
	) );
	wp_enqueue_style( 'srd-dark', $assets . 'striv-dark.css', $after, SRD_VERSION );
	wp_enqueue_script( 'srd-dark-button', $assets . 'striv-dark.js', array(), SRD_VERSION, true );
}, 110 );

/* ?newlook=on / ?newlook=off remembers the visitor's choice for 30 days. */
add_action( 'init', function () {
	if ( ! isset( $_GET['newlook'] ) ) {
		return;
	}
	$value = 'off' === sanitize_key( wp_unslash( $_GET['newlook'] ) ) ? 'off' : 'on';
	setcookie( SRD_COOKIE, $value, time() + 30 * DAY_IN_SECONDS, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), true );
	$_COOKIE[ SRD_COOKIE ] = $value;
} );

/* The site icon (browser tab, phone home screen): the sharp striv logo while the new look is on. */
add_filter( 'get_site_icon_url', function ( $url, $size ) {
	if ( is_admin() || ! srd_is_enabled() ) {
		return $url;
	}
	$file = $size <= 32 ? 32 : ( $size <= 180 ? 180 : ( $size <= 192 ? 192 : ( $size <= 270 ? 270 : 512 ) ) );
	return add_query_arg( 'v', SRD_VERSION, plugins_url( 'assets/img/icon/striv-icon-' . $file . '.png', __FILE__ ) );   // ?v= so browsers fetch a new icon
}, 10, 2 );

/* ======================================================================
   Load the right design files on each page
   ====================================================================== */

add_action( 'wp_enqueue_scripts', function () {
	if ( ! srd_is_enabled() ) {
		return;
	}

	$assets     = plugins_url( 'assets/', __FILE__ );
	$is_home    = is_front_page();
	$is_channel = is_singular( SRD_CHANNEL_TYPE );
	$is_dash    = is_page( SRD_DASHBOARD_PAGE );
	$is_schools = is_page( 'schools' );         // the Schools page (/schools/)
	$is_about   = is_page( 'our-team' );        // About (/our-team/)
	$is_contact = is_page( 'contact' );         // Contact (/contact/)
	$is_legal   = is_page( array( 'privacy-policy', 'terms-of-service' ) );   // the two policies
	$signed_in  = is_user_logged_in();

	// Font + shared site styles (every page). Channel styles load first so the shared ones win.
	wp_enqueue_style( 'srd-font', 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap', array(), null );
	if ( $is_channel ) {
		wp_enqueue_style( 'srd-channel', $assets . 'striv-channel.css', array( 'srd-font' ), SRD_VERSION );
	}
	wp_enqueue_style( 'srd-site', $assets . 'striv-site.css', array( 'srd-font' ), SRD_VERSION );
	if ( $is_home ) {
		wp_enqueue_style( 'srd-home', $assets . 'striv-home.css', array( 'srd-site' ), SRD_VERSION );
	}
	if ( $is_contact ) {
		wp_enqueue_style( 'srd-contact', $assets . 'striv-contact.css', array( 'srd-site' ), SRD_VERSION );
	}
	if ( $is_legal ) {
		wp_enqueue_style( 'srd-legal', $assets . 'striv-legal.css', array( 'srd-site' ), SRD_VERSION );
	}
	if ( $is_about ) {
		wp_enqueue_style( 'srd-about', $assets . 'striv-about.css', array( 'srd-site' ), SRD_VERSION );
	}
	if ( $is_schools ) {
		wp_enqueue_style( 'srd-schools', $assets . 'striv-schools.css', array( 'srd-site' ), SRD_VERSION );
	}
	if ( $is_dash && $signed_in ) {
		wp_enqueue_style( 'srd-dashboard', $assets . 'dashboard-reskin.css', array( 'srd-site' ), SRD_VERSION );
		// The demo dashboard layout (welcome, Striv Score, analytics cards, leaderboard) over Striv's dashboard
		wp_enqueue_style( 'srd-dashboard-demo', $assets . 'dashboard-demo.css', array( 'srd-dashboard' ), SRD_VERSION );
	}

	// Scripts (in the footer)
	if ( $is_home || $is_channel || $is_schools ) {
		wp_enqueue_script( 'srd-colors', $assets . 'school-colors.js', array(), SRD_VERSION, true );
	}
	if ( $is_home ) {
		wp_enqueue_script( 'srd-home', $assets . 'striv-home.js', array( 'srd-colors' ), SRD_VERSION, true );
		wp_localize_script( 'srd-home', 'STRIV_REDESIGN', array(
			'urls' => array(
				'schools'  => home_url( '/schools/' ),
				'schedule' => home_url( '/upcoming-events/' ),
			),
		) );
	}
	if ( $is_contact ) {
		wp_enqueue_script( 'srd-contact', $assets . 'striv-contact.js', array(), SRD_VERSION, true );
	}
	if ( $is_legal ) {
		wp_enqueue_script( 'srd-legal', $assets . 'striv-legal.js', array(), SRD_VERSION, true );
	}
	if ( $is_about ) {
		wp_enqueue_script( 'srd-about', $assets . 'striv-about.js', array(), SRD_VERSION, true );
	}
	if ( $is_schools ) {
		wp_enqueue_script( 'srd-schools', $assets . 'striv-schools.js', array( 'srd-colors' ), SRD_VERSION, true );
	}
	if ( $is_channel ) {
		wp_enqueue_script( 'srd-channel', $assets . 'striv-channel.js', array( 'srd-colors' ), SRD_VERSION, true );
	}
	if ( $is_dash && $signed_in ) {
		// Signed-in dashboard: BroadcastOps button + "Switch to classic look" link
		wp_enqueue_script( 'srd-dashboard', $assets . 'dashboard-reskin.js', array(), SRD_VERSION, true );
		// school-colors.js gives the welcome name the school's own color, as in the demo
		wp_enqueue_script( 'srd-colors', $assets . 'school-colors.js', array(), SRD_VERSION, true );
		wp_enqueue_script( 'srd-dashboard-demo', $assets . 'dashboard-demo.js', array( 'srd-colors' ), SRD_VERSION, true );
		wp_localize_script( 'srd-dashboard', 'SRD', array(
			'classicUrl' => esc_url_raw( add_query_arg( 'newlook', 'off' ) ),
		) );
	} else {
		// Everything else (including the dashboard login screen)
		wp_enqueue_script( 'srd-site', $assets . 'striv-site.js', array(), SRD_VERSION, true );
	}
}, 100 );

/* ======================================================================
   Settings → Striv Redesign
   ====================================================================== */

add_action( 'admin_init', function () {
	register_setting( 'srd_settings', SRD_OPTION, array(
		'type'              => 'string',
		'default'           => 'staff',
		'sanitize_callback' => function ( $value ) {
			return in_array( $value, array( 'off', 'staff', 'everyone' ), true ) ? $value : 'staff';
		},
	) );
	register_setting( 'srd_settings', SRD_DARK_OPTION, array(
		'type'              => 'string',
		'default'           => 'staff',
		'sanitize_callback' => function ( $value ) {
			return in_array( $value, array( 'off', 'staff', 'everyone' ), true ) ? $value : 'staff';
		},
	) );
} );

add_action( 'admin_menu', function () {
	add_options_page( 'Striv Redesign', 'Striv Redesign', 'manage_options', 'striv-redesign', 'srd_settings_page' );
} );

function srd_settings_page() {
	$mode    = srd_mode();
	$dark    = srd_dark_mode();
	$dark_choices = array(
		'off'      => array( 'Off', 'Everyone sees the light design. The sun / moon button is hidden.' ),
		'staff'    => array( 'Staff preview', 'Signed-in Striv staff get dark mode when their device is set to dark, plus the sun / moon button to switch. Everyone else sees light.' ),
		'everyone' => array( 'Everyone', 'Every visitor who sees the new look: dark when their device is set to dark, and the sun / moon button to switch.' ),
	);
	$choices = array(
		'off'      => array( 'Off', 'Everyone sees the old look. Staff can still preview the new look with the link below.' ),
		'staff'    => array( 'Staff preview', 'Signed-in Striv staff see the new look. Everyone else sees the old look, unless they open the preview link.' ),
		'everyone' => array( 'Everyone', 'All visitors see the new look. Anyone can switch back with the classic link below.' ),
	);
	?>
	<div class="wrap">
		<h1>Striv Redesign</h1>
		<p>Choose who sees the new design. It only adds styles and scripts on top of the Striv theme, so you can switch back at any time and nothing is lost.</p>
		<form method="post" action="options.php">
			<?php settings_fields( 'srd_settings' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row">Who sees the new look</th>
					<td>
						<?php foreach ( $choices as $value => $choice ) : ?>
							<p>
								<label>
									<input type="radio" name="<?php echo esc_attr( SRD_OPTION ); ?>" value="<?php echo esc_attr( $value ); ?>" <?php checked( $mode, $value ); ?>>
									<strong><?php echo esc_html( $choice[0] ); ?></strong>: <?php echo esc_html( $choice[1] ); ?>
								</label>
							</p>
						<?php endforeach; ?>
					</td>
				</tr>
				<tr>
					<th scope="row">Dark mode</th>
					<td>
						<?php foreach ( $dark_choices as $value => $choice ) : ?>
							<p>
								<label>
									<input type="radio" name="<?php echo esc_attr( SRD_DARK_OPTION ); ?>" value="<?php echo esc_attr( $value ); ?>" <?php checked( $dark, $value ); ?>>
									<strong><?php echo esc_html( $choice[0] ); ?></strong>: <?php echo esc_html( $choice[1] ); ?>
								</label>
							</p>
						<?php endforeach; ?>
						<p class="description">Dark mode follows each visitor's device setting until they press the sun / moon button in the top bar; their choice is then remembered in their browser. It runs on the redesigned pages (home, school channels, Schools, Our Team, Contact, the policies and the school dashboard) and on Schedule, Sponsors and Support. Product and the Blog stay light.</p>
					</td>
				</tr>
				<tr>
					<th scope="row">Preview links</th>
					<td>
						<p><a href="<?php echo esc_url( add_query_arg( 'newlook', 'on', home_url( '/' ) ) ); ?>" target="_blank">See the new look</a>
						&nbsp;·&nbsp;
						<a href="<?php echo esc_url( add_query_arg( 'newlook', 'off', home_url( '/' ) ) ); ?>" target="_blank">See the classic look</a></p>
						<p class="description">Your choice is remembered in your browser for 30 days. Share <code>?newlook=on</code> links with anyone who should preview it.</p>
					</td>
				</tr>
			</table>
			<?php submit_button(); ?>
		</form>
	</div>
	<?php
}

/* "Settings" link on the Plugins screen */
add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), function ( $links ) {
	array_unshift( $links, '<a href="' . esc_url( admin_url( 'options-general.php?page=striv-redesign' ) ) . '">Settings</a>' );
	return $links;
} );

/* Quick switch in the admin bar for staff: "New look ✓" / "Classic look" */
add_action( 'admin_bar_menu', function ( $bar ) {
	if ( ! srd_is_staff() || is_admin() ) {
		return;
	}
	$on = srd_is_enabled();
	$bar->add_node( array(
		'id'    => 'srd-toggle',
		'title' => $on ? 'Striv: New look ✓' : 'Striv: Classic look',
		'href'  => add_query_arg( 'newlook', $on ? 'off' : 'on' ),
		'meta'  => array( 'title' => $on ? 'Switch to the classic look' : 'Switch to the new look' ),
	) );
}, 100 );

/* Warn if the older dashboard-only plugin is also active (this one replaces it) */
add_action( 'admin_notices', function () {
	if ( function_exists( 'sdr_is_enabled' ) && current_user_can( 'activate_plugins' ) ) {
		echo '<div class="notice notice-warning"><p><strong>Striv Redesign</strong> replaces the older <em>Striv Dashboard Reskin</em> plugin. Please deactivate that one.</p></div>';
	}
} );
