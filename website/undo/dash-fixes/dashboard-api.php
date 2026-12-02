<?php
/**
 * Striv 2026 Demo: saving from the dashboard.
 *
 * The dashboard's forms send here (admin-ajax.php, action "s26d_dash"):
 *   event_add, event_delete, score   -> the school's events and scores
 *   details                          -> website, extra link, X/Twitter, YouTube, stream names
 *   cover                            -> a new cover photo (into the Media Library)
 * Only signed-in people can save: Striv staff for any school, school users for their own.
 * Live streaming and video uploads stay on striv.tv.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Can the signed-in person change this school? */
function s26d_can_manage( $key ) {
	if ( ! is_user_logged_in() || ! s26d_school_post_id( $key ) ) {
		return false;
	}
	return current_user_can( 'edit_pages' ) || in_array( $key, s26d_user_schools( get_current_user_id() ), true );
}

/** What the dashboard page needs to save (window.STRIV_API). */
function s26d_api_config( $only_school = '' ) {
	return array(
		'url'    => admin_url( 'admin-ajax.php' ),
		'nonce'  => wp_create_nonce( 's26d_dash' ),
		'home'   => home_url( '/' ),
		'logout' => wp_logout_url( s26d_page_url( 'dashboard' ) ),
	);
}

add_action(
	'wp_ajax_s26d_dash',
	function () {
		check_ajax_referer( 's26d_dash', 'nonce' );
		$key = isset( $_POST['school'] ) ? sanitize_title( wp_unslash( $_POST['school'] ) ) : '';
		if ( ! s26d_can_manage( $key ) ) {
			wp_send_json_error( array( 'message' => 'You can\'t change this school.' ), 403 );
		}
		$post_id = s26d_school_post_id( $key );
		$op      = isset( $_POST['op'] ) ? sanitize_key( wp_unslash( $_POST['op'] ) ) : '';
		$f       = function ( $name, $max = 200 ) {
			return isset( $_POST[ $name ] ) ? mb_substr( sanitize_text_field( wp_unslash( $_POST[ $name ] ) ), 0, $max ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
		};

		switch ( $op ) {
			case 'event_add':
				$date = $f( 'date', 10 );
				$time = $f( 'time', 5 );
				if ( '' === $f( 'title' ) || ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $date ) ) {
					wp_send_json_error( array( 'message' => 'Add a title and a date.' ), 400 );
				}
				$events   = s26d_get_events( $post_id );
				$events[] = array(
					'id'        => wp_generate_uuid4(),
					'title'     => $f( 'title' ),
					'gender'    => in_array( $f( 'gender' ), array( 'Both', 'Boys', 'Girls' ), true ) ? $f( 'gender' ) : 'Both',
					'activity'  => $f( 'activity', 40 ),
					'level'     => $f( 'level', 40 ),
					'home'      => array( 'name' => $f( 'home_name' ), 'abbr' => strtoupper( $f( 'home_abbr', 10 ) ) ),
					'away'      => array( 'name' => $f( 'away_name' ), 'abbr' => strtoupper( $f( 'away_abbr', 10 ) ) ),
					'date'      => $date,
					'time'      => preg_match( '/^\d{2}:\d{2}$/', $time ) ? $time : '19:00',
					'stream'    => '1' === $f( 'stream', 1 ),
					'home_game' => '1' === $f( 'home_game', 1 ),
					'score'     => null,
				);
				s26d_save_events( $post_id, $events );
				wp_send_json_success( array( 'message' => 'Event created.' ) );
				break;

			case 'event_delete':
				$id     = $f( 'id', 40 );
				$events = array_filter(
					s26d_get_events( $post_id ),
					function ( $e ) use ( $id ) {
						return $e['id'] !== $id;
					}
				);
				s26d_save_events( $post_id, $events );
				wp_send_json_success( array( 'message' => 'Event deleted.' ) );
				break;

			case 'score':
				$id     = $f( 'id', 40 );
				$events = s26d_get_events( $post_id );
				$found  = false;
				foreach ( $events as &$e ) {
					if ( $e['id'] === $id ) {
						$e['score'] = array(
							'result' => in_array( $f( 'result' ), array( 'Win', 'Loss', 'Tie' ), true ) ? $f( 'result' ) : 'Win',
							'ours'   => (string) absint( $f( 'ours', 4 ) ),
							'theirs' => (string) absint( $f( 'theirs', 4 ) ),
						);
						$found      = true;
					}
				}
				unset( $e );
				if ( ! $found ) {
					wp_send_json_error( array( 'message' => 'Pick an event first.' ), 400 );
				}
				s26d_save_events( $post_id, $events );
				wp_send_json_success( array( 'message' => 'Score posted.' ) );
				break;

			case 'details':
				$set = function ( $meta, $value ) use ( $post_id ) {
					if ( '' === $value ) {
						delete_post_meta( $post_id, '_s26d_' . $meta );
					} else {
						update_post_meta( $post_id, '_s26d_' . $meta, $value );
					}
				};
				$set( 'website', esc_url_raw( $f( 'website', 300 ) ) );
				$set( 'link_url', esc_url_raw( $f( 'link_url', 300 ) ) );
				$set( 'link_label', $f( 'link_label', 60 ) );
				$set( 'twitter', ltrim( $f( 'twitter', 60 ), '@' ) );
				$set( 'youtube', $f( 'youtube', 60 ) );
				foreach ( array( 1, 2 ) as $n ) {
					if ( isset( $_POST[ 'stream' . $n ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
						$set( 'stream' . $n . '_name', $f( 'stream' . $n, 80 ) );
					}
				}
				wp_send_json_success( array( 'message' => 'Channel details saved.' ) );
				break;

			case 'cover':
				if ( empty( $_FILES['cover'] ) ) {
					wp_send_json_error( array( 'message' => 'Choose a photo first.' ), 400 );
				}
				require_once ABSPATH . 'wp-admin/includes/file.php';
				require_once ABSPATH . 'wp-admin/includes/media.php';
				require_once ABSPATH . 'wp-admin/includes/image.php';
				$type = wp_check_filetype( sanitize_file_name( wp_unslash( $_FILES['cover']['name'] ) ) ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
				if ( ! in_array( $type['ext'], array( 'jpg', 'jpeg', 'png', 'webp' ), true ) ) {
					wp_send_json_error( array( 'message' => 'Use a JPG, PNG or WebP photo.' ), 400 );
				}
				$att = media_handle_upload( 'cover', $post_id );
				if ( is_wp_error( $att ) ) {
					wp_send_json_error( array( 'message' => $att->get_error_message() ), 400 );
				}
				update_post_meta( $post_id, '_s26d_cover', (string) $att );
				delete_post_meta( $post_id, '_s26d_cover_url' );
				wp_send_json_success( array( 'message' => 'Cover photo updated.', 'url' => wp_get_attachment_image_url( $att, 'full' ) ) );
				break;

			default:
				wp_send_json_error( array( 'message' => 'Unknown action.' ), 400 );
		}
	}
);

/* School users can upload a cover photo for their own school (WordPress needs upload_files) */
add_filter(
	'user_has_cap',
	function ( $allcaps, $caps, $args, $user ) {
		if ( in_array( 'upload_files', $caps, true ) && wp_doing_ajax() && isset( $_POST['action'], $_POST['op'], $_POST['school'] ) // phpcs:ignore WordPress.Security.NonceVerification
			&& 's26d_dash' === $_POST['action'] && 'cover' === $_POST['op'] // phpcs:ignore WordPress.Security.NonceVerification
			&& in_array( sanitize_title( wp_unslash( $_POST['school'] ) ), s26d_user_schools( $user->ID ), true ) ) { // phpcs:ignore WordPress.Security.NonceVerification
			$allcaps['upload_files'] = true;
		}
		return $allcaps;
	},
	10,
	4
);
