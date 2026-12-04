<?php
/**
 * Striv: lock a school's dashboard.
 *
 * Shared by the Striv 2026 theme and the Striv Redesign plugin (build-wordpress.py
 * copies this file into both). Whichever is active calls striv_lock_boot().
 *
 * - Channels -> edit a school: a "Lock this school's dashboard" box (Striv staff only).
 * - A signed-in user of a locked school who opens the Dashboard gets the lock screen
 *   (school logo, message, contacts, log out) instead of the dashboard. The dashboard
 *   itself is never sent to their browser.
 * - Forms posted from a locked school's dashboard (events, channel settings...) are refused.
 * - Staff still see the dashboard, with a red "this school is locked" bar.
 *
 * Works with the new look on or off. It can't stop video uploads, which go straight to
 * the video service, or anything outside the Dashboard page.
 */

// Load it only once: the theme and plugin each check function_exists( 'striv_lock_boot' )
// before including this file, since both may be installed.
if ( ! defined( 'ABSPATH' ) ) {
	return;
}

const STRIV_LOCK_DASHBOARD = 1854;        // the Dashboard page
const STRIV_LOCK_TYPE      = 'channels';  // school channels
const STRIV_LOCK_DEFAULT_TITLE    = 'Your Striv payment has ended';
const STRIV_LOCK_DEFAULT_MESSAGE  = 'Please contact one of the people below if you believe this is a mistake.';
const STRIV_LOCK_DEFAULT_CONTACTS = "Nathan Ladehoff | nathan@striv.education\nTaylor Siebert | taylor@striv.education";

function striv_lock_is_staff() {
	return is_user_logged_in() && current_user_can( 'edit_others_posts' );
}

function striv_lock_is_locked( $channel_id ) {
	return $channel_id > 0 && '1' === get_post_meta( $channel_id, '_striv_lock', true );
}

/** The lock screen text for a channel, with the defaults filled in. */
function striv_lock_settings( $channel_id ) {
	$get = function ( $key, $default ) use ( $channel_id ) {
		$v = trim( (string) get_post_meta( $channel_id, $key, true ) );
		return '' === $v ? $default : $v;
	};
	$contacts = array();
	foreach ( preg_split( '/\r\n|\r|\n/', $get( '_striv_lock_contacts', STRIV_LOCK_DEFAULT_CONTACTS ) ) as $line ) {
		$parts = array_map( 'trim', explode( '|', $line, 2 ) );
		if ( '' === $parts[0] ) {
			continue;
		}
		$contacts[] = array(
			'name'  => $parts[0],
			'email' => isset( $parts[1] ) ? sanitize_email( $parts[1] ) : '',
		);
	}
	return array(
		'title'    => $get( '_striv_lock_title', STRIV_LOCK_DEFAULT_TITLE ),
		'message'  => $get( '_striv_lock_message', STRIV_LOCK_DEFAULT_MESSAGE ),
		'contacts' => $contacts,
	);
}

/** Which school a dashboard page belongs to, read from the page itself. */
function striv_lock_channel_from_html( $html ) {
	if ( preg_match( '/name=["\']channel_id["\']\s+value=["\'](\d+)["\']/i', $html, $m )
		|| preg_match( '/data-channelid=["\'](\d+)["\']/i', $html, $m ) ) {
		return (int) $m[1];
	}
	return 0;
}

/** The full lock screen page. */
function striv_lock_page( $channel_id, $html, $assets_url ) {
	$s = striv_lock_settings( $channel_id );

	// School name, logo and abbreviation, from the dashboard page where possible
	$name = get_the_title( $channel_id );
	if ( preg_match( '#<h1 class="channel[^"]*">\s*(.*?)\s*Dashboard\s*</h1>#is', $html, $m ) && '' !== trim( wp_strip_all_tags( $m[1] ) ) ) {
		$name = trim( wp_strip_all_tags( $m[1] ) );
	}
	$logo = '';
	if ( preg_match( '#background-image:\s*url\(\s*[\'"]?([^\'")]+)[\'"]?\s*\);?[\'"]\s+class=["\']dashicon schoollogo#i', $html, $m ) ) {
		$logo = $m[1];
	} elseif ( has_post_thumbnail( $channel_id ) ) {
		$logo = get_the_post_thumbnail_url( $channel_id, 'medium' );
	}
	// The school's own logo is in the "Striv Channel" home card (the leaderboard has other schools' logos)
	$abbr = preg_match( '#<p class=["\']icon["\'][^>]*>\s*<img src=["\'][^"\']*school-logos/Logo-([A-Za-z0-9\-]+)\.png#i', $html, $m ) ? $m[1] : '';

	$logout = add_query_arg( 'logout', 'true', get_permalink( STRIV_LOCK_DASHBOARD ) );

	// Built as a string, not with ob_start(): this runs inside the dashboard's output
	// buffer handler, and PHP forbids starting a buffer there (it's a fatal error).
	$css = <<<'CSS'
html, body { margin: 0; min-height: 100%; background: #f4f5f8; font-family: "Inter", system-ui, -apple-system, Arial, sans-serif; color: #16161f; }
.lock { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px 16px; box-sizing: border-box; }
.box { max-width: 520px; width: 100%; text-align: center; }
.logo { width: 150px; height: 150px; margin: 0 auto 28px; border-radius: 50%; background: #fff center / 74% no-repeat;
  box-shadow: 0 0 0 5px var(--ring, #f98315), 0 0 40px rgba(var(--rgb, 249,131,21), .35); }
h1 { font-size: 28px; line-height: 1.2; font-weight: 800; margin: 0 0 12px; }
p { font-size: 16px; line-height: 1.6; color: #4a4a5a; margin: 0 0 22px; }
.contacts { display: grid; gap: 10px; text-align: left; }
.contact { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; padding: 14px 16px;
  border: 1px solid #e3e4ea; border-radius: 14px; background: #fff; font-size: 15px; }
.contact a { color: var(--text, #c25a00); font-weight: 600; text-decoration: none; word-break: break-all; }
.contact a:hover { text-decoration: underline; }
.school { margin-top: 26px; font-size: 13px; font-weight: 600; color: #8a8a99; letter-spacing: .04em; text-transform: uppercase; }
.logout { display: inline-block; margin-top: 18px; font-size: 14px; color: #4a4a5a; }
CSS;
	$o  = "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n";
	$o .= "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<meta name=\"robots\" content=\"noindex\">\n";
	$o .= '<title>' . esc_html( $name ? $name . ' · Striv' : 'Striv' ) . "</title>\n";
	$o .= "<link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap\">\n";
	$o .= "<style>\n" . $css . "</style>\n</head>\n<body>\n<main class=\"lock\" id=\"lock\">\n\t<div class=\"box\">\n";
	if ( $logo ) {
		$o .= "\t\t<div class=\"logo\" role=\"img\" aria-label=\"" . esc_attr( $name . ' logo' ) . "\" style=\"background-image:url('" . esc_url( $logo ) . "')\"></div>\n";
	}
	$o .= "\t\t<h1>" . esc_html( $s['title'] ) . "</h1>\n";
	$o .= "\t\t<p>" . esc_html( $s['message'] ) . "</p>\n";
	if ( $s['contacts'] ) {
		$o .= "\t\t<div class=\"contacts\">\n";
		foreach ( $s['contacts'] as $c ) {
			$o .= "\t\t\t<div class=\"contact\"><strong>" . esc_html( $c['name'] ) . '</strong>';
			if ( $c['email'] ) {
				$o .= ' <a href="mailto:' . esc_attr( $c['email'] ) . '">' . esc_html( $c['email'] ) . '</a>';
			}
			$o .= "</div>\n";
		}
		$o .= "\t\t</div>\n";
	}
	if ( $name ) {
		$o .= "\t\t<div class=\"school\">" . esc_html( $name ) . "</div>\n";
	}
	$o .= "\t\t<a class=\"logout\" href=\"" . esc_url( $logout ) . "\">Log out</a>\n\t</div>\n</main>\n";
	if ( $abbr ) {
		$o .= '<script src="' . esc_url( $assets_url . 'school-colors.js' ) . "\"></script>\n<script>\n(function () {\n";
		$o .= "\tvar c = window.StrivColors && StrivColors.accent(" . wp_json_encode( $abbr ) . ");\n\tif (!c) return;\n";
		$o .= "\tvar el = document.getElementById(\"lock\");\n";
		$o .= "\tel.style.setProperty(\"--ring\", c.ring); el.style.setProperty(\"--rgb\", c.ringRgb); el.style.setProperty(\"--text\", c.text);\n})();\n</script>\n";
	}
	$o .= "</body>\n</html>\n";
	return $o;
}

function striv_lock_boot( $assets_url ) {

	/* ---------- Dashboard page: swap in the lock screen ---------- */
	add_action( 'template_redirect', function () use ( $assets_url ) {
		if ( ! is_page( STRIV_LOCK_DASHBOARD ) || ! is_user_logged_in() ) {
			return;
		}
		$staff = striv_lock_is_staff();
		ob_start( function ( $chunk, $phase ) use ( $assets_url, $staff ) {
			static $buffer = '';
			$buffer .= $chunk;
			if ( ! ( $phase & PHP_OUTPUT_HANDLER_FINAL ) ) {
				return ''; // hold everything until the page is complete
			}
			$html       = $buffer;
			$channel_id = striv_lock_channel_from_html( $html );
			if ( ! striv_lock_is_locked( $channel_id ) ) {
				return $html;
			}
			if ( ! $staff ) {
				if ( ! headers_sent() ) {
					header( 'Cache-Control: no-store' );
				}
				return striv_lock_page( $channel_id, $html, $assets_url );
			}
			// Staff: show the dashboard with a reminder bar
			$bar = '<div style="position:fixed;left:0;right:0;bottom:0;z-index:100000;padding:10px 16px;background:#b3261e;color:#fff;font:600 14px/1.4 system-ui,sans-serif;text-align:center">'
				. '&#128274; This school is locked. Its users see the lock screen; you can see the dashboard because you are Striv staff. '
				. '<a style="color:#fff;text-decoration:underline" href="' . esc_url( (string) get_edit_post_link( $channel_id ) ) . '">Change it</a></div>';
			$pos = strripos( $html, '</body>' );
			return false === $pos ? $html . $bar : substr_replace( $html, $bar, $pos, 0 );
		} );
	}, 1 );

	/* ---------- Refuse dashboard forms from a locked school ---------- */
	add_action( 'admin_init', function () {
		if ( ! isset( $GLOBALS['pagenow'] ) || 'admin-post.php' !== $GLOBALS['pagenow'] || striv_lock_is_staff() ) {
			return;
		}
		$channel_id = isset( $_POST['channel_id'] ) ? absint( $_POST['channel_id'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification
		if ( striv_lock_is_locked( $channel_id ) ) {
			$s = striv_lock_settings( $channel_id );
			wp_die( esc_html( $s['title'] . '. ' . $s['message'] ), esc_html( $s['title'] ), array( 'response' => 403, 'back_link' => true ) );
		}
	} );

	/* ---------- Channels -> edit: the lock box (staff only) ---------- */
	add_action( 'add_meta_boxes_' . STRIV_LOCK_TYPE, function () {
		if ( ! striv_lock_is_staff() ) {
			return;
		}
		add_meta_box( 'striv-lock', 'Lock this school\'s dashboard', 'striv_lock_meta_box', STRIV_LOCK_TYPE, 'side', 'high' );
	} );

	add_action( 'save_post_' . STRIV_LOCK_TYPE, function ( $post_id ) {
		if ( ! isset( $_POST['striv_lock_nonce'] ) || ! wp_verify_nonce( sanitize_key( $_POST['striv_lock_nonce'] ), 'striv_lock_save' ) ) {
			return;
		}
		if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || ! striv_lock_is_staff() || ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}
		if ( ! empty( $_POST['striv_lock'] ) ) {
			update_post_meta( $post_id, '_striv_lock', '1' );
		} else {
			delete_post_meta( $post_id, '_striv_lock' );
		}
		$fields = array(
			'_striv_lock_title'    => 'striv_lock_title',
			'_striv_lock_message'  => 'striv_lock_message',
			'_striv_lock_contacts' => 'striv_lock_contacts',
		);
		foreach ( $fields as $meta => $field ) {
			$value = isset( $_POST[ $field ] ) ? sanitize_textarea_field( wp_unslash( $_POST[ $field ] ) ) : '';
			if ( '' === trim( $value ) ) {
				delete_post_meta( $post_id, $meta );
			} else {
				update_post_meta( $post_id, $meta, $value );
			}
		}
	} );

	/* ---------- Channels list: a "Locked" column ---------- */
	add_filter( 'manage_' . STRIV_LOCK_TYPE . '_posts_columns', function ( $cols ) {
		$cols['striv_lock'] = 'Locked';
		return $cols;
	} );
	add_action( 'manage_' . STRIV_LOCK_TYPE . '_posts_custom_column', function ( $col, $post_id ) {
		if ( 'striv_lock' === $col ) {
			echo striv_lock_is_locked( $post_id ) ? '&#128274; Locked' : '&mdash;';
		}
	}, 10, 2 );
}

function striv_lock_meta_box( $post ) {
	wp_nonce_field( 'striv_lock_save', 'striv_lock_nonce' );
	$locked   = striv_lock_is_locked( $post->ID );
	$title    = get_post_meta( $post->ID, '_striv_lock_title', true );
	$message  = get_post_meta( $post->ID, '_striv_lock_message', true );
	$contacts = get_post_meta( $post->ID, '_striv_lock_contacts', true );
	?>
	<p><label><input type="checkbox" name="striv_lock" value="1" <?php checked( $locked ); ?>> <strong>Locked</strong></label></p>
	<p class="description">When locked, this school's users see a lock screen with the school logo instead of their dashboard. Striv staff can still see it. Leave the boxes below empty to use the standard wording.</p>
	<p><label for="striv_lock_title">Heading</label><br>
		<input type="text" class="widefat" id="striv_lock_title" name="striv_lock_title" value="<?php echo esc_attr( $title ); ?>" placeholder="<?php echo esc_attr( STRIV_LOCK_DEFAULT_TITLE ); ?>"></p>
	<p><label for="striv_lock_message">Message</label><br>
		<textarea class="widefat" rows="3" id="striv_lock_message" name="striv_lock_message" placeholder="<?php echo esc_attr( STRIV_LOCK_DEFAULT_MESSAGE ); ?>"><?php echo esc_textarea( $message ); ?></textarea></p>
	<p><label for="striv_lock_contacts">Contacts (one per line: Name | email)</label><br>
		<textarea class="widefat" rows="3" id="striv_lock_contacts" name="striv_lock_contacts" placeholder="<?php echo esc_attr( STRIV_LOCK_DEFAULT_CONTACTS ); ?>"><?php echo esc_textarea( $contacts ); ?></textarea></p>
	<?php
}
