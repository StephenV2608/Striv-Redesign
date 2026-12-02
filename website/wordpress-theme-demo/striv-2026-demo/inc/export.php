<?php
/**
 * Striv 2026 Demo: Striv Demo -> Move to striv.tv
 *
 * Explains what carries over to the real striv.tv and downloads everything
 * that lives only in this demo as one file (striv-demo-export.json):
 * schools (details, plan, colors, links, streams, logos, covers), their
 * games and scores, sponsors (each school's and Striv's), the people with
 * access (names, emails, roles, schools: never passwords), Site images
 * replacements, locks, and the pages shown in the top menu.
 * Posts and pages themselves move with WordPress's own Tools -> Export.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action(
	'admin_menu',
	function () {
		add_submenu_page( 's26d-schools', 'Move to striv.tv', 'Move to striv.tv', 'manage_options', 's26d-export', 's26d_export_page' );
	},
	22
);

/** Everything that lives only in this demo. */
function s26d_export_data() {
	$schools = array();
	foreach ( s26d_added_schools() as $key => $s ) {
		$post = (int) $s['post'];
		$row  = array( 'key' => $key, 'name' => $s['name'] );
		foreach ( s26d_school_fields() as $field => $f ) {
			if ( 'image' === $f[1] ) {
				$id            = (int) s26d_school_meta( $post, $field );
				$row[ $field ] = $id ? (string) wp_get_attachment_url( $id ) : s26d_image_url( s26d_school_meta( $post, $field . '_url' ) );
			} else {
				$row[ $field ] = s26d_school_meta( $post, $field );
			}
		}
		$row['saved_page']    = $s['saved'];
		$row['events']        = s26d_get_events( $post );
		$row['sponsors']      = s26d_school_sponsors( $post );
		$row['hide_striv_sponsors'] = '1' === get_post_meta( $post, '_s26d_hide_network', true );
		$row['people']        = array_map(
			function ( $u ) {
				return array( 'name' => $u->display_name, 'email' => $u->user_email );
			},
			s26d_school_users( $key )
		);
		$schools[] = $row;
	}
	$users = array();
	foreach ( get_users( array( 'meta_key' => S26D_USER_SCHOOL, 'fields' => 'all' ) ) as $u ) { // phpcs:ignore WordPress.DB.SlowDBQuery
		$users[] = array( 'name' => $u->display_name, 'email' => $u->user_email, 'roles' => array_values( $u->roles ), 'schools' => s26d_user_schools( $u->ID ) );
	}
	$menu = array();
	foreach ( get_posts( array( 'post_type' => 'page', 'post_status' => 'publish', 'numberposts' => -1, 'meta_key' => '_s26d_in_menu', 'meta_value' => '1' ) ) as $p ) { // phpcs:ignore WordPress.DB.SlowDBQuery
		$menu[] = array( 'title' => get_the_title( $p ), 'address' => get_page_uri( $p ), 'order' => (int) $p->menu_order );
	}
	return array(
		'exported'        => gmdate( 'c' ),
		'site'            => home_url( '/' ),
		'note'            => 'Data that lives only in the Striv 2026 Demo. Passwords are never included. Posts and pages: use Tools -> Export in WordPress.',
		'schools'         => $schools,
		'people'          => $users,
		'striv_sponsors'  => s26d_network_sponsors(),
		'site_images'     => s26d_image_swaps(),
		'locks'           => get_option( 's26d_locks', array() ),
		'top_menu_pages'  => $menu,
	);
}

add_action(
	'admin_post_s26d_export',
	function () {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( 'Not allowed.' );
		}
		check_admin_referer( 's26d_export' );
		nocache_headers();
		header( 'Content-Type: application/json; charset=utf-8' );
		header( 'Content-Disposition: attachment; filename="striv-demo-export-' . gmdate( 'Y-m-d' ) . '.json"' );
		echo wp_json_encode( s26d_export_data(), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
		exit;
	}
);

function s26d_export_page() {
	$schools = s26d_added_schools();
	$games   = 0;
	foreach ( $schools as $s ) {
		$games += count( $s['events'] );
	}
	$people = count( get_users( array( 'meta_key' => S26D_USER_SCHOOL, 'fields' => 'ID' ) ) ); // phpcs:ignore WordPress.DB.SlowDBQuery
	?>
	<div class="wrap" style="max-width:900px">
		<h1>Move to striv.tv</h1>
		<p>The real striv.tv keeps its schools, logins, stats, scheduled events and On Demand videos in Striv's own system. The <strong>Striv 2026</strong> child theme (or the <strong>Striv Redesign</strong> plugin) gives that real data the new look, so stats, events and On Demand carry over with nothing to copy.</p>

		<h2>What carries over</h2>
		<table class="widefat striped">
			<thead><tr><th>Part</th><th>On striv.tv</th></tr></thead>
			<tbody>
				<tr><td>The new look (home, school pages, dashboard)</td><td>Install the Striv 2026 child theme or the Striv Redesign plugin. Test on staging first.</td></tr>
				<tr><td>Stats, scheduled events, scores, On Demand, live streams</td><td>Already there: they come from Striv's own system and show in the new look automatically.</td></tr>
				<tr><td>Schools, logos, colors, links</td><td>Already there as striv.tv channels. Changes you made here are in the download below, to re-enter or import.</td></tr>
				<tr><td>Games and scores saved in this demo (<?php echo (int) $games; ?>)</td><td>In the download. striv.tv's own events are separate, so these are added there by a developer or re-entered.</td></tr>
				<tr><td>Sponsors, Site images, locks, top menu pages</td><td>In the download. These are demo features; a developer adds them to the striv.tv theme.</td></tr>
				<tr><td>People with access (<?php echo (int) $people; ?>)</td><td>In the download (names, emails and schools only, never passwords). On striv.tv, give them accounts the usual Striv way.</td></tr>
				<tr><td>Your posts and pages</td><td>Use WordPress's own <a href="<?php echo esc_url( admin_url( 'export.php' ) ); ?>">Tools &rarr; Export</a>, then Tools &rarr; Import on striv.tv.</td></tr>
			</tbody>
		</table>

		<h2 style="margin-top:28px">Download</h2>
		<p>One file with everything that lives only in this demo: <?php echo (int) count( $schools ); ?> schools, <?php echo (int) $games; ?> games and scores, sponsors, people, Site images, locks and the top menu pages.</p>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="s26d_export">
			<?php wp_nonce_field( 's26d_export' ); ?>
			<?php submit_button( 'Download striv-demo-export.json', 'primary', 'submit', false ); ?>
		</form>
		<p class="description" style="margin-top:12px">The file includes people's names and email addresses, so keep it private and delete it once the move is done.</p>
	</div>
	<?php
}
