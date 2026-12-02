<?php
/**
 * Striv 2026 Demo: schools and school logins managed in WordPress.
 *
 * Schools (left menu): add a school with its name, web address, abbreviation, logo,
 * cover photo, colors, links, live streams and graphics packs. It then gets:
 *   - a channel page at /channel/<web address>/ (built on a saved channel page)
 *   - a card on the Schools page and in the home page's school search
 *   - a dashboard (/dashboard/) for its signed-in users
 *
 * Users: give a user the "School staff" role and pick their School. They sign in at
 * /wp-login.php with their email and password and land on their school's dashboard.
 *
 * The three schools in the saved demo (Striv Sports, Milford, York) stay as they are.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const S26D_SCHOOL_TYPE   = 's26d_school';
const S26D_USER_SCHOOL   = 's26d_school';        // user meta: the school key (web address)
const S26D_ROLE          = 'striv_school';       // "School staff"
const S26D_TEMPLATE_PAGE = 'channel/milford/index.html'; // saved page new schools' pages are built on

/** The demo dashboard's own schools: key => name (keep in step with dashboard/app.html). */
function s26d_builtin_schools() {
	return array(
		'striv-sports' => 'Striv Sports',
		'milford'      => 'Milford Eagles',
		'york'         => 'York Dukes',
	);
}

/** Web addresses already used by saved channel pages (they can't be reused). */
function s26d_saved_channel_slugs() {
	$dirs = glob( s26d_site_dir() . 'channel/*', GLOB_ONLYDIR );
	return array_map( 'basename', $dirs ? $dirs : array() );
}

/* ======================================================================
   The Schools menu
   ====================================================================== */

add_action(
	'init',
	function () {
		register_post_type(
			S26D_SCHOOL_TYPE,
			array(
				'labels'       => array(
					'name'          => 'Schools',
					'singular_name' => 'School',
					'add_new'       => 'Add School',
					'add_new_item'  => 'Add School',
					'edit_item'     => 'Edit School',
					'new_item'      => 'New School',
					'search_items'  => 'Search Schools',
					'not_found'     => 'No schools added yet.',
					'all_items'     => 'All Schools',
					'menu_name'     => 'Schools',
				),
				'public'       => false,
				'show_ui'      => true,
				'show_in_menu' => true,
				'show_in_rest' => false,          // classic edit screen
				'menu_icon'    => 'dashicons-welcome-learn-more',
				'menu_position'=> 25,
				'supports'     => array( 'title' ),
				'capability_type' => 'page',      // editors and admins can manage schools
				'map_meta_cap' => true,
			)
		);

		// "School staff" role for a school's own people
		if ( ! get_role( S26D_ROLE ) ) {
			add_role( S26D_ROLE, 'School staff', array( 'read' => true ) );
		}
	}
);

add_filter(
	'enter_title_here',
	function ( $text, $post ) {
		return S26D_SCHOOL_TYPE === $post->post_type ? 'School name, e.g. Lincoln Lions' : $text;
	},
	10,
	2
);

/** All the fields on a school, with their labels. */
function s26d_school_fields() {
	return array(
		'slug'        => array( 'Web address', 'text', 'The end of the channel page address: /channel/<this>/. Letters, numbers and dashes. Leave empty to make one from the name.' ),
		'abbr'        => array( 'Abbreviation', 'text', 'Short code like YORK or MIL. Used for the school color everywhere.' ),
		'logo'        => array( 'Logo', 'image', 'Square works best (at least 260 × 260).' ),
		'cover'       => array( 'Cover photo', 'image', 'Wide photo across the top of the channel page (about 1800 × 350).' ),
		'color1'      => array( 'School color', 'color', 'Used for the logo ring, glow and welcome name.' ),
		'color2'      => array( 'Second color', 'color', 'Used if the first color is white or very light.' ),
		'website'     => array( 'Website', 'url', 'Full address, starting with https://' ),
		'facebook'    => array( 'Facebook', 'url', 'Full address of the Facebook page' ),
		'twitter'     => array( 'X / Twitter handle', 'text', 'Without the @' ),
		'instagram'   => array( 'Instagram handle', 'text', 'Without the @' ),
		'youtube'     => array( 'YouTube channel ID', 'text', 'The part after /channel/ in the YouTube address (starts with UC)' ),
		'link_label'  => array( 'Extra link label', 'text', 'For example: Rosters' ),
		'link_url'    => array( 'Extra link address', 'url', '' ),
		'stream1_name'=> array( 'Live stream 1 name', 'text', 'For example: LIVE FROM THE NEST' ),
		'stream1_url' => array( 'Live stream 1 embed address', 'url', 'The player address (iframe src) from the streaming service. Leave empty to show "No live stream right now".' ),
		'stream2_name'=> array( 'Live stream 2 name', 'text', 'Optional second stream' ),
		'stream2_url' => array( 'Live stream 2 embed address', 'url', '' ),
		'plan'        => array( 'Plan', 'select', 'Silver adds Silver Graphics and Gold adds Gold Graphics to the dashboard\'s Broadcast Graphics. Shows as the Account Package in Account Details.' ),
		'silver'      => array( 'Silver Graphics pack', 'checkbox', 'Also show the Silver Graphics download (whatever the plan)' ),
		'gold'        => array( 'Gold Graphics pack', 'checkbox', 'Also show the Gold Graphics download (whatever the plan)' ),
		'striv_id'    => array( 'striv.tv channel ID', 'text', 'Optional. If the school is on striv.tv, its channel number there (York is 15) lets the dashboard show live stats.' ),
	);
}

function s26d_school_meta( $post_id, $field ) {
	return (string) get_post_meta( $post_id, '_s26d_' . $field, true );
}

add_action(
	'add_meta_boxes_' . S26D_SCHOOL_TYPE,
	function () {
		add_meta_box( 's26d-school', 'School details', 's26d_school_box', S26D_SCHOOL_TYPE, 'normal', 'high' );
	}
);

function s26d_school_box( $post ) {
	wp_nonce_field( 's26d_school_save', 's26d_school_nonce' );
	$slug = s26d_school_meta( $post->ID, 'slug' );
	if ( 'publish' === $post->post_status && $slug ) {
		$url = s26d_page_url( 'channel/' . $slug );
		echo '<p><strong>Channel page:</strong> <a href="' . esc_url( $url ) . '" target="_blank">' . esc_html( $url ) . ' ↗</a>'
			. ' &nbsp;·&nbsp; <a href="' . esc_url( add_query_arg( 'school', $slug, s26d_page_url( 'dashboard/app' ) ) ) . '" target="_blank">Dashboard ↗</a></p>';
	}
	echo '<table class="form-table" role="presentation">';
	foreach ( s26d_school_fields() as $key => $f ) {
		list( $label, $type, $help ) = $f;
		$name  = 's26d[' . $key . ']';
		$value = s26d_school_meta( $post->ID, $key );
		echo '<tr><th scope="row"><label for="s26d-' . esc_attr( $key ) . '">' . esc_html( $label ) . '</label></th><td>';
		if ( 'slug' === $key && s26d_is_saved_school( $post->ID ) ) {
			echo '<code>/channel/' . esc_html( $value ) . '/</code><p class="description">This school has a saved channel page with its videos and events, so its web address stays the same. Your changes to the name, logo, cover, colors and links show on that page.</p></td></tr>';
			continue;
		}
		if ( 'image' === $type ) {
			$url_value = s26d_school_meta( $post->ID, $key . '_url' );
			$src       = $value ? wp_get_attachment_image_url( (int) $value, 'medium' ) : s26d_image_url( $url_value );
			echo '<div class="s26d-image" style="display:flex;align-items:center;gap:12px">'
				. '<img src="' . esc_url( (string) $src ) . '" alt="" style="max-width:' . ( 'logo' === $key ? '90' : '240' ) . 'px;max-height:90px;border-radius:6px;background:#f0f0f1;' . ( $src ? '' : 'display:none;' ) . '">'
				. '<input type="hidden" id="s26d-' . esc_attr( $key ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( $value ) . '">'
				. '<input type="hidden" class="s26d-url" name="s26d[' . esc_attr( $key ) . '_url]" value="' . esc_attr( $url_value ) . '">'
				. '<button type="button" class="button s26d-pick">' . ( $src ? 'Change' : 'Choose' ) . ' image</button>'
				. '<button type="button" class="button-link s26d-clear"' . ( $src ? '' : ' style="display:none"' ) . '>Remove</button></div>';
		} elseif ( 'color' === $type ) {
			echo '<input type="color" id="s26d-' . esc_attr( $key ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( $value ? $value : ( 'color1' === $key ? '#f98315' : '#000000' ) ) . '">';
		} elseif ( 'select' === $type ) {
			echo '<select id="s26d-' . esc_attr( $key ) . '" name="' . esc_attr( $name ) . '">';
			foreach ( s26d_plans() as $pv => $pl ) {
				echo '<option value="' . esc_attr( $pv ) . '"' . selected( $value, $pv, false ) . '>' . esc_html( $pl ) . '</option>';
			}
			echo '</select>';
		} elseif ( 'checkbox' === $type ) {
			echo '<label><input type="checkbox" id="s26d-' . esc_attr( $key ) . '" name="' . esc_attr( $name ) . '" value="1"' . checked( '1', $value, false ) . '> ' . esc_html( $help ) . '</label>';
			$help = '';
		} else {
			echo '<input type="' . ( 'url' === $type ? 'url' : 'text' ) . '" class="regular-text" id="s26d-' . esc_attr( $key ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( $value ) . '">';
		}
		if ( $help ) {
			echo '<p class="description">' . esc_html( $help ) . '</p>';
		}
		echo '</td></tr>';
	}
	echo '</table>';
	echo '<p class="description">Lock or unlock this school under <a href="' . esc_url( admin_url( 'admin.php?page=s26d-schools' ) ) . '">Striv Demo</a>. Give people access under Users (role: School staff, then pick this school).</p>';
}

/* Media picker for the logo and cover */
add_action(
	'admin_enqueue_scripts',
	function ( $hook ) {
		$screen = get_current_screen();
		if ( ! $screen || S26D_SCHOOL_TYPE !== $screen->post_type || ! in_array( $hook, array( 'post.php', 'post-new.php' ), true ) ) {
			return;
		}
		wp_enqueue_media();
		wp_add_inline_script(
			'media-editor',
			'jQuery(function($){'
			. '$(document).on("click",".s26d-pick",function(e){e.preventDefault();var box=$(this).closest(".s26d-image");'
			. 'var frame=wp.media({title:"Choose image",button:{text:"Use this image"},library:{type:"image"},multiple:false});'
			. 'frame.on("select",function(){var a=frame.state().get("selection").first().toJSON();var url=(a.sizes&&a.sizes.medium)?a.sizes.medium.url:a.url;'
			. 'box.find("input:not(.s26d-url)").val(a.id);box.find(".s26d-url").val("");box.find("img").attr("src",url).show();box.find(".s26d-pick").text("Change image");box.find(".s26d-clear").show();});frame.open();});'
			. '$(document).on("click",".s26d-clear",function(e){e.preventDefault();var box=$(this).closest(".s26d-image");'
			. 'box.find("input").val("");box.find("img").hide();box.find(".s26d-pick").text("Choose image");$(this).hide();});'
			. '});'
		);
	}
);

add_action(
	'save_post_' . S26D_SCHOOL_TYPE,
	function ( $post_id, $post ) {
		if ( ! empty( $GLOBALS['s26d_importing'] ) || ! isset( $_POST['s26d_school_nonce'] ) || ! wp_verify_nonce( sanitize_key( $_POST['s26d_school_nonce'] ), 's26d_school_save' ) ) {
			return;
		}
		if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}
		$in = isset( $_POST['s26d'] ) && is_array( $_POST['s26d'] ) ? wp_unslash( $_POST['s26d'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		foreach ( s26d_school_fields() as $key => $f ) {
			$type = $f[1];
			$raw  = isset( $in[ $key ] ) ? (string) $in[ $key ] : '';
			switch ( $type ) {
				case 'url':
					$value = esc_url_raw( trim( $raw ) );
					break;
				case 'image':
					$value = absint( $raw ) ? (string) absint( $raw ) : '';
					break;
				case 'color':
					$value = (string) sanitize_hex_color( $raw );
					break;
				case 'checkbox':
					$value = '' !== $raw ? '1' : '';
					break;
				case 'select':
					$value = isset( s26d_plans()[ $raw ] ) ? $raw : '';
					break;
				default:
					$value = sanitize_text_field( $raw );
			}
			if ( 'abbr' === $key ) {
				$value = strtoupper( preg_replace( '/[^A-Za-z0-9\-]/', '', $value ) );
			}
			if ( 'twitter' === $key || 'instagram' === $key ) {
				$value = ltrim( $value, '@' );
			}
			if ( 'slug' === $key ) {
				if ( s26d_is_saved_school( $post_id ) ) {
					continue; // its saved page's address
				}
				$value = sanitize_title( '' !== $value ? $value : $post->post_title );
				$value = s26d_unique_slug( $value, $post_id );
			}
			if ( 'image' === $type ) {
				$url = isset( $in[ $key . '_url' ] ) ? sanitize_text_field( (string) $in[ $key . '_url' ] ) : '';
				if ( '' === $value && '' !== $url ) {
					update_post_meta( $post_id, '_s26d_' . $key . '_url', $url );
				} else {
					delete_post_meta( $post_id, '_s26d_' . $key . '_url' );
				}
			}
			if ( '' === $value ) {
				delete_post_meta( $post_id, '_s26d_' . $key );
			} else {
				update_post_meta( $post_id, '_s26d_' . $key, $value );
			}
		}
	},
	10,
	2
);

/** A web address no saved page, built-in school or other added school uses. */
function s26d_unique_slug( $slug, $post_id ) {
	if ( '' === $slug ) {
		$slug = 'school-' . $post_id;
	}
	$taken = array_merge( s26d_saved_channel_slugs(), array_keys( s26d_builtin_schools() ) );
	foreach ( get_posts( array( 'post_type' => S26D_SCHOOL_TYPE, 'post_status' => 'any', 'numberposts' => -1, 'exclude' => array( $post_id ), 'fields' => 'ids' ) ) as $other ) {
		$taken[] = s26d_school_meta( $other, 'slug' );
	}
	$base = $slug;
	for ( $i = 2; in_array( $slug, $taken, true ); $i++ ) {
		$slug = $base . '-' . $i;
	}
	return $slug;
}

/* Schools list: logo, web address and abbreviation columns */
add_filter(
	'manage_' . S26D_SCHOOL_TYPE . '_posts_columns',
	function ( $cols ) {
		return array(
			'cb'          => $cols['cb'],
			's26d_logo'   => '',
			'title'       => 'School',
			's26d_slug'   => 'Channel page',
			's26d_abbr'   => 'Abbreviation',
			's26d_users'  => 'Users',
		);
	}
);
add_action(
	'manage_' . S26D_SCHOOL_TYPE . '_posts_custom_column',
	function ( $col, $post_id ) {
		$slug = s26d_school_meta( $post_id, 'slug' );
		if ( 's26d_logo' === $col ) {
			$logo = s26d_school_meta( $post_id, 'logo' );
			$src  = $logo ? wp_get_attachment_image_url( (int) $logo, 'thumbnail' ) : s26d_image_url( s26d_school_meta( $post_id, 'logo_url' ) );
			if ( $src ) {
				echo '<img src="' . esc_url( $src ) . '" alt="" width="40" height="40">';
			}
		} elseif ( 's26d_slug' === $col && $slug ) {
			echo '<a href="' . esc_url( s26d_page_url( 'channel/' . $slug ) ) . '" target="_blank">/channel/' . esc_html( $slug ) . '/ ↗</a>';
		} elseif ( 's26d_abbr' === $col ) {
			echo esc_html( s26d_school_meta( $post_id, 'abbr' ) );
		} elseif ( 's26d_users' === $col && $slug ) {
			$n = count( get_users( array( 'meta_key' => S26D_USER_SCHOOL, 'meta_value' => $slug, 'fields' => 'ID' ) ) ); // phpcs:ignore WordPress.DB.SlowDBQuery
			echo '<a href="' . esc_url( admin_url( 'users.php?s26d_school=' . rawurlencode( $slug ) ) ) . '">' . (int) $n . '</a>';
		}
	},
	10,
	2
);
add_action(
	'admin_head',
	function () {
		echo '<style>.column-s26d_logo{width:48px}.column-s26d_logo img{border-radius:50%;width:40px;height:40px;object-fit:contain;background:#fff}</style>';
	}
);

/* ======================================================================
   Added schools, in the shapes the pages need
   ====================================================================== */

/** Every published added school: key => data. */
function s26d_added_schools() {
	static $cache = null;
	if ( null !== $cache ) {
		return $cache;
	}
	$cache = array();
	$posts = get_posts( array( 'post_type' => S26D_SCHOOL_TYPE, 'post_status' => 'publish', 'numberposts' => -1, 'orderby' => 'title', 'order' => 'ASC' ) );
	foreach ( $posts as $p ) {
		$m    = function ( $k ) use ( $p ) {
			return s26d_school_meta( $p->ID, $k );
		};
		$slug = $m( 'slug' );
		if ( '' === $slug ) {
			continue;
		}
		$img  = function ( $k, $size ) use ( $m ) {
			$id = (int) $m( $k );
			return $id ? (string) wp_get_attachment_image_url( $id, $size ) : s26d_image_url( $m( $k . '_url' ) );
		};
		$hex  = function ( $c ) {
			return ltrim( (string) $c, '#' );
		};
		$cache[ $slug ] = array(
			'post'     => $p->ID,
			'key'      => $slug,
			'slug'     => $slug,
			'name'     => get_the_title( $p ),
			'abbr'     => '' !== $m( 'abbr' ) ? $m( 'abbr' ) : 'S' . $p->ID,
			'logo'     => $img( 'logo', 'medium' ),
			'cover'    => $img( 'cover', 'full' ),
			'colors'   => array( $hex( $m( 'color1' ) ? $m( 'color1' ) : '#f98315' ), $hex( $m( 'color2' ) ? $m( 'color2' ) : '#000000' ) ),
			'url'      => s26d_page_url( 'channel/' . $slug ),
			'website'  => $m( 'website' ),
			'facebook' => $m( 'facebook' ),
			'twitter'  => $m( 'twitter' ),
			'instagram'=> $m( 'instagram' ),
			'youtube'  => $m( 'youtube' ),
			'link'     => array( 'label' => $m( 'link_label' ), 'url' => $m( 'link_url' ) ),
			'streams'  => array(
				array( 'name' => $m( 'stream1_name' ), 'url' => $m( 'stream1_url' ) ),
				array( 'name' => $m( 'stream2_name' ), 'url' => $m( 'stream2_url' ) ),
			),
			'silver'   => '1' === $m( 'silver' ),
			'gold'     => '1' === $m( 'gold' ),
			'striv_id' => $m( 'striv_id' ),
			'saved'    => s26d_is_saved_school( $p->ID ),
			'plan'     => $m( 'plan' ),
			'events'   => s26d_get_events( $p->ID ),
		);
	}
	return $cache;
}

/** For the site's pages (window.STRIV_DEMO_SCHOOLS). */
function s26d_schools_for_pages() {
	$out = array();
	foreach ( s26d_added_schools() as $s ) {
		$links = array();
		foreach ( array(
			'Website'   => $s['website'],
			'Facebook'  => $s['facebook'],
			'Twitter'   => $s['twitter'] ? 'https://twitter.com/' . $s['twitter'] : '',
			'Instagram' => $s['instagram'] ? 'https://instagram.com/' . $s['instagram'] : '',
			'YouTube'   => $s['youtube'] ? 'https://youtube.com/channel/' . $s['youtube'] : '',
		) as $label => $url ) {
			if ( $url ) {
				$links[] = array( 'label' => $label, 'url' => $url );
			}
		}
		if ( $s['link']['url'] ) {
			$links[] = array( 'label' => $s['link']['label'] ? $s['link']['label'] : 'Link', 'url' => $s['link']['url'] );
		}
		$out[] = array(
			'key'     => $s['key'],
			'slug'    => $s['slug'],
			'name'    => $s['name'],
			'abbr'    => $s['abbr'],
			'logo'    => $s['logo'],
			'cover'   => $s['cover'],
			'colors'  => $s['colors'],
			'url'     => $s['url'],
			'links'   => $links,
			'streams' => $s['streams'],
			'saved'   => $s['saved'],
			'events'  => s26d_events_for_page( $s ),
			'sponsors'=> s26d_page_sponsors( $s['post'] ),
		);
	}
	return $out;
}

/** For the dashboard (window.STRIV_SCHOOLS_EXTRA), in the dashboard's own settings shape. */
function s26d_schools_for_dashboard() {
	$out = array();
	foreach ( s26d_added_schools() as $s ) {
		$graphics = array();
		if ( $s['silver'] || 'silver' === $s['plan'] ) {
			$graphics[] = array( 'name' => 'Silver Graphics', 'icon' => '✨', 'url' => 'https://www.dropbox.com/sh/qqge81g5l4lewa1/AAD6ADGimw3FiOLGN5_kJlgNa?dl=0' );
		}
		if ( $s['gold'] || 'gold' === $s['plan'] ) {
			$graphics[] = array( 'name' => 'Gold Graphics', 'icon' => '🏆', 'url' => 'https://www.dropbox.com/scl/fo/s9homg5qbql3p3wndagvs/h?rlkey=forv81tsrsjl1eqp2qc4i0rcb&dl=0' );
		}
		$streams = array();
		foreach ( $s['streams'] as $st ) {
			if ( $st['name'] || $st['url'] ) {
				// The stream's ID is the last part of a Dacast player address
				$id        = preg_match( '#/([0-9a-f]{8}-[0-9a-f\-]{27,})(?:[?/]|$)#i', (string) $st['url'], $mm ) ? $mm[1] : '';
				$streams[] = array( 'id' => $id, 'name' => $st['name'] );
			}
		}
		$out[ $s['key'] ] = array(
			'name'          => $s['name'],
			'abbr'          => $s['abbr'],
			'postId'        => $s['striv_id'],
			'slug'          => $s['slug'],
			'channelUrl'    => $s['url'],
			'avatar'        => $s['logo'],
			'cover'         => $s['cover'],
			'website'       => $s['website'],
			'twitter'       => $s['twitter'],
			'youtube'       => $s['youtube'],
			'packageId'     => '',
			'dacastChannel' => '',
			'streams'       => $streams,
			'events'        => s26d_events_for_dashboard( $s ),
			'link'          => $s['link'],
			'scoreboard'    => function_exists( 's26d_sb_controller_url' ) ? s26d_sb_controller_url( $s['key'] ) : '',
			'overlay'       => function_exists( 's26d_sb_viewer_url' ) ? s26d_sb_viewer_url( $s['key'] ) : '',
			'graphics'      => $graphics,
			'colors'        => $s['colors'],
			'account'       => array(
				'channel' => $s['name'],
				'address' => $s['url'],
				'plan'    => isset( s26d_plans()[ $s['plan'] ] ) && $s['plan'] ? s26d_plans()[ $s['plan'] ] : '',
				'users'   => array_map(
					function ( $u ) {
						return array( 'name' => $u->display_name, 'email' => $u->user_email );
					},
					s26d_school_users( $s['key'] )
				),
			),
		);
	}
	return $out;
}

/** Every school in the demo: key => name (built-in ones first). */
function s26d_all_schools() {
	$all = s26d_builtin_schools();
	foreach ( s26d_added_schools() as $key => $s ) {
		$all[ $key ] = $s['name'];
	}
	return $all;
}

/* ======================================================================
   School logins (WordPress Users)
   ====================================================================== */

/** Every school a user can manage (one user-meta row per school). */
function s26d_user_schools( $user_id ) {
	$all  = s26d_all_schools();
	$keys = array_unique( array_map( 'strval', (array) get_user_meta( $user_id, S26D_USER_SCHOOL, false ) ) );
	return array_values(
		array_filter(
			$keys,
			function ( $k ) use ( $all ) {
				return isset( $all[ $k ] );
			}
		)
	);
}

/** Their first school ('' if none). */
function s26d_user_school( $user_id ) {
	$keys = s26d_user_schools( $user_id );
	return $keys ? $keys[0] : '';
}

function s26d_add_user_school( $user_id, $key ) {
	if ( ! in_array( $key, (array) get_user_meta( $user_id, S26D_USER_SCHOOL, false ), true ) ) {
		add_user_meta( $user_id, S26D_USER_SCHOOL, $key );
	}
}

function s26d_school_field( $user = null ) {
	if ( ! current_user_can( 'edit_users' ) ) {
		return;
	}
	$current = ( $user && isset( $user->ID ) ) ? s26d_user_schools( $user->ID ) : array();
	$all     = s26d_all_schools();
	asort( $all );
	?>
	<h2>Striv schools</h2>
	<table class="form-table" role="presentation">
		<tr>
			<th>Schools</th>
			<td>
				<input type="hidden" name="s26d_user_schools_sent" value="1">
				<div style="max-height:260px;overflow:auto;border:1px solid #c3c4c7;border-radius:4px;padding:8px 12px;max-width:420px;background:#fff">
					<?php foreach ( $all as $key => $name ) : ?>
						<label style="display:block;margin:4px 0"><input type="checkbox" name="s26d_user_schools[]" value="<?php echo esc_attr( $key ); ?>" <?php checked( in_array( $key, $current, true ) ); ?>> <?php echo esc_html( $name ); ?></label>
					<?php endforeach; ?>
				</div>
				<p class="description">Tick every school this person manages. With more than one, they switch between them with the school menu at the top of the dashboard. Use the role "School staff" for school users.</p>
			</td>
		</tr>
	</table>
	<?php
}
add_action( 'show_user_profile', 's26d_school_field' );
add_action( 'edit_user_profile', 's26d_school_field' );
add_action( 'user_new_form', 's26d_school_field' );

function s26d_save_user_school( $user_id ) {
	if ( ! current_user_can( 'edit_users' ) || empty( $_POST['s26d_user_schools_sent'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification -- WordPress checks the user form's nonce
		return;
	}
	$keys = isset( $_POST['s26d_user_schools'] ) ? array_map( 'sanitize_title', (array) wp_unslash( $_POST['s26d_user_schools'] ) ) : array(); // phpcs:ignore WordPress.Security.NonceVerification
	delete_user_meta( $user_id, S26D_USER_SCHOOL );
	foreach ( array_unique( $keys ) as $key ) {
		if ( isset( s26d_all_schools()[ $key ] ) ) {
			add_user_meta( $user_id, S26D_USER_SCHOOL, $key );
		}
	}
}
add_action( 'personal_options_update', 's26d_save_user_school' );
add_action( 'edit_user_profile_update', 's26d_save_user_school' );
add_action( 'user_register', 's26d_save_user_school' );

/* Users list: a School column, and ?s26d_school=<key> to filter by school */
add_filter(
	'manage_users_columns',
	function ( $cols ) {
		$cols['s26d_school'] = 'School';
		return $cols;
	}
);
add_filter(
	'manage_users_custom_column',
	function ( $out, $col, $user_id ) {
		if ( 's26d_school' !== $col ) {
			return $out;
		}
		$all   = s26d_all_schools();
		$names = array_map(
			function ( $k ) use ( $all ) {
				return $all[ $k ];
			},
			s26d_user_schools( $user_id )
		);
		return $names ? esc_html( implode( ', ', $names ) ) : '&mdash;';
	},
	10,
	3
);
add_action(
	'pre_get_users',
	function ( $q ) {
		if ( is_admin() && isset( $_GET['s26d_school'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
			$q->set( 'meta_key', S26D_USER_SCHOOL );
			$q->set( 'meta_value', sanitize_title( wp_unslash( $_GET['s26d_school'] ) ) ); // phpcs:ignore WordPress.Security.NonceVerification
		}
	}
);

/** Is this a school user (not someone who manages the site)? */
function s26d_is_school_user( $user = null ) {
	$user = $user ? $user : wp_get_current_user();
	return $user && $user->exists() && ! user_can( $user, 'edit_posts' );
}

/* After signing in, school users go to their dashboard */
add_filter(
	'login_redirect',
	function ( $to, $requested, $user ) {
		if ( $user instanceof WP_User && s26d_is_school_user( $user ) ) {
			return s26d_page_url( 'dashboard' );
		}
		return $to;
	},
	10,
	3
);

/* School users stay out of the WordPress admin (they can still change their password) */
add_action(
	'admin_init',
	function () {
		if ( wp_doing_ajax() || ! s26d_is_school_user() ) {
			return;
		}
		global $pagenow;
		if ( in_array( $pagenow, array( 'profile.php', 'admin-post.php' ), true ) ) {
			return;
		}
		wp_safe_redirect( s26d_page_url( 'dashboard' ) );
		exit;
	}
);
add_filter(
	'show_admin_bar',
	function ( $show ) {
		return s26d_is_school_user() ? false : $show;
	}
);

/** Simple page for a signed-in user with no school. */
function s26d_no_school_page() {
	return '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>No school yet · Striv</title>'
		. '<body style="font:16px/1.5 Inter,system-ui,sans-serif;max-width:520px;margin:15vh auto;padding:0 16px;color:#16161f;background:#f4f5f8">'
		. '<h1 style="font-size:26px">Your account isn\'t linked to a school yet</h1>'
		. '<p>Ask Striv to pick your school on your account. Then sign in again to see your school\'s dashboard.</p>'
		. '<p><a href="' . esc_url( wp_logout_url( home_url( '/' ) ) ) . '">Log out</a> &nbsp;·&nbsp; <a href="' . esc_url( home_url( '/' ) ) . '">Home page</a></p></body>';
}

/* ======================================================================
   The 25 schools with saved channel pages, imported into Schools
   (demo/saved-schools.json, made by build-wordpress.py). Each is imported
   once; edits and deletions are kept.
   ====================================================================== */

function s26d_is_saved_school( $post_id ) {
	return '1' === get_post_meta( $post_id, '_s26d_saved', true );
}

/** An image address from WordPress or the saved site: full address, or a path in the saved site. */
function s26d_image_url( $src ) {
	$src = (string) $src;
	if ( '' === $src || preg_match( '#^https?://#i', $src ) ) {
		return $src;
	}
	$src = ltrim( $src, '/' );
	return is_file( s26d_site_dir() . $src ) ? s26d_site_uri() . $src : 'https://striv.tv/' . $src;
}

function s26d_import_saved_schools() {
	$file = get_template_directory() . '/demo/saved-schools.json';
	if ( ! is_readable( $file ) ) {
		return;
	}
	$schools = json_decode( (string) file_get_contents( $file ), true );
	if ( ! is_array( $schools ) ) {
		return;
	}
	// One import at a time: two admin pages opening together could otherwise both import
	if ( ! add_option( 's26d_import_lock', time(), '', false ) ) {   // only one page can add it
		if ( time() - (int) get_option( 's26d_import_lock' ) < 60 ) {
			return;                                                    // another page is importing
		}
		update_option( 's26d_import_lock', time(), false );           // an old, stuck lock
	}
	$done = (array) get_option( 's26d_imported', array() );
	$GLOBALS['s26d_importing'] = true; // so the school form's save step stays out of it
	foreach ( $schools as $sc ) {
		$slug = isset( $sc['slug'] ) ? sanitize_title( $sc['slug'] ) : '';
		if ( '' === $slug || in_array( $slug, $done, true ) ) {
			continue;
		}
		$post_id = wp_insert_post(
			array(
				'post_type'   => S26D_SCHOOL_TYPE,
				'post_status' => 'publish',
				'post_title'  => sanitize_text_field( $sc['name'] ),
			),
			true
		);
		if ( is_wp_error( $post_id ) ) {
			continue;
		}
		$meta = array(
			'saved'     => ( ! isset( $sc['saved'] ) || $sc['saved'] ) ? '1' : '',
			'plan'      => isset( $sc['plan'] ) ? $sc['plan'] : '',
			'silver'    => ! empty( $sc['silver'] ) ? '1' : '',
			'slug'      => $slug,
			'abbr'      => $sc['abbr'],
			'logo_url'  => $sc['logo'],
			'cover_url' => $sc['cover'],
			'color1'    => sanitize_hex_color( $sc['color1'] ),
			'color2'    => sanitize_hex_color( $sc['color2'] ),
			'website'   => esc_url_raw( $sc['website'] ),
			'facebook'  => esc_url_raw( $sc['facebook'] ),
			'twitter'   => $sc['twitter'],
			'instagram' => $sc['instagram'],
			'youtube'   => $sc['youtube'],
			'striv_id'  => $sc['striv_id'],
		);
		foreach ( array_values( (array) $sc['streams'] ) as $i => $st ) {
			if ( $i < 2 ) {
				$meta[ 'stream' . ( $i + 1 ) . '_name' ] = $st['name'];
				$meta[ 'stream' . ( $i + 1 ) . '_url' ]  = 'https://iframe.dacast.com/live/8d3ed580ad79a4cd55db82be8f2988e0/' . $st['id'];
			}
		}
		foreach ( $meta as $k => $v ) {
			if ( '' !== (string) $v ) {
				update_post_meta( $post_id, '_s26d_' . $k, sanitize_text_field( (string) $v ) );
			}
		}
		if ( ! empty( $sc['sponsors'] ) && function_exists( 's26d_save_school_sponsors' ) ) {
			s26d_save_school_sponsors( $post_id, s26d_clean_sponsors( $sc['sponsors'] ) );
		}
		$done[] = $slug;
	}
	$GLOBALS['s26d_importing'] = false;
	update_option( 's26d_imported', $done, false );
	delete_option( 's26d_import_lock' );
}

/**
 * Doubles made by an earlier import (same web address, imported twice): keep the
 * first one, move the others to the Trash (Schools -> Trash can restore them).
 */
function s26d_remove_import_doubles() {
	$GLOBALS['s26d_importing'] = true; // trashing saves the post; keep the school forms out of it
	$seen  = array();
	$posts = get_posts( array( 'post_type' => S26D_SCHOOL_TYPE, 'post_status' => array( 'publish', 'draft', 'pending', 'private' ), 'numberposts' => -1, 'orderby' => 'ID', 'order' => 'ASC' ) );
	foreach ( $posts as $p ) {
		$slug = s26d_school_meta( $p->ID, 'slug' );
		if ( '' === $slug ) {
			continue;
		}
		if ( isset( $seen[ $slug ] ) ) {
			wp_trash_post( $p->ID );
		} else {
			$seen[ $slug ] = $p->ID;
		}
	}
	$GLOBALS['s26d_importing'] = false;
}

/* Import when an admin opens WordPress (only new ones each time) */
add_action(
	'admin_init',
	function () {
		if ( current_user_can( 'edit_pages' ) && ! wp_doing_ajax() ) {
			s26d_import_saved_schools();
			if ( ! get_option( 's26d_doubles_removed' ) ) {
				s26d_remove_import_doubles();
				update_option( 's26d_doubles_removed', 1, false );
			}
		}
	}
);

/* ======================================================================
   Plans, events and scores, and the people with access to a school
   ====================================================================== */

function s26d_plans() {
	return array( '' => '— Not set —', 'bronze' => 'Bronze', 'silver' => 'Silver', 'gold' => 'Gold' );
}

/** The school (post) for a key, or 0. */
function s26d_school_post_id( $key ) {
	$all = s26d_added_schools();
	return isset( $all[ $key ] ) ? (int) $all[ $key ]['post'] : 0;
}

/** Users linked to a school. */
function s26d_school_users( $key ) {
	return get_users( array( 'meta_key' => S26D_USER_SCHOOL, 'meta_value' => $key, 'orderby' => 'display_name' ) ); // phpcs:ignore WordPress.DB.SlowDBQuery
}

/** Events saved on a school: [{id, title, gender, activity, level, home{name,abbr}, away{name,abbr}, date, time, stream, home_game, score}] */
function s26d_get_events( $post_id ) {
	$ev = json_decode( (string) get_post_meta( $post_id, '_s26d_events', true ), true );
	return is_array( $ev ) ? $ev : array();
}

function s26d_save_events( $post_id, $events ) {
	usort(
		$events,
		function ( $a, $b ) {
			return strcmp( $a['date'] . ' ' . $a['time'], $b['date'] . ' ' . $b['time'] );
		}
	);
	update_post_meta( $post_id, '_s26d_events', wp_slash( wp_json_encode( array_values( $events ) ) ) );
}

function s26d_time_label( $hm ) {
	$t = DateTime::createFromFormat( 'H:i', (string) $hm );
	return $t ? $t->format( 'g:i A' ) : (string) $hm;
}

function s26d_team_logo( $abbr, $s ) {
	if ( $abbr && $abbr === $s['abbr'] && $s['logo'] ) {
		return $s['logo'];
	}
	$own = function_exists( 's26d_team_logos' ) ? s26d_team_logos() : array(); // Other teams and WordPress schools
	if ( $abbr && isset( $own[ strtoupper( $abbr ) ] ) ) {
		return $own[ strtoupper( $abbr ) ];
	}
	return $abbr ? 'https://striv.tv/wp-content/uploads/school-logos/Logo-' . rawurlencode( $abbr ) . '.png' : '';
}

/** For the dashboard (SCHOOL.events). */
function s26d_events_for_dashboard( $s ) {
	$today = current_time( 'Y-m-d' );
	$out   = array();
	foreach ( $s['events'] as $e ) {
		$meta  = trim( ( 'Both' === $e['gender'] ? '' : $e['gender'] . ' ' ) . $e['activity'] ) . ' · ' . $e['level'] . ' · ' . ( $e['home_game'] ? 'Home' : 'Away' ) . ( $e['stream'] ? ' · Streaming' : '' );
		$out[] = array(
			'id'       => $e['id'],
			'title'    => $e['title'],
			'date'     => $e['date'],
			'time'     => s26d_time_label( $e['time'] ),
			'meta'     => $meta,
			'upcoming' => $e['date'] >= $today,
			'score'    => isset( $e['score'] ) ? $e['score'] : null,
		);
	}
	return $out;
}

/** For the site's pages: upcoming events (next six weeks) and scores. */
function s26d_events_for_page( $s ) {
	$today = current_time( 'Y-m-d' );
	$until = gmdate( 'Y-m-d', strtotime( $today . ' +42 days' ) );
	$out   = array();
	foreach ( $s['events'] as $e ) {
		$has_score = ! empty( $e['score'] );
		if ( ! $has_score && ( $e['date'] < $today || $e['date'] > $until ) ) {
			continue;
		}
		$out[] = array(
			'date'     => $e['date'],
			'time'     => s26d_time_label( $e['time'] ),
			'sort'     => $e['date'] . ' ' . $e['time'],
			'activity' => $e['activity'],
			'gender'   => 'Both' === $e['gender'] ? '' : $e['gender'],
			'home'     => array( 'name' => $e['home']['name'], 'abbr' => $e['home']['abbr'], 'logo' => s26d_team_logo( $e['home']['abbr'], $s ) ),
			'away'     => array( 'name' => $e['away']['name'], 'abbr' => $e['away']['abbr'], 'logo' => s26d_team_logo( $e['away']['abbr'], $s ) ),
			'score'    => $has_score ? $e['score'] : null,
		);
	}
	return $out;
}

/* ---------- School edit screen: People with access ---------- */
add_action(
	'add_meta_boxes_' . S26D_SCHOOL_TYPE,
	function () {
		if ( current_user_can( 'create_users' ) ) {
			add_meta_box( 's26d-people', 'People with access', 's26d_people_box', S26D_SCHOOL_TYPE, 'normal', 'default' );
		}
	}
);

function s26d_people_box( $post ) {
	$key = s26d_school_meta( $post->ID, 'slug' );
	wp_nonce_field( 's26d_people_save', 's26d_people_nonce' );
	if ( ! $key || 'publish' !== $post->post_status ) {
		echo '<p>Publish the school first, then add people here.</p>';
		return;
	}
	$users = s26d_school_users( $key );
	echo '<p>These people can sign in at <code>/dashboard/</code> and manage this school\'s dashboard. They show in Account Details.</p>';
	if ( $users ) {
		echo '<table class="widefat striped" style="max-width:760px"><thead><tr><th>Name</th><th>Email</th><th>Remove access</th></tr></thead><tbody>';
		foreach ( $users as $u ) {
			echo '<tr><td><a href="' . esc_url( get_edit_user_link( $u->ID ) ) . '">' . esc_html( $u->display_name ) . '</a></td><td>' . esc_html( $u->user_email ) . '</td>'
				. '<td><label><input type="checkbox" name="s26d_people_remove[]" value="' . (int) $u->ID . '"> Remove</label></td></tr>';
		}
		echo '</tbody></table>';
	} else {
		echo '<p><em>No one yet.</em></p>';
	}
	?>
	<h4 style="margin:18px 0 6px">Add a person</h4>
	<p>
		<input type="text" name="s26d_people_new[name]" placeholder="Name" class="regular-text" style="max-width:220px">
		<input type="email" name="s26d_people_new[email]" placeholder="Email" class="regular-text" style="max-width:260px">
		<input type="text" name="s26d_people_new[pass]" placeholder="Password (optional)" class="regular-text" style="max-width:220px" autocomplete="new-password">
	</p>
	<p class="description">Click <strong>Update</strong> to add them. Leave the password empty to email them a link to set their own. If the email already has an account, this school is added to the schools they already have.</p>
	<?php
}

add_action(
	'save_post_' . S26D_SCHOOL_TYPE,
	function ( $post_id ) {
		if ( ! empty( $GLOBALS['s26d_importing'] ) || ! isset( $_POST['s26d_people_nonce'] ) || ! wp_verify_nonce( sanitize_key( $_POST['s26d_people_nonce'] ), 's26d_people_save' ) ) {
			return;
		}
		if ( ! current_user_can( 'create_users' ) || ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) ) {
			return;
		}
		$key = s26d_school_meta( $post_id, 'slug' );
		if ( ! $key ) {
			return;
		}
		// Remove access (the account itself stays)
		foreach ( (array) ( isset( $_POST['s26d_people_remove'] ) ? wp_unslash( $_POST['s26d_people_remove'] ) : array() ) as $uid ) { // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
			$uid = absint( $uid );
			if ( $uid ) {
				delete_user_meta( $uid, S26D_USER_SCHOOL, $key ); // their other schools stay
			}
		}
		// Add a person
		$new   = isset( $_POST['s26d_people_new'] ) && is_array( $_POST['s26d_people_new'] ) ? wp_unslash( $_POST['s26d_people_new'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		$email = isset( $new['email'] ) ? sanitize_email( $new['email'] ) : '';
		if ( ! $email ) {
			return;
		}
		$name = isset( $new['name'] ) ? sanitize_text_field( $new['name'] ) : '';
		$pass = isset( $new['pass'] ) ? (string) $new['pass'] : '';
		$user = get_user_by( 'email', $email );
		if ( $user ) {
			if ( ! user_can( $user, 'edit_posts' ) ) {
				s26d_add_user_school( $user->ID, $key ); // added to any schools they already have
			}
			return;
		}
		$uid = wp_insert_user(
			array(
				'user_login'   => $email,
				'user_email'   => $email,
				'user_pass'    => '' !== $pass ? $pass : wp_generate_password( 20 ),
				'display_name' => $name ? $name : $email,
				'first_name'   => $name,
				'role'         => S26D_ROLE,
			)
		);
		if ( is_wp_error( $uid ) ) {
			set_transient( 's26d_people_error_' . get_current_user_id(), $uid->get_error_message(), 60 );
			return;
		}
		s26d_add_user_school( $uid, $key );
		if ( '' === $pass ) {
			wp_new_user_notification( $uid, null, 'user' ); // email with a set-your-password link
		}
	},
	20
);

add_action(
	'admin_notices',
	function () {
		$msg = get_transient( 's26d_people_error_' . get_current_user_id() );
		if ( $msg ) {
			delete_transient( 's26d_people_error_' . get_current_user_id() );
			echo '<div class="notice notice-error"><p>Couldn\'t add that person: ' . esc_html( wp_strip_all_tags( $msg ) ) . '</p></div>';
		}
	}
);
