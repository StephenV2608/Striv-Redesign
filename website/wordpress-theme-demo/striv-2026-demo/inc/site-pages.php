<?php
/**
 * Striv 2026 Demo: change any image on the site, and add your own pages.
 *
 * Striv Demo -> Site images
 *   Lists every image on the site's pages (home, schools, schedule, product,
 *   resources, support, sponsors, sign-in) plus the redesign's own photos and
 *   logos. Replace any of them with an image from the Media Library.
 *   School logos, covers and sponsors are changed under Schools instead.
 *
 * Pages -> Add New
 *   A page you publish shows at its own address inside the site's header,
 *   menu and footer. Tick "Show in the top menu" to add it to the menu.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const S26D_IMAGE_SWAPS = 's26d_image_swaps';

/* ======================================================================
   Site images
   ====================================================================== */

/** The saved pages whose images can be replaced: file => label. */
function s26d_image_pages() {
	return array(
		'index.html'                 => 'Home',
		'schools/index.html'         => 'Schools',
		'upcoming-events/index.html' => 'Schedule',
		'product/index.html'         => 'Product',
		'blog/index.html'            => 'Resources',
		'support/index.html'         => 'Support',
		'sponsors/index.html'        => 'Sponsors',
		'dashboard/index.html'       => 'Dashboard sign-in',
	);
}

/** Turn a src from a saved page into the full address the browser uses. */
function s26d_image_abs( $src, $page_dir ) {
	$src = html_entity_decode( trim( $src ), ENT_QUOTES );
	if ( '' === $src || 0 === strpos( $src, 'data:' ) ) {
		return '';
	}
	if ( 0 === strpos( $src, '//' ) ) {
		return 'https:' . $src;
	}
	if ( preg_match( '#^https?://#i', $src ) ) {
		return $src;
	}
	$parts = preg_split( '/[?#]/', $src, 2 );
	return s26d_site_uri() . s26d_resolve( $page_dir, $parts[0] );
}

/** Every replaceable image: url => array of page labels. */
function s26d_site_images() {
	static $cache = null;
	if ( null !== $cache ) {
		return $cache;
	}
	// The redesign's own pictures (added by its scripts, not written in the pages)
	$cache = array();
	foreach ( array( 'hero.jpg' => 'Home (top photo)', 'broadcastops-photo.jpg' => 'Home (BroadcastOps photo)', 'broadcastops-logo.png' => 'Home and dashboard (BroadcastOps logo)', 'striv-education-logo.png' => 'Home (Striv Education logo)' ) as $file => $label ) {
		$cache[ s26d_site_uri() . 'redesign/img/' . $file ] = array( $label );
	}
	// School logos are managed under Schools
	$skip = array();
	foreach ( s26d_added_schools() as $s ) {
		if ( $s['logo'] ) {
			$skip[ $s['logo'] ] = true;
		}
	}
	foreach ( s26d_image_pages() as $rel => $label ) {
		$file = s26d_site_dir() . $rel;
		if ( ! is_readable( $file ) ) {
			continue;
		}
		$html = (string) file_get_contents( $file );
		$html = preg_replace( '#<div id="(?:channels-grid|channels-list)".*?</div>\s*</div>#s', '', $html ); // the school lists
		$dir  = dirname( $rel );
		$dir  = '.' === $dir ? '' : $dir . '/';
		preg_match_all( '#<img\b[^>]*?\ssrc=["\']([^"\']+)["\']#i', $html, $a );
		preg_match_all( '#url\(\s*[\'"]?([^\'")]+)[\'"]?\s*\)#i', $html, $b );
		foreach ( array_merge( $a[1], $b[1] ) as $src ) {
			$url = s26d_image_abs( $src, $dir );
			if ( ! $url || isset( $skip[ $url ] ) || ! preg_match( '#\.(png|jpe?g|gif|webp|svg)$#i', preg_replace( '/[?#].*$/', '', $url ) ) || false !== strpos( $url, 'school-logos/' ) ) {
				continue;
			}
			$cache[ $url ][] = $label;
		}
	}
	foreach ( $cache as $url => $labels ) {
		$cache[ $url ] = array_values( array_unique( $labels ) );
	}
	return $cache;
}

function s26d_image_swaps() {
	$swaps = get_option( S26D_IMAGE_SWAPS, array() );
	return is_array( $swaps ) ? $swaps : array();
}

add_action(
	'admin_menu',
	function () {
		add_submenu_page( 's26d-schools', 'Site images', 'Site images', 'manage_options', 's26d-images', 's26d_images_page' );
	},
	21
);

add_action(
	'admin_enqueue_scripts',
	function () {
		if ( isset( $_GET['page'] ) && 's26d-images' === $_GET['page'] ) { // phpcs:ignore WordPress.Security.NonceVerification
			wp_enqueue_media();
			wp_add_inline_script(
				'media-editor',
				'jQuery(function($){$(document).on("click",".s26d-img-pick",function(e){e.preventDefault();var row=$(this).closest("tr");'
				. 'var f=wp.media({title:"Choose the new image",button:{text:"Use this image"},library:{type:"image"},multiple:false});'
				. 'f.on("select",function(){var a=f.state().get("selection").first().toJSON();row.find(".s26d-img-new").val(a.url);'
				. 'row.find(".s26d-img-now").attr("src",a.url);row.find(".s26d-img-reset").prop("checked",false);row.addClass("changed");});f.open();});});'
			);
		}
	}
);

function s26d_images_page() {
	$swaps  = s26d_image_swaps();
	$images = s26d_site_images();
	?>
	<div class="wrap">
		<h1>Site images</h1>
		<?php if ( isset( $_GET['updated'] ) ) : // phpcs:ignore WordPress.Security.NonceVerification ?>
			<div class="notice notice-success is-dismissible"><p>Saved. Reload a page on the site to see the new images.</p></div>
		<?php endif; ?>
		<p>Every image on the site's pages. Click <strong>Replace</strong>, pick an image from the Media Library (or upload one), then <strong>Save</strong>. School logos, cover photos and sponsors are changed under <a href="<?php echo esc_url( admin_url( 'edit.php?post_type=' . S26D_SCHOOL_TYPE ) ); ?>">Schools</a>.</p>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="s26d_save_images">
			<?php wp_nonce_field( 's26d_save_images' ); ?>
			<style>.s26d-imgs img{max-width:160px;max-height:90px;object-fit:contain;background:#f0f0f1;border-radius:4px}.s26d-imgs tr.changed td{background:#fff8e5}.s26d-imgs code{font-size:11px;word-break:break-all}</style>
			<table class="widefat striped s26d-imgs">
				<thead><tr><th style="width:180px">Image now</th><th>Where</th><th style="width:220px">Change</th></tr></thead>
				<tbody>
				<?php
				$i = 0;
				foreach ( $images as $url => $labels ) :
					$now = isset( $swaps[ $url ] ) ? $swaps[ $url ] : $url;
					?>
					<tr class="<?php echo isset( $swaps[ $url ] ) ? 'changed' : ''; ?>">
						<td><img class="s26d-img-now" src="<?php echo esc_url( $now ); ?>" alt="" loading="lazy"></td>
						<td><strong><?php echo esc_html( implode( ', ', $labels ) ); ?></strong><br><code><?php echo esc_html( basename( wp_parse_url( $url, PHP_URL_PATH ) ) ); ?></code>
							<?php if ( isset( $swaps[ $url ] ) ) : ?><br><span class="description">Replaced</span><?php endif; ?></td>
						<td>
							<input type="hidden" name="s26d_img[<?php echo (int) $i; ?>][orig]" value="<?php echo esc_attr( $url ); ?>">
							<input type="hidden" class="s26d-img-new" name="s26d_img[<?php echo (int) $i; ?>][new]" value="<?php echo esc_attr( isset( $swaps[ $url ] ) ? $swaps[ $url ] : '' ); ?>">
							<button type="button" class="button s26d-img-pick">Replace</button>
							<?php if ( isset( $swaps[ $url ] ) ) : ?>
								<label style="margin-left:8px"><input type="checkbox" class="s26d-img-reset" name="s26d_img[<?php echo (int) $i; ?>][reset]" value="1"> Use the original</label>
							<?php endif; ?>
						</td>
					</tr>
					<?php
					$i++;
				endforeach;
				?>
				</tbody>
			</table>
			<?php submit_button( 'Save' ); ?>
		</form>
	</div>
	<?php
}

add_action(
	'admin_post_s26d_save_images',
	function () {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( 'Not allowed.' );
		}
		check_admin_referer( 's26d_save_images' );
		$known = s26d_site_images();
		$swaps = array();
		$rows  = isset( $_POST['s26d_img'] ) && is_array( $_POST['s26d_img'] ) ? wp_unslash( $_POST['s26d_img'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		foreach ( $rows as $r ) {
			$orig = isset( $r['orig'] ) ? (string) $r['orig'] : '';
			$new  = isset( $r['new'] ) ? esc_url_raw( (string) $r['new'] ) : '';
			if ( isset( $known[ $orig ] ) && $new && $new !== $orig && empty( $r['reset'] ) ) {
				$swaps[ $orig ] = $new;
			}
		}
		update_option( S26D_IMAGE_SWAPS, $swaps, false );
		wp_safe_redirect( add_query_arg( 'updated', '1', admin_url( 'admin.php?page=s26d-images' ) ) );
		exit;
	}
);

/** The script that swaps replaced images as a page loads (images, srcset and background images). */
function s26d_image_swap_script() {
	$swaps = s26d_image_swaps();
	if ( ! $swaps ) {
		return '';
	}
	return '<script>(function(M){'
		. 'var map={};Object.keys(M).forEach(function(k){try{map[decodeURI(k)]=M[k];}catch(e){map[k]=M[k];}});'
		. 'function key(u){try{u=new URL(u,document.baseURI).href;}catch(e){}u=u.split("#")[0].split("?")[0];try{return decodeURI(u);}catch(e){return u;}}'
		. 'function img(el){var n=map[key(el.currentSrc||el.getAttribute("src")||"")]||map[key(el.getAttribute("src")||"")];'
		. 'if(n&&el.getAttribute("src")!==n){el.removeAttribute("srcset");var p=el.parentNode;if(p&&p.tagName==="PICTURE"){[].slice.call(p.querySelectorAll("source")).forEach(function(s){p.removeChild(s);});}el.setAttribute("src",n);}}'
		. 'function bg(el){var s=el.getAttribute("style");if(!s||s.indexOf("url(")<0)return;var t=s.replace(/url\\(\\s*([\'"]?)([^\'")]+)\\1\\s*\\)/g,function(m,q,u){var n=map[key(u)];return n?"url(\'"+n+"\')":m;});if(t!==s)el.setAttribute("style",t);}'
		. 'function walk(root){if(root.nodeType!==1)return;if(root.tagName==="IMG")img(root);bg(root);[].slice.call(root.querySelectorAll("img")).forEach(img);[].slice.call(root.querySelectorAll("[style*=\'url(\']")).forEach(bg);}'
		. 'new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==="attributes"){if(m.target.tagName==="IMG")img(m.target);bg(m.target);}else{[].slice.call(m.addedNodes).forEach(walk);}});})'
		. '.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["src","style"]});'
		. 'document.addEventListener("DOMContentLoaded",function(){walk(document.body);});'
		. '})(' . wp_json_encode( (object) $swaps, JSON_UNESCAPED_SLASHES ) . ');</script>';
}

/* ======================================================================
   Your own pages (Pages -> Add New)
   ====================================================================== */

/** A published page at this address, or null. */
function s26d_wp_page( $path ) {
	if ( '' === $path ) {
		return null;
	}
	$page = get_page_by_path( $path, OBJECT, 'page' );
	return ( $page && 'publish' === $page->post_status && '' === $page->post_password ) ? $page : null;
}

/** A post's or page's content, run through WordPress (blocks, embeds, shortcodes). */
function s26d_content( $post ) {
	$GLOBALS['post'] = $post; // phpcs:ignore WordPress.WP.GlobalVariablesOverride
	setup_postdata( $post );
	$content = apply_filters( 'the_content', $post->post_content ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals
	wp_reset_postdata();
	return $content;
}

function s26d_page_html( $page ) {
	return s26d_frame( get_the_title( $page ), '<h1>' . esc_html( get_the_title( $page ) ) . '</h1>' . s26d_content( $page ) );
}

/** The site's header, menu and footer (from the Support page) around your own content. */
function s26d_frame( $title, $inner ) {
	$html  = (string) file_get_contents( s26d_site_dir() . 'support/index.html' );
	$block = '<div class="pagetext s26d-page">' . $inner . '</div> ';
	$start   = strpos( $html, '<div class="pagetext">' );
	if ( false !== $start && preg_match( '#</div>\s*<!-- /innercontent -->#', $html, $m, PREG_OFFSET_CAPTURE, $start ) ) {
		$html = substr_replace( $html, $block, $start, $m[0][1] - $start );
	}

	// Its own title, and the Support link no longer marked as the current page
	$html = preg_replace( '#<title>.*?</title>#s', '<title>' . esc_html( $title . ' | Striv' ) . '</title>', $html, 1 );
	$html = str_replace( array( ' current-menu-item page_item page-item-30 current_page_item', ' aria-current="page"' ), '', $html );

	// WordPress's block styles, so your blocks (columns, images, buttons) look right
	$css  = '<link rel="stylesheet" href="' . esc_url( includes_url( 'css/dist/block-library/style.min.css' ) ) . '">'
		. '<style>.s26d-page{max-width:900px}.s26d-page>*+*{margin-top:1em}.s26d-page img{max-width:100%;height:auto}.s26d-page h1{margin-bottom:.6em}#innercontent .s26d-page{float:none;width:auto}'
		. '.s26d-posts{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:22px;margin-top:8px}'
		. '.s26d-post{border:1px solid rgba(0,0,0,.1);border-radius:14px;overflow:hidden;background:#fff;display:flex;flex-direction:column;text-decoration:none;color:inherit}'
		. '.s26d-post .ph{aspect-ratio:16/9;background:#f1f1f4 center/cover no-repeat}.s26d-post .tx{padding:16px 18px;display:flex;flex-direction:column;gap:8px;flex:1}'
		. '.s26d-post .dt{font-size:13px;opacity:.65}.s26d-post h2{font-size:20px;line-height:1.25;margin:0}.s26d-post p{margin:0;font-size:15px;opacity:.85}.s26d-post .more{margin-top:auto;font-weight:700;color:#e2580b}'
		. '.s26d-post:hover h2{text-decoration:underline}.s26d-pager{display:flex;gap:10px;margin-top:26px}.s26d-pager a{padding:9px 16px;border:1px solid rgba(0,0,0,.15);border-radius:10px;text-decoration:none;font-weight:600}'
		. '.s26d-meta{font-size:14px;opacity:.65;margin:-6px 0 18px}.s26d-hero{width:100%;border-radius:14px;margin:0 0 20px}.s26d-back{display:inline-block;margin-top:28px;font-weight:700;text-decoration:none;color:#e2580b}</style>';
	$html = preg_replace_callback(
		'#</head>#i',
		function () use ( $css ) {
			return $css . '</head>';
		},
		$html,
		1
	);
	return $html;
}

/* ---------- "Show in the top menu" on a page ---------- */
add_action(
	'add_meta_boxes_page',
	function () {
		add_meta_box( 's26d-menu', 'Striv site menu', 's26d_menu_box', 'page', 'side', 'default' );
	}
);

function s26d_menu_box( $post ) {
	wp_nonce_field( 's26d_menu_save', 's26d_menu_nonce' );
	echo '<p><label><input type="checkbox" name="s26d_in_menu" value="1"' . checked( '1', get_post_meta( $post->ID, '_s26d_in_menu', true ), false ) . '> Show in the top menu</label></p>';
	echo '<p class="description">Shown before Dashboard. Several pages are sorted by their Order (Page Attributes).</p>';
}

add_action(
	'save_post_page',
	function ( $post_id ) {
		if ( ! isset( $_POST['s26d_menu_nonce'] ) || ! wp_verify_nonce( sanitize_key( $_POST['s26d_menu_nonce'] ), 's26d_menu_save' ) || ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}
		if ( ! empty( $_POST['s26d_in_menu'] ) ) {
			update_post_meta( $post_id, '_s26d_in_menu', '1' );
		} else {
			delete_post_meta( $post_id, '_s26d_in_menu' );
		}
	}
);

/** Menu links for pages marked "Show in the top menu". */
function s26d_menu_items( $current_path ) {
	$pages = get_posts(
		array(
			'post_type'   => 'page',
			'post_status' => 'publish',
			'numberposts' => 20,
			'meta_key'    => '_s26d_in_menu', // phpcs:ignore WordPress.DB.SlowDBQuery
			'meta_value'  => '1', // phpcs:ignore WordPress.DB.SlowDBQuery
			'orderby'     => array( 'menu_order' => 'ASC', 'title' => 'ASC' ),
		)
	);
	$out = '';
	foreach ( $pages as $p ) {
		$path = get_page_uri( $p );
		$cur  = $path === $current_path;
		$out .= '<li class="menu-item' . ( $cur ? ' current-menu-item' : '' ) . '"><a href="' . esc_url( s26d_page_url( $path ) ) . '"' . ( $cur ? ' aria-current="page"' : '' ) . '>' . esc_html( get_the_title( $p ) ) . '</a></li> ';
	}
	return $out;
}
