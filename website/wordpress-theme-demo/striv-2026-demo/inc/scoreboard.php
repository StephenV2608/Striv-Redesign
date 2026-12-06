<?php
/**
 * Striv 2026 Demo: the Striv scoreboard app, for each school.
 *
 *   /scoreboard/?school=<key>          the controller (signed in: Striv staff, or that school's people)
 *   /scoreboard/viewer/?sb=<id>        the Wirecast overlay for that school (no sign-in; one fixed link per school)
 *
 * The app is Striv's own scoreboard (scoreboard/app.html with its fonts, images and
 * school colors). For each school the theme fills in its name (so it's the home
 * team), channel page, striv.tv number, scheduled games and, for schools added in
 * WordPress, their colors and logo. scoreboard/remote.js links the controller and
 * the overlay through this site (s26d_sb_push / s26d_sb_pull below).
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function s26d_sb_dir() {
	return trailingslashit( get_template_directory() ) . 'scoreboard/';
}

function s26d_sb_uri() {
	return trailingslashit( get_template_directory_uri() ) . 'scoreboard/';
}

/** A school's fixed overlay ID (hard to guess, the same every game). */
function s26d_sb_id( $key ) {
	return strtoupper( substr( hash_hmac( 'sha256', 'scoreboard|' . $key, wp_salt( 'auth' ) ), 0, 16 ) );
}

/** Which school an overlay ID belongs to ('' if none). */
function s26d_sb_school_for_id( $id ) {
	foreach ( array_keys( s26d_all_schools() ) as $key ) {
		if ( hash_equals( s26d_sb_id( $key ), $id ) ) {
			return $key;
		}
	}
	return '';
}

function s26d_sb_viewer_url( $key ) {
	return add_query_arg( 'sb', s26d_sb_id( $key ), s26d_page_url( 'scoreboard/viewer' ) );
}

function s26d_sb_controller_url( $key ) {
	return add_query_arg( 'school', $key, s26d_page_url( 'scoreboard' ) );
}

/** A stable number for an event (the app only accepts number IDs). */
function s26d_sb_event_number( $id ) {
	return sprintf( '%u', crc32( (string) $id ) );
}

/** Put $text before (or after) the first match of $find in $html. */
function s26d_sb_insert( $html, $find, $text, $after = false ) {
	$pos = strpos( $html, $find );
	if ( false === $pos ) {
		return $html;
	}
	return substr_replace( $html, $text, $after ? $pos + strlen( $find ) : $pos, 0 );
}

/** The school's details the app needs. */
function s26d_sb_school( $key ) {
	$all   = s26d_added_schools();
	$s     = isset( $all[ $key ] ) ? $all[ $key ] : null;
	$names = s26d_all_schools();
	return array(
		'key'      => $key,
		'name'     => $s ? $s['name'] : ( isset( $names[ $key ] ) ? $names[ $key ] : $key ),
		'abbr'     => $s ? $s['abbr'] : '',
		'logo'     => $s ? $s['logo'] : '',
		'colors'   => $s ? $s['colors'] : array(),
		'url'      => $s ? $s['url'] : s26d_page_url( 'channel/' . $key ),
		'striv_id' => $s ? $s['striv_id'] : '',
		'events'   => $s ? $s['events'] : array(),
	);
}

/** The app page, filled in for one school. */
function s26d_sb_render( $key, $viewer ) {
	$html = (string) file_get_contents( s26d_sb_dir() . 'app.html' );
	$s    = s26d_sb_school( $key );
	$js   = function ( $v ) {
		return wp_json_encode( $v, JSON_UNESCAPED_SLASHES );
	};

	// The app's settings for this school
	$events = array();
	foreach ( $s['events'] as $e ) {
		$events[] = array(
			'ID'       => s26d_sb_event_number( $e['id'] ), // the app expects number IDs
			'date'     => str_replace( '-', '', $e['date'] ),
			'sport'    => trim( ( $e['gender'] && 'Both' !== $e['gender'] ? $e['gender'] . ' ' : '' ) . $e['activity'] ),
			'opponent' => $e['home']['abbr'] === $s['abbr'] ? $e['away']['name'] : $e['home']['name'],
		);
	}
	$sets = array(
		'CHANNEL_URL'        => $js( $s['url'] ),
		'EVENT_DATA'         => $js( $events ),
		'POST_ID'            => $js( (string) $s['striv_id'] ),
		'CHANNEL_NAME'       => $js( $s['name'] ),
		'VIEWER_URL'         => $js( s26d_sb_viewer_url( $key ) ),
		'USE_MOBILE'         => $js( 'OFF' ),
		'SCOREBOARD_CHANNEL' => $js( s26d_sb_id( $key ) ),
	);
	foreach ( $sets as $name => $value ) {
		$html = preg_replace_callback(
			'/var ' . $name . ' = [^\n;]*;?/',
			function () use ( $name, $value ) {
				return 'var ' . $name . ' = ' . $value . ';';
			},
			$html,
			1
		);
	}

	// Things that only work on striv.tv: Striv's analytics, score posting, Cloudflare scripts
	$html = str_replace( '$.get("https://xdf2jin1x1.execute-api.us-east-2.amazonaws.com/ScoreboardAnalytics", {', '(function(){})({', $html );
	$html = str_replace(
		'$.ajax("//striv.tv/upload/post-score/", {data:d, "method":"POST"})',
		'$.ajax(STRIV_SB.ajax, {data:$.extend({action:"s26d_sb_score", nonce:STRIV_SB.nonce, school:STRIV_SB.school}, d), "method":"POST"})',
		$html
	);
	$html = preg_replace( '#<script[^>]*(?:cloudflare-static|cloudflareinsights)[^>]*></script>#i', '', $html );

	// Schools added in WordPress: in the team list (so they can be picked) ...
	$known = array();
	preg_match_all( "#data-abbr='([^']*)'#", $html, $mm );
	foreach ( $mm[1] as $a ) {
		$known[ strtoupper( $a ) ] = true;
	}
	$extra  = '';
	$colors = array();
	$logos  = array();
	foreach ( s26d_all_teams() as $a ) { // schools added in WordPress and Other teams
		if ( ! $a['abbr'] ) {
			continue;
		}
		$colors[] = array( 'abbr' => $a['abbr'], 'c1' => $a['colors'][0], 'c2' => isset( $a['colors'][1] ) ? $a['colors'][1] : $a['colors'][0] );
		if ( $a['logo'] && ! $a['saved'] ) {
			$logos[ $a['abbr'] ] = $a['logo'];
		}
		if ( ! isset( $known[ strtoupper( $a['abbr'] ) ] ) ) {
			$extra .= "<a class='searchable' href='#' data-index='" . esc_attr( strtolower( preg_replace( '/[^a-z0-9]/i', '', $a['name'] . $a['abbr'] ) ) ) . "' data-abbr='" . esc_attr( $a['abbr'] ) . "'>" . esc_html( $a['name'] ) . '</a>';
		}
	}
	if ( $extra ) {
		// The team list written into the page (the app picks the home team from it when it loads)
		$html = s26d_sb_insert( $html, 'id="opponentdata">', "\n" . $extra, true );
	}

	// ... and their colors (the school's own colors win over the old list)
	$config = array(
		'school'         => $key,
		'id'             => s26d_sb_id( $key ),
		'ajax'           => admin_url( 'admin-ajax.php' ),
		'nonce'          => $viewer ? '' : wp_create_nonce( 's26d_sb' ),
		'logos'          => (object) $logos,
		'keepBackground' => true,
	);
	$after_colors = '<script>window.STRIV_SB=' . $js( $config ) . ';'
		. '(function(add){if(!window.schoolColors||!schoolColors._data)return;add.forEach(function(c){'
		. 'schoolColors._data=schoolColors._data.filter(function(x){return String(x.abbr).toUpperCase()!==String(c.abbr).toUpperCase();});'
		. 'schoolColors._data.push(c);});})(' . $js( $colors ) . ');</script>';
	$html = s26d_sb_insert( $html, '<script src="schoolcolors.js"></script>', $after_colors, true );

	// Logos from WordPress for schools added there; the overlay and phone-remote extras
	$tail  = '<script>(function(){var L=(window.STRIV_SB||{}).logos||{};'
		// The <base> tag points at the scoreboard folder, so "#" links (the team list) would leave the page
		. 'document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest(\'a[href^="#"]\');if(a)e.preventDefault();});'
		. 'function swap(u){var m=String(u).match(/Logo-([^\/]+)\.png$/);return m&&L[m[1]]?L[m[1]]:u;}'
		. 'if(window.logoAddition){var b=logoAddition.build;logoAddition.build=function(a,c){return b.call(this,swap(a),swap(c));};}'
		. ( $viewer ? 'window.getIsViewer=function(){return true;};document.body.classList.add("s26d-viewer");' : '' )
		. '})();</script>'
		// The demo's extra "Broadcast" scorebug design (demo/scoreboard-broadcast.js)
		. '<script src="broadcast.js?v=' . esc_attr( s26d_build() ) . '"></script>';
	$style = '<style>#get_remote_qr{display:none!important}'
		. ( $viewer ? 'body.s26d-viewer #lbholder,body.s26d-viewer #controlpane,body.s26d-viewer #editpane,body.s26d-viewer #pageholder,body.s26d-viewer .presenter-selector-parent,body.s26d-viewer #tutorialboxoverlay,body.s26d-viewer .dialog-overlay,body.s26d-viewer #tweetprompt{display:none!important}' : '' )
		. '</style>';
	$pos  = strripos( $html, '</body>' );
	$html = false === $pos ? $html . $style . $tail : substr_replace( $html, $style . $tail, $pos, 0 );

	// The app's own files (fonts, images, jQuery, school colors, remote.js) load from the theme
	$html = preg_replace( '#<head\b[^>]*>#i', '$0<base href="' . esc_url( s26d_sb_uri() ) . '">', $html, 1 );
	return $html;
}

/* ---------- The two pages ---------- */
add_action(
	'template_redirect',
	function () {
		if ( is_admin() ) {
			return;
		}
		$path = s26d_requested_path();
		if ( 'scoreboard' !== $path && 'scoreboard/viewer' !== $path ) {
			return;
		}
		nocache_headers();
		header( 'Content-Type: text/html; charset=UTF-8' );

		if ( 'scoreboard/viewer' === $path ) {
			$id  = isset( $_GET['sb'] ) ? strtoupper( preg_replace( '/[^A-Za-z0-9]/', '', wp_unslash( $_GET['sb'] ) ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
			$key = $id ? s26d_sb_school_for_id( $id ) : '';
			if ( ! $key ) {
				status_header( 404 );
				echo '<!doctype html><meta charset="utf-8"><title>Scoreboard not found</title><body style="font:16px system-ui;padding:24px">This scoreboard link isn\'t right. Copy it again from the scoreboard\'s Wirecast Overlay button.</body>';
				exit;
			}
			echo s26d_sb_render( $key, true ); // phpcs:ignore WordPress.Security.EscapeOutput
			exit;
		}

		// Controller: signed in, for a school you can manage
		if ( ! is_user_logged_in() ) {
			wp_safe_redirect( s26d_page_url( 'dashboard' ) );
			exit;
		}
		$key = isset( $_GET['school'] ) ? sanitize_title( wp_unslash( $_GET['school'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
		if ( '' === $key ) {
			$mine = s26d_user_schools( get_current_user_id() );
			$key  = $mine ? $mine[0] : '';
		}
		if ( '' === $key || ! s26d_can_manage( $key ) ) {
			status_header( 403 );
			echo '<!doctype html><meta charset="utf-8"><title>Scoreboard</title><body style="font:16px system-ui;padding:24px">You can\'t open this school\'s scoreboard. <a href="' . esc_url( s26d_page_url( 'dashboard' ) ) . '">Back to the dashboard</a></body>';
			exit;
		}
		echo s26d_sb_render( $key, false ); // phpcs:ignore WordPress.Security.EscapeOutput
		exit;
	},
	-1
);

/* ---------- Live link: the controller saves, the overlay checks ---------- */
add_action(
	'wp_ajax_s26d_sb_push',
	function () {
		check_ajax_referer( 's26d_sb', 'nonce' );
		$key = isset( $_POST['school'] ) ? sanitize_title( wp_unslash( $_POST['school'] ) ) : '';
		$id  = isset( $_POST['id'] ) ? strtoupper( preg_replace( '/[^A-Za-z0-9]/', '', wp_unslash( $_POST['id'] ) ) ) : '';
		if ( ! s26d_can_manage( $key ) || ! hash_equals( s26d_sb_id( $key ), $id ) ) {
			wp_send_json_error( array( 'message' => 'Not allowed.' ), 403 );
		}
		$state = isset( $_POST['state'] ) ? (string) wp_unslash( $_POST['state'] ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- shown as the overlay; only the school's own people can send it
		if ( strlen( $state ) > 400000 || null === json_decode( $state ) ) {
			wp_send_json_error( array( 'message' => 'Bad scoreboard data.' ), 400 );
		}
		$v = (string) round( microtime( true ) * 1000 );
		set_transient( 's26d_sb_' . $id, array( 'v' => $v, 'state' => $state ), 12 * HOUR_IN_SECONDS );
		wp_send_json_success( array( 'v' => $v ) );
	}
);

function s26d_sb_pull() {
	$id   = isset( $_POST['id'] ) ? strtoupper( preg_replace( '/[^A-Za-z0-9]/', '', wp_unslash( $_POST['id'] ) ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification -- public overlay
	$have = isset( $_POST['v'] ) ? sanitize_text_field( wp_unslash( $_POST['v'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
	nocache_headers();
	$data = $id ? get_transient( 's26d_sb_' . $id ) : false;
	if ( ! is_array( $data ) ) {
		wp_send_json_success( array( 'waiting' => true ) );
	}
	if ( $have === $data['v'] ) {
		wp_send_json_success( array( 'v' => $data['v'] ) ); // no change
	}
	wp_send_json_success( $data );
}
add_action( 'wp_ajax_s26d_sb_pull', 's26d_sb_pull' );
add_action( 'wp_ajax_nopriv_s26d_sb_pull', 's26d_sb_pull' );

/* ---------- "Post Score" in the app: saves to the school's event ---------- */
add_action(
	'wp_ajax_s26d_sb_score',
	function () {
		check_ajax_referer( 's26d_sb', 'nonce' );
		$key = isset( $_POST['school'] ) ? sanitize_title( wp_unslash( $_POST['school'] ) ) : '';
		if ( ! s26d_can_manage( $key ) ) {
			wp_send_json_error( array( 'message' => 'Not allowed.' ), 403 );
		}
		$post_id = s26d_school_post_id( $key );
		$id      = isset( $_POST['event_id'] ) ? sanitize_text_field( wp_unslash( $_POST['event_id'] ) ) : '';
		$events  = s26d_get_events( $post_id );
		$found   = false;
		foreach ( $events as &$e ) {
			if ( $e['id'] === $id || s26d_sb_event_number( $e['id'] ) === $id ) {
				$wl         = isset( $_POST['win_loss'] ) ? sanitize_text_field( wp_unslash( $_POST['win_loss'] ) ) : 'Win';
				$e['score'] = array(
					'result' => in_array( $wl, array( 'Win', 'Loss', 'Tie' ), true ) ? $wl : 'Win',
					'ours'   => (string) absint( isset( $_POST['our_score'] ) ? wp_unslash( $_POST['our_score'] ) : 0 ),
					'theirs' => (string) absint( isset( $_POST['opponent_score'] ) ? wp_unslash( $_POST['opponent_score'] ) : 0 ),
				);
				$found      = true;
			}
		}
		unset( $e );
		if ( ! $found ) {
			wp_send_json_error( array( 'message' => 'Pick the event when starting the scoreboard to post its score.' ), 400 );
		}
		s26d_save_events( $post_id, $events );
		wp_send_json_success( array( 'message' => 'Score posted.' ) );
	}
);
