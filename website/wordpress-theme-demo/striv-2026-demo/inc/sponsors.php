<?php
/**
 * Striv 2026 Demo: sponsors on school channel pages.
 *
 * Two kinds, both shown in the Sponsors card on a school's page:
 *   - Striv's sponsors (Striv Demo -> Sponsors): on every school page.
 *     Starts with the four on nearly every striv.tv school page (demo/striv-sponsors.json).
 *   - A school's own sponsors (Schools -> edit a school -> Sponsors).
 *     Starts with the ones on that school's saved striv.tv page.
 * Each sponsor: an image, a link and a name.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const S26D_NETWORK_SPONSORS = 's26d_network_sponsors';

/** Clean a list of sponsors from a form or a file. */
function s26d_clean_sponsors( $rows ) {
	$out = array();
	foreach ( (array) $rows as $r ) {
		if ( ! is_array( $r ) || ! empty( $r['remove'] ) ) {
			continue;
		}
		$image = isset( $r['image'] ) ? esc_url_raw( trim( (string) $r['image'] ) ) : '';
		if ( '' === $image ) {
			continue; // a sponsor needs an image
		}
		$out[] = array(
			'name'  => isset( $r['name'] ) ? sanitize_text_field( $r['name'] ) : '',
			'image' => $image,
			'link'  => isset( $r['link'] ) ? esc_url_raw( trim( (string) $r['link'] ) ) : '',
		);
	}
	return $out;
}

/** Striv's sponsors (every school page). */
function s26d_network_sponsors() {
	$saved = get_option( S26D_NETWORK_SPONSORS, null );
	if ( is_array( $saved ) ) {
		return $saved;
	}
	$file = get_template_directory() . '/demo/striv-sponsors.json';
	return is_readable( $file ) ? s26d_clean_sponsors( json_decode( (string) file_get_contents( $file ), true ) ) : array();
}

/** A school's own sponsors. */
function s26d_school_sponsors( $post_id ) {
	$list = json_decode( (string) get_post_meta( $post_id, '_s26d_sponsors', true ), true );
	return is_array( $list ) ? $list : array();
}

function s26d_save_school_sponsors( $post_id, $list ) {
	if ( $list ) {
		update_post_meta( $post_id, '_s26d_sponsors', wp_slash( wp_json_encode( array_values( $list ) ) ) );
	} else {
		delete_post_meta( $post_id, '_s26d_sponsors' );
	}
}

/** What a school's page shows: its own sponsors, then Striv's (unless turned off for that school). */
function s26d_page_sponsors( $post_id ) {
	$list = s26d_school_sponsors( $post_id );
	if ( '1' !== get_post_meta( $post_id, '_s26d_hide_network', true ) ) {
		$list = array_merge( $list, s26d_network_sponsors() );
	}
	return $list;
}

/* ---------- The sponsor rows (school edit screen and Striv Demo -> Sponsors) ---------- */
function s26d_sponsor_rows( $name, $list ) {
	$list   = array_values( $list );
	$list[] = array();
	$list[] = array(); // two empty rows to add new sponsors
	echo '<table class="widefat striped s26d-sponsors" style="max-width:980px"><thead><tr><th style="width:150px">Image</th><th>Name</th><th>Link (where a click goes)</th><th style="width:80px">Remove</th></tr></thead><tbody>';
	foreach ( $list as $i => $sp ) {
		$img = isset( $sp['image'] ) ? $sp['image'] : '';
		$f   = $name . '[' . $i . ']';
		echo '<tr><td><div class="s26d-sp" style="display:flex;flex-direction:column;gap:6px;align-items:flex-start">'
			. '<img src="' . esc_url( $img ) . '" alt="" style="max-width:140px;max-height:90px;border-radius:6px;background:#f0f0f1;' . ( $img ? '' : 'display:none;' ) . '">'
			. '<input type="hidden" name="' . esc_attr( $f ) . '[image]" value="' . esc_attr( $img ) . '">'
			. '<button type="button" class="button s26d-sp-pick">' . ( $img ? 'Change image' : 'Choose image' ) . '</button></div></td>'
			. '<td><input type="text" class="widefat" name="' . esc_attr( $f ) . '[name]" value="' . esc_attr( isset( $sp['name'] ) ? $sp['name'] : '' ) . '" placeholder="Sponsor name"></td>'
			. '<td><input type="url" class="widefat" name="' . esc_attr( $f ) . '[link]" value="' . esc_attr( isset( $sp['link'] ) ? $sp['link'] : '' ) . '" placeholder="https://"></td>'
			. '<td>' . ( $img ? '<label><input type="checkbox" name="' . esc_attr( $f ) . '[remove]" value="1"> Remove</label>' : '' ) . '</td></tr>';
	}
	echo '</tbody></table>';
	echo '<p class="description">Pick an image (about 300 × 250 works best), add the sponsor\'s name and link, then save. Need more rows? Save, and two new empty rows appear.</p>';
}

/* Image picker for the sponsor rows */
function s26d_sponsor_picker_script() {
	wp_enqueue_media();
	wp_add_inline_script(
		'media-editor',
		'jQuery(function($){$(document).on("click",".s26d-sp-pick",function(e){e.preventDefault();var box=$(this).closest(".s26d-sp");'
		. 'var frame=wp.media({title:"Choose the sponsor image",button:{text:"Use this image"},library:{type:"image"},multiple:false});'
		. 'frame.on("select",function(){var a=frame.state().get("selection").first().toJSON();'
		. 'box.find("input").val(a.url);box.find("img").attr("src",a.url).show();box.find(".s26d-sp-pick").text("Change image");});frame.open();});});'
	);
}

/* ---------- Schools -> edit a school: Sponsors box ---------- */
add_action(
	'add_meta_boxes_' . S26D_SCHOOL_TYPE,
	function () {
		add_meta_box( 's26d-sponsors', 'Sponsors', 's26d_school_sponsors_box', S26D_SCHOOL_TYPE, 'normal', 'default' );
	}
);

function s26d_school_sponsors_box( $post ) {
	wp_nonce_field( 's26d_sponsors_save', 's26d_sponsors_nonce' );
	echo '<p>This school\'s own sponsors, shown first in the Sponsors card on its page.</p>';
	s26d_sponsor_rows( 's26d_sponsors', s26d_school_sponsors( $post->ID ) );
	$hide = '1' === get_post_meta( $post->ID, '_s26d_hide_network', true );
	echo '<p style="margin-top:14px"><label><input type="checkbox" name="s26d_show_network" value="1"' . checked( ! $hide, true, false ) . '> Also show Striv\'s sponsors on this school\'s page</label> '
		. '(<a href="' . esc_url( admin_url( 'admin.php?page=s26d-sponsors' ) ) . '">edit Striv\'s sponsors</a>)</p>';
}

add_action(
	'admin_enqueue_scripts',
	function ( $hook ) {
		$screen = get_current_screen();
		$school = $screen && S26D_SCHOOL_TYPE === $screen->post_type && in_array( $hook, array( 'post.php', 'post-new.php' ), true );
		if ( $school || ( isset( $_GET['page'] ) && 's26d-sponsors' === $_GET['page'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
			s26d_sponsor_picker_script();
		}
	}
);

add_action(
	'save_post_' . S26D_SCHOOL_TYPE,
	function ( $post_id ) {
		if ( ! empty( $GLOBALS['s26d_importing'] ) || ! isset( $_POST['s26d_sponsors_nonce'] ) || ! wp_verify_nonce( sanitize_key( $_POST['s26d_sponsors_nonce'] ), 's26d_sponsors_save' ) ) {
			return;
		}
		if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}
		$rows = isset( $_POST['s26d_sponsors'] ) ? wp_unslash( $_POST['s26d_sponsors'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- cleaned below
		s26d_save_school_sponsors( $post_id, s26d_clean_sponsors( $rows ) );
		if ( empty( $_POST['s26d_show_network'] ) ) {
			update_post_meta( $post_id, '_s26d_hide_network', '1' );
		} else {
			delete_post_meta( $post_id, '_s26d_hide_network' );
		}
	},
	30
);

/* ---------- Striv Demo -> Sponsors: Striv's sponsors on every school page ---------- */
add_action(
	'admin_menu',
	function () {
		add_submenu_page( 's26d-schools', 'Striv\'s sponsors', 'Sponsors', 'manage_options', 's26d-sponsors', 's26d_network_sponsors_page' );
	},
	20
);

function s26d_network_sponsors_page() {
	?>
	<div class="wrap">
		<h1>Striv's sponsors</h1>
		<?php if ( isset( $_GET['updated'] ) ) : // phpcs:ignore WordPress.Security.NonceVerification ?>
			<div class="notice notice-success is-dismissible"><p>Saved.</p></div>
		<?php endif; ?>
		<p>These show on every school's page, after the school's own sponsors. A school's own sponsors are under <a href="<?php echo esc_url( admin_url( 'edit.php?post_type=' . S26D_SCHOOL_TYPE ) ); ?>">Schools</a> (edit a school → Sponsors), where you can also turn these off for that school.</p>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="s26d_save_network_sponsors">
			<?php wp_nonce_field( 's26d_save_network_sponsors' ); ?>
			<?php s26d_sponsor_rows( 's26d_network', s26d_network_sponsors() ); ?>
			<?php submit_button( 'Save' ); ?>
		</form>
	</div>
	<?php
}

add_action(
	'admin_post_s26d_save_network_sponsors',
	function () {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( 'Not allowed.' );
		}
		check_admin_referer( 's26d_save_network_sponsors' );
		$rows = isset( $_POST['s26d_network'] ) ? wp_unslash( $_POST['s26d_network'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- cleaned below
		update_option( S26D_NETWORK_SPONSORS, s26d_clean_sponsors( $rows ), false );
		wp_safe_redirect( add_query_arg( 'updated', '1', admin_url( 'admin.php?page=s26d-sponsors' ) ) );
		exit;
	}
);

/* ---------- Bring in the original sponsors once (schools imported before sponsors existed) ---------- */
add_action(
	'admin_init',
	function () {
		if ( get_option( 's26d_sponsors_imported' ) || ! current_user_can( 'edit_pages' ) || wp_doing_ajax() ) {
			return;
		}
		$file    = get_template_directory() . '/demo/saved-schools.json';
		$schools = is_readable( $file ) ? json_decode( (string) file_get_contents( $file ), true ) : array();
		$missing = 0;
		foreach ( (array) $schools as $sc ) {
			if ( empty( $sc['sponsors'] ) || empty( $sc['slug'] ) ) {
				continue;
			}
			$found = get_posts( array( 'post_type' => S26D_SCHOOL_TYPE, 'post_status' => 'any', 'numberposts' => 1, 'fields' => 'ids', 'meta_key' => '_s26d_slug', 'meta_value' => $sc['slug'] ) ); // phpcs:ignore WordPress.DB.SlowDBQuery
			if ( ! $found ) {
				$missing++; // not imported yet: try again next time
				continue;
			}
			if ( '' === (string) get_post_meta( $found[0], '_s26d_sponsors', true ) ) {
				s26d_save_school_sponsors( $found[0], s26d_clean_sponsors( $sc['sponsors'] ) );
			}
		}
		if ( ! $missing ) {
			update_option( 's26d_sponsors_imported', 1, false );
		}
	},
	20 // after the schools are imported
);
