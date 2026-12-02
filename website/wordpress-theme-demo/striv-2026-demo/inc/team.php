<?php
/**
 * Striv 2026 Demo: the people on the About page (/our-team/).
 *
 * Striv Demo -> About team: add, edit and remove people (photo, name, job title,
 * description, current favorites, email and social links) and set their order.
 * Starts with the four people on striv.tv's Our Team page (demo/striv-team.json).
 * The About page is built from this list (see s26d_team_page_html, used by s26d_render).
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const S26D_TEAM = 's26d_team';

/** The social links each person can have: field => label. */
function s26d_team_socials() {
	return array(
		'twitter'   => 'X / Twitter',
		'instagram' => 'Instagram',
		'linkedin'  => 'LinkedIn',
		'facebook'  => 'Facebook',
	);
}

/** Clean the list from the form (or the starting file). Rows without a name are dropped. */
function s26d_clean_team( $rows ) {
	$out = array();
	foreach ( (array) $rows as $r ) {
		if ( ! is_array( $r ) || ! empty( $r['remove'] ) ) {
			continue;
		}
		$name = isset( $r['name'] ) ? sanitize_text_field( $r['name'] ) : '';
		if ( '' === $name ) {
			continue;
		}
		$favs = isset( $r['favorites'] ) ? $r['favorites'] : array();
		if ( ! is_array( $favs ) ) {
			$favs = preg_split( '/\r\n|\r|\n/', (string) $favs );
		}
		$favs = array_values( array_filter( array_map( 'sanitize_text_field', $favs ) ) );
		$p    = array(
			'name'      => $name,
			'role'      => isset( $r['role'] ) ? sanitize_text_field( $r['role'] ) : '',
			'photo'     => isset( $r['photo'] ) ? esc_url_raw( trim( (string) $r['photo'] ) ) : '',
			'bio'       => isset( $r['bio'] ) ? sanitize_textarea_field( $r['bio'] ) : '',
			'favorites' => $favs,
			'email'     => isset( $r['email'] ) ? sanitize_email( $r['email'] ) : '',
			'order'     => isset( $r['order'] ) && '' !== $r['order'] ? (int) $r['order'] : 999,
		);
		foreach ( array_keys( s26d_team_socials() ) as $k ) {
			$p[ $k ] = isset( $r[ $k ] ) ? esc_url_raw( trim( (string) $r[ $k ] ) ) : '';
		}
		$out[] = $p;
	}
	// Order: the number in the Order box, then the order on the screen
	foreach ( $out as $i => &$p ) {
		$p['_i'] = $i;
	}
	unset( $p );
	usort(
		$out,
		function ( $a, $b ) {
			return $a['order'] === $b['order'] ? $a['_i'] - $b['_i'] : $a['order'] - $b['order'];
		}
	);
	foreach ( $out as &$p ) {
		unset( $p['_i'], $p['order'] );
	}
	unset( $p );
	return $out;
}

/** The people on the About page. */
function s26d_team() {
	$saved = get_option( S26D_TEAM, null );
	if ( is_array( $saved ) ) {
		return $saved;
	}
	$file = get_template_directory() . '/demo/striv-team.json';
	return is_readable( $file ) ? s26d_clean_team( json_decode( (string) file_get_contents( $file ), true ) ) : array();
}

/**
 * The About page with this list in place of the saved people. Writes the same markup
 * as striv.tv's Our Team page, so the page's script (striv-about.js) shows them the same way.
 */
function s26d_team_page_html( $html ) {
	$start = strpos( $html, '<div class="team-member">' );
	$end   = strpos( $html, '<div class="clear"></div>', (int) $start );
	if ( false === $start || false === $end ) {
		return $html;
	}
	$out = '';
	foreach ( s26d_team() as $p ) {
		$bio = esc_html( $p['bio'] );
		$bio = nl2br( $bio, false );
		if ( $p['favorites'] ) {
			$bio .= ( '' !== $bio ? '<br><br>' : '' ) . 'Current Favorites:<br>' . implode( '<br>', array_map( 'esc_html', $p['favorites'] ) );
		}
		$out .= '<div class="team-member">';
		if ( $p['photo'] ) {
			$out .= '<img src="' . esc_url( $p['photo'] ) . '" alt="' . esc_attr( $p['name'] ) . '">';
		}
		$out .= '<h3>' . esc_html( $p['name'] ) . '</h3><h4>' . esc_html( $p['role'] ) . '</h4>';
		if ( '' !== $bio ) {
			$out .= '<p>' . $bio . '</p>';
		}
		$out .= '<p class="links">';
		if ( $p['email'] ) {
			$out .= '<a class="email-link" href="mailto:' . esc_attr( $p['email'] ) . '"><span class="genericon genericon-mail"></span> ' . esc_html( $p['email'] ) . '</a><br>';
		}
		foreach ( s26d_team_socials() as $k => $label ) {
			if ( ! empty( $p[ $k ] ) ) {
				$out .= '<a class="genericon genericon-' . esc_attr( $k ) . '" href="' . esc_url( $p[ $k ] ) . '" target="_blank">Follow ' . esc_html( $p['name'] ) . ' on ' . esc_html( $label ) . '</a>';
			}
		}
		$out .= '</p></div>';
	}
	return substr( $html, 0, $start ) . $out . substr( $html, $end );
}

/* ---------- Striv Demo -> About team ---------- */
add_action(
	'admin_menu',
	function () {
		add_submenu_page( 's26d-schools', 'About page team', 'About team', 'manage_options', 's26d-about-team', 's26d_team_page' );
	},
	21
);

add_action(
	'admin_enqueue_scripts',
	function () {
		if ( ! isset( $_GET['page'] ) || 's26d-about-team' !== $_GET['page'] ) { // phpcs:ignore WordPress.Security.NonceVerification
			return;
		}
		wp_enqueue_media();
		wp_add_inline_script(
			'media-editor',
			'jQuery(function($){'
			. '$(document).on("click",".s26d-tm-pick",function(e){e.preventDefault();var box=$(this).closest(".s26d-tm-photo");'
			. 'var frame=wp.media({title:"Choose a photo",button:{text:"Use this photo"},library:{type:"image"},multiple:false});'
			. 'frame.on("select",function(){var a=frame.state().get("selection").first().toJSON();var url=(a.sizes&&a.sizes.medium?a.sizes.medium.url:a.url);'
			. 'box.find("input").val(url);box.find("img").attr("src",url).show();box.find(".s26d-tm-pick").text("Change photo");box.find(".s26d-tm-clear").show();});frame.open();});'
			. '$(document).on("click",".s26d-tm-clear",function(e){e.preventDefault();var box=$(this).closest(".s26d-tm-photo");box.find("input").val("");box.find("img").hide();box.find(".s26d-tm-pick").text("Choose photo");$(this).hide();});'
			. '$(document).on("change",".s26d-tm-remove input",function(){$(this).closest(".s26d-tm").toggleClass("is-removing",this.checked);});'
			. '});'
		);
	}
);

function s26d_team_page() {
	$team   = s26d_team();
	$rows   = $team;
	$rows[] = array(); // one empty card to add a person
	?>
	<div class="wrap">
		<h1>About page team</h1>
		<?php if ( isset( $_GET['updated'] ) ) : // phpcs:ignore WordPress.Security.NonceVerification ?>
			<div class="notice notice-success is-dismissible"><p>Saved. <a href="<?php echo esc_url( s26d_page_url( 'our-team' ) ); ?>" target="_blank">View the About page</a></p></div>
		<?php endif; ?>
		<p>The people on the <a href="<?php echo esc_url( s26d_page_url( 'our-team' ) ); ?>" target="_blank">About page</a>. Change a photo or description, add someone in the empty card at the bottom, or tick <b>Remove</b> to take someone off. Then click <b>Save</b>.</p>
		<style>
			.s26d-tm{background:#fff;border:1px solid #dcdcde;border-radius:8px;padding:16px 18px;margin:0 0 14px;max-width:980px;display:grid;grid-template-columns:170px 1fr;gap:18px}
			.s26d-tm.is-new{border-style:dashed;border-color:#f98315;background:#fffaf4}
			.s26d-tm.is-removing{opacity:.5;background:#fcf0f1}
			.s26d-tm h2{grid-column:1/-1;margin:0;font-size:15px}
			.s26d-tm-photo{display:flex;flex-direction:column;gap:8px;align-items:flex-start}
			.s26d-tm-photo img{width:150px;height:150px;object-fit:cover;border-radius:50%;background:#f0f0f1}
			.s26d-tm-fields{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px}
			.s26d-tm-fields label{display:block;font-weight:600;margin-bottom:3px}
			.s26d-tm-fields .full{grid-column:1/-1}
			.s26d-tm-fields textarea{width:100%}
			.s26d-tm-foot{grid-column:1/-1;display:flex;gap:18px;align-items:center;border-top:1px solid #f0f0f1;padding-top:10px}
			.s26d-tm-remove{color:#b32d2e;font-weight:600}
			@media (max-width:782px){.s26d-tm{grid-template-columns:1fr}.s26d-tm-fields{grid-template-columns:1fr}}
		</style>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="s26d_save_team">
			<?php wp_nonce_field( 's26d_save_team' ); ?>
			<?php
			foreach ( $rows as $i => $p ) :
				$new = empty( $p );
				$p   = wp_parse_args( $p, array( 'name' => '', 'role' => '', 'photo' => '', 'bio' => '', 'favorites' => array(), 'email' => '' ) );
				$f   = 's26d_team[' . $i . ']';
				?>
				<div class="s26d-tm<?php echo $new ? ' is-new' : ''; ?>">
					<h2><?php echo $new ? 'Add a person' : esc_html( $p['name'] ); ?></h2>
					<div class="s26d-tm-photo">
						<img src="<?php echo esc_url( $p['photo'] ); ?>" alt="" style="<?php echo $p['photo'] ? '' : 'display:none'; ?>">
						<input type="hidden" name="<?php echo esc_attr( $f ); ?>[photo]" value="<?php echo esc_attr( $p['photo'] ); ?>">
						<button type="button" class="button s26d-tm-pick"><?php echo $p['photo'] ? 'Change photo' : 'Choose photo'; ?></button>
						<a href="#" class="s26d-tm-clear" style="<?php echo $p['photo'] ? '' : 'display:none'; ?>">No photo</a>
					</div>
					<div class="s26d-tm-fields">
						<div><label>Name</label><input type="text" class="widefat" name="<?php echo esc_attr( $f ); ?>[name]" value="<?php echo esc_attr( $p['name'] ); ?>" placeholder="First and last name"></div>
						<div><label>Job title</label><input type="text" class="widefat" name="<?php echo esc_attr( $f ); ?>[role]" value="<?php echo esc_attr( $p['role'] ); ?>" placeholder="For example: Developer"></div>
						<div class="full"><label>Description</label><textarea rows="4" name="<?php echo esc_attr( $f ); ?>[bio]" placeholder="A few sentences about this person"><?php echo esc_textarea( $p['bio'] ); ?></textarea></div>
						<div class="full"><label>Current favorites <span style="font-weight:400;color:#646970">(one per line, optional)</span></label><textarea rows="3" name="<?php echo esc_attr( $f ); ?>[favorites]"><?php echo esc_textarea( implode( "\n", (array) $p['favorites'] ) ); ?></textarea></div>
						<div><label>Email</label><input type="email" class="widefat" name="<?php echo esc_attr( $f ); ?>[email]" value="<?php echo esc_attr( $p['email'] ); ?>" placeholder="name@striv.tv"></div>
						<?php foreach ( s26d_team_socials() as $k => $label ) : ?>
							<div><label><?php echo esc_html( $label ); ?> link</label><input type="url" class="widefat" name="<?php echo esc_attr( $f . '[' . $k . ']' ); ?>" value="<?php echo esc_attr( isset( $p[ $k ] ) ? $p[ $k ] : '' ); ?>" placeholder="https://"></div>
						<?php endforeach; ?>
					</div>
					<div class="s26d-tm-foot">
						<label>Order <input type="number" min="1" style="width:70px" name="<?php echo esc_attr( $f ); ?>[order]" value="<?php echo $new ? '' : esc_attr( $i + 1 ); ?>"></label>
						<?php if ( ! $new ) : ?>
							<label class="s26d-tm-remove"><input type="checkbox" name="<?php echo esc_attr( $f ); ?>[remove]" value="1"> Remove from the About page</label>
						<?php else : ?>
							<span class="description">Leave the name empty to skip. Need more? Save, and a new empty card appears.</span>
						<?php endif; ?>
					</div>
				</div>
			<?php endforeach; ?>
			<?php submit_button( 'Save' ); ?>
		</form>
	</div>
	<?php
}

add_action(
	'admin_post_s26d_save_team',
	function () {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( 'Not allowed.' );
		}
		check_admin_referer( 's26d_save_team' );
		$rows = isset( $_POST['s26d_team'] ) ? wp_unslash( $_POST['s26d_team'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- cleaned below
		update_option( S26D_TEAM, s26d_clean_team( $rows ), false );
		wp_safe_redirect( add_query_arg( 'updated', '1', admin_url( 'admin.php?page=s26d-about-team' ) ) );
		exit;
	}
);
