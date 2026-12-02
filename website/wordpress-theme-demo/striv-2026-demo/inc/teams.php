<?php
/**
 * Striv 2026 Demo: Schools -> Other teams.
 *
 * Teams that aren't Striv schools (usually opponents), each with a name,
 * abbreviation, logo and colors. They are NOT on the Schools page or the home
 * search and get no channel page or dashboard, but they are in:
 *   - the scoreboard's team list (with their colors and logo)
 *   - the dashboard's team picker when scheduling a game
 *   - the schedule (home "Coming up", Schedule page, school pages) with their logo
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const S26D_TEAM_TYPE = 's26d_team';

add_action(
	'init',
	function () {
		register_post_type(
			S26D_TEAM_TYPE,
			array(
				'labels'          => array(
					'name'          => 'Other teams',
					'singular_name' => 'Team',
					'add_new'       => 'Add Team',
					'add_new_item'  => 'Add Team',
					'edit_item'     => 'Edit Team',
					'search_items'  => 'Search Teams',
					'not_found'     => 'No other teams yet.',
					'all_items'     => 'Other teams',
					'menu_name'     => 'Other teams',
				),
				'public'          => false,
				'show_ui'         => true,
				'show_in_menu'    => 'edit.php?post_type=' . S26D_SCHOOL_TYPE, // under Schools
				'show_in_rest'    => false,
				'supports'        => array( 'title' ),
				'capability_type' => 'page',
				'map_meta_cap'    => true,
			)
		);
	},
	11
);

add_filter(
	'enter_title_here',
	function ( $text, $post ) {
		return S26D_TEAM_TYPE === $post->post_type ? 'Team name, e.g. Seward Bluejays' : $text;
	},
	10,
	2
);

function s26d_team_meta( $post_id, $field ) {
	return (string) get_post_meta( $post_id, '_s26d_' . $field, true );
}

/* ---------- The team's details ---------- */
add_action(
	'add_meta_boxes_' . S26D_TEAM_TYPE,
	function () {
		add_meta_box( 's26d-team', 'Team details', 's26d_team_box', S26D_TEAM_TYPE, 'normal', 'high' );
	}
);

function s26d_team_box( $post ) {
	wp_nonce_field( 's26d_team_save', 's26d_team_nonce' );
	$logo = (int) s26d_team_meta( $post->ID, 'logo' );
	$url  = s26d_team_meta( $post->ID, 'logo_url' );
	$src  = $logo ? (string) wp_get_attachment_image_url( $logo, 'medium' ) : $url;
	$c1   = s26d_team_meta( $post->ID, 'color1' );
	$c2   = s26d_team_meta( $post->ID, 'color2' );
	?>
	<p class="description">For opponents and other teams that aren't Striv schools. They show in the scoreboard and when scheduling games, but not on the Schools page.</p>
	<table class="form-table" role="presentation">
		<tr><th><label for="s26d-team-abbr">Abbreviation</label></th><td>
			<input type="text" id="s26d-team-abbr" name="s26d_team[abbr]" value="<?php echo esc_attr( s26d_team_meta( $post->ID, 'abbr' ) ); ?>" class="regular-text" style="max-width:140px" required>
			<p class="description">Short code like SEW or WAH. If it matches a team already on Striv's list, your logo and colors replace that team's.</p></td></tr>
		<tr><th>Logo</th><td>
			<div class="s26d-image" style="display:flex;align-items:center;gap:12px">
				<img src="<?php echo esc_url( $src ); ?>" alt="" style="max-width:90px;max-height:90px;border-radius:6px;background:#f0f0f1;<?php echo $src ? '' : 'display:none;'; ?>">
				<input type="hidden" name="s26d_team[logo]" value="<?php echo esc_attr( $logo ? (string) $logo : '' ); ?>">
				<input type="hidden" class="s26d-url" name="s26d_team[logo_url]" value="<?php echo esc_attr( $url ); ?>">
				<button type="button" class="button s26d-pick"><?php echo $src ? 'Change image' : 'Choose image'; ?></button>
				<button type="button" class="button-link s26d-clear"<?php echo $src ? '' : ' style="display:none"'; ?>>Remove</button>
			</div>
			<p class="description">Square works best (at least 260 &times; 260).</p></td></tr>
		<tr><th><label for="s26d-team-c1">Team color</label></th><td><input type="color" id="s26d-team-c1" name="s26d_team[color1]" value="<?php echo esc_attr( $c1 ? $c1 : '#1d3fbb' ); ?>"></td></tr>
		<tr><th><label for="s26d-team-c2">Second color</label></th><td><input type="color" id="s26d-team-c2" name="s26d_team[color2]" value="<?php echo esc_attr( $c2 ? $c2 : '#ffffff' ); ?>">
			<p class="description">Used if the first color is white or very light.</p></td></tr>
	</table>
	<?php
}

add_action(
	'admin_enqueue_scripts',
	function ( $hook ) {
		$screen = get_current_screen();
		if ( ! $screen || S26D_TEAM_TYPE !== $screen->post_type || ! in_array( $hook, array( 'post.php', 'post-new.php' ), true ) ) {
			return;
		}
		wp_enqueue_media();
		wp_add_inline_script(
			'media-editor',
			'jQuery(function($){'
			. '$(document).on("click",".s26d-pick",function(e){e.preventDefault();var box=$(this).closest(".s26d-image");'
			. 'var f=wp.media({title:"Choose the team logo",button:{text:"Use this image"},library:{type:"image"},multiple:false});'
			. 'f.on("select",function(){var a=f.state().get("selection").first().toJSON();var url=(a.sizes&&a.sizes.medium)?a.sizes.medium.url:a.url;'
			. 'box.find("input:not(.s26d-url)").val(a.id);box.find(".s26d-url").val("");box.find("img").attr("src",url).show();box.find(".s26d-pick").text("Change image");box.find(".s26d-clear").show();});f.open();});'
			. '$(document).on("click",".s26d-clear",function(e){e.preventDefault();var box=$(this).closest(".s26d-image");'
			. 'box.find("input").val("");box.find("img").hide();box.find(".s26d-pick").text("Choose image");$(this).hide();});'
			. '});'
		);
	}
);

add_action(
	'save_post_' . S26D_TEAM_TYPE,
	function ( $post_id ) {
		if ( ! isset( $_POST['s26d_team_nonce'] ) || ! wp_verify_nonce( sanitize_key( $_POST['s26d_team_nonce'] ), 's26d_team_save' ) ) {
			return;
		}
		if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}
		$in   = isset( $_POST['s26d_team'] ) && is_array( $_POST['s26d_team'] ) ? wp_unslash( $_POST['s26d_team'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		$vals = array(
			'abbr'   => strtoupper( preg_replace( '/[^A-Za-z0-9\-]/', '', isset( $in['abbr'] ) ? (string) $in['abbr'] : '' ) ),
			'logo'   => isset( $in['logo'] ) && absint( $in['logo'] ) ? (string) absint( $in['logo'] ) : '',
			'color1' => (string) sanitize_hex_color( isset( $in['color1'] ) ? $in['color1'] : '' ),
			'color2' => (string) sanitize_hex_color( isset( $in['color2'] ) ? $in['color2'] : '' ),
		);
		$vals['logo_url'] = '' === $vals['logo'] && ! empty( $in['logo_url'] ) ? esc_url_raw( (string) $in['logo_url'] ) : '';
		foreach ( $vals as $k => $v ) {
			if ( '' === $v ) {
				delete_post_meta( $post_id, '_s26d_' . $k );
			} else {
				update_post_meta( $post_id, '_s26d_' . $k, $v );
			}
		}
		delete_transient( 's26d_teams' );
	}
);

/* The saved list of teams is rebuilt after any team is trashed, restored or deleted */
foreach ( array( 'trashed_post', 'untrashed_post', 'deleted_post' ) as $s26d_hook ) {
	add_action(
		$s26d_hook,
		function ( $post_id ) {
			if ( S26D_TEAM_TYPE === get_post_type( $post_id ) ) {
				delete_transient( 's26d_teams' );
			}
		}
	);
}

/* Other teams list: logo and abbreviation columns */
add_filter(
	'manage_' . S26D_TEAM_TYPE . '_posts_columns',
	function ( $cols ) {
		return array( 'cb' => $cols['cb'], 's26d_logo' => '', 'title' => 'Team', 's26d_abbr' => 'Abbreviation' );
	}
);
add_action(
	'manage_' . S26D_TEAM_TYPE . '_posts_custom_column',
	function ( $col, $post_id ) {
		if ( 's26d_logo' === $col ) {
			$logo = (int) s26d_team_meta( $post_id, 'logo' );
			$src  = $logo ? (string) wp_get_attachment_image_url( $logo, 'thumbnail' ) : s26d_team_meta( $post_id, 'logo_url' );
			if ( $src ) {
				echo '<img src="' . esc_url( $src ) . '" alt="" width="40" height="40" style="object-fit:contain">';
			}
		} elseif ( 's26d_abbr' === $col ) {
			echo esc_html( s26d_team_meta( $post_id, 'abbr' ) );
		}
	},
	10,
	2
);

/* ======================================================================
   Teams for the scoreboard, the dashboard and the schedule
   ====================================================================== */

/** What a team looks like now (to tell whether it was changed after the import). */
function s26d_team_fingerprint( $post_id ) {
	$parts = array( get_the_title( $post_id ) );
	foreach ( array( 'abbr', 'logo', 'logo_url', 'color1', 'color2' ) as $k ) {
		$parts[] = strtolower( s26d_team_meta( $post_id, $k ) );
	}
	return md5( implode( '|', $parts ) );
}

/**
 * Other teams: [{name, abbr, logo, colors[2] (hex, no #), changed}].
 * By default only teams that differ from Striv's built-in list (added by you, or
 * imported and then edited): the scoreboard and dashboard already have the rest.
 */
function s26d_other_teams( $changed_only = true ) {
	static $all = null;
	if ( null === $all ) {
		$all = get_transient( 's26d_teams' );
		if ( ! is_array( $all ) ) {
			$all = array();
			$ids = get_posts( array( 'post_type' => S26D_TEAM_TYPE, 'post_status' => 'publish', 'numberposts' => -1, 'orderby' => 'title', 'order' => 'ASC', 'fields' => 'ids' ) );
			update_meta_cache( 'post', $ids );
			foreach ( $ids as $id ) {
				$abbr = s26d_team_meta( $id, 'abbr' );
				if ( '' === $abbr ) {
					continue;
				}
				$logo  = (int) s26d_team_meta( $id, 'logo' );
				$c1    = s26d_team_meta( $id, 'color1' );
				$c2    = s26d_team_meta( $id, 'color2' );
				$orig  = s26d_team_meta( $id, 'orig' );
				$all[] = array(
					'name'    => get_the_title( $id ),
					'abbr'    => $abbr,
					'logo'    => $logo ? (string) wp_get_attachment_image_url( $logo, 'medium' ) : s26d_team_meta( $id, 'logo_url' ),
					'colors'  => array( ltrim( $c1 ? $c1 : '#1d3fbb', '#' ), ltrim( $c2 ? $c2 : ( $c1 ? $c1 : '#ffffff' ), '#' ) ),
					'saved'   => false,
					'team'    => true,
					'changed' => '' === $orig || s26d_team_fingerprint( $id ) !== $orig,
				);
			}
			set_transient( 's26d_teams', $all, DAY_IN_SECONDS );
		}
	}
	if ( ! $changed_only ) {
		return $all;
	}
	return array_values(
		array_filter(
			$all,
			function ( $t ) {
				return $t['changed'];
			}
		)
	);
}

/** Schools added in WordPress plus other teams (for team lists and colors). */
function s26d_all_teams() {
	$out = array();
	foreach ( s26d_added_schools() as $s ) {
		if ( $s['abbr'] ) {
			$out[] = array( 'name' => $s['name'], 'abbr' => $s['abbr'], 'logo' => $s['logo'], 'colors' => $s['colors'], 'saved' => $s['saved'], 'team' => false );
		}
	}
	return array_merge( $out, s26d_other_teams() );
}

/** Abbreviation => logo, for teams whose logo isn't on striv.tv's logo list. */
function s26d_team_logos() {
	static $map = null;
	if ( null === $map ) {
		$map = array();
		foreach ( s26d_all_teams() as $t ) {
			if ( $t['logo'] && ( $t['team'] || ! $t['saved'] ) ) {
				$map[ strtoupper( $t['abbr'] ) ] = $t['logo'];
			}
		}
	}
	return $map;
}

/* ======================================================================
   Import Striv's built-in team list (demo/teams.json, made by
   build-wordpress.py) into Other teams, once. Your Striv schools are left
   out (they're under Schools). Edits and deletions are kept.
   ====================================================================== */

function s26d_import_teams() {
	$file = get_template_directory() . '/demo/teams.json';
	if ( get_option( 's26d_teams_imported' ) || ! is_readable( $file ) ) {
		return;
	}
	if ( ! add_option( 's26d_teams_lock', time(), '', false ) ) {
		if ( time() - (int) get_option( 's26d_teams_lock' ) < 300 ) {
			return; // another page is importing
		}
		update_option( 's26d_teams_lock', time(), false );
	}
	$teams = json_decode( (string) file_get_contents( $file ), true );
	if ( ! is_array( $teams ) ) {
		delete_option( 's26d_teams_lock' );
		return;
	}
	if ( function_exists( 'set_time_limit' ) ) {
		@set_time_limit( 300 ); // phpcs:ignore WordPress.PHP.NoSilencedErrors
	}
	wp_suspend_cache_invalidation( true );
	$have = array();
	foreach ( get_posts( array( 'post_type' => S26D_TEAM_TYPE, 'post_status' => 'any', 'numberposts' => -1, 'fields' => 'ids' ) ) as $id ) {
		$have[ strtoupper( s26d_team_meta( $id, 'abbr' ) ) ] = true;
	}
	foreach ( $teams as $t ) {
		$abbr = isset( $t['abbr'] ) ? strtoupper( preg_replace( '/[^A-Za-z0-9\-]/', '', $t['abbr'] ) ) : '';
		if ( '' === $abbr || isset( $have[ $abbr ] ) || s26d_school_post_id( strtolower( $abbr ) ) ) {
			continue;
		}
		$id = wp_insert_post( array( 'post_type' => S26D_TEAM_TYPE, 'post_status' => 'publish', 'post_title' => sanitize_text_field( $t['name'] ) ), true );
		if ( is_wp_error( $id ) ) {
			continue;
		}
		update_post_meta( $id, '_s26d_abbr', $abbr );
		update_post_meta( $id, '_s26d_logo_url', esc_url_raw( $t['logo'] ) );
		update_post_meta( $id, '_s26d_color1', (string) sanitize_hex_color( $t['color1'] ) );
		update_post_meta( $id, '_s26d_color2', (string) sanitize_hex_color( $t['color2'] ) );
		update_post_meta( $id, '_s26d_orig', s26d_team_fingerprint( $id ) ); // unchanged until you edit it
		$have[ $abbr ] = true;
	}
	wp_suspend_cache_invalidation( false );
	update_option( 's26d_teams_imported', 1, false );
	delete_option( 's26d_teams_lock' );
	delete_transient( 's26d_teams' );
}

/* When an admin opens WordPress (after the schools are imported) */
add_action(
	'admin_init',
	function () {
		if ( current_user_can( 'edit_pages' ) && ! wp_doing_ajax() ) {
			s26d_import_teams();
		}
	},
	30
);
