<?php
/* Behaviour test for the Striv Redesign plugin with a stubbed WordPress.
   usage: php plugin-test.php <plugin dir>
   Any PHP notice or warning fails the run. */
error_reporting( E_ALL );
set_error_handler( function ( $no, $str, $file, $line ) { throw new ErrorException( "$str ($file:$line)", 0, $no, $file, $line ); } );

$PLUG = rtrim( $argv[1], '/' );

$pass = 0; $fail = 0;
function check( $name, $ok, $detail = '' ) { global $pass, $fail; if ( $ok ) { $pass++; echo "  ok   $name\n"; } else { $fail++; echo "  FAIL $name $detail\n"; } }

/* ---------- WordPress stubs ---------- */
define( 'ABSPATH', '/' ); define( 'DAY_IN_SECONDS', 86400 ); define( 'COOKIEPATH', '/' ); define( 'COOKIE_DOMAIN', '' );
$H = array(); $ENQ = array(); $OPT = array(); $META = array(); $STATE = array( 'page' => '', 'user' => 'visitor', 'admin' => false );
$MENU = array(); $BOXES = array(); $DIED = null; $LOCALIZED = array();
function add_action( $h, $cb, $p = 10, $a = 1 ) { $GLOBALS['H'][ $h ][] = $cb; $GLOBALS['HP'][ $h ][] = $p; return true; }
function add_filter( $h, $cb, $p = 10, $a = 1 ) { return add_action( $h, $cb, $p, $a ); }
function hooks_in_order( $h ) { $cbs = $GLOBALS['H'][ $h ] ?? array(); $pri = $GLOBALS['HP'][ $h ] ?? array(); $i = array_keys( $cbs ); usort( $i, function ( $a, $b ) use ( $pri ) { return $pri[ $a ] <=> $pri[ $b ] ?: $a <=> $b; } ); return array_map( function ( $k ) use ( $cbs ) { return $cbs[ $k ]; }, $i ); }
function run_hook( $h, ...$args ) { foreach ( hooks_in_order( $h ) as $cb ) { $args[0] = $cb( ...$args ) ?? $args[0] ?? null; } return $args[0] ?? null; }
function apply_filters( $h, $v, ...$r ) { return $v; }
function get_option( $k, $d = false ) { return $GLOBALS['OPT'][ $k ] ?? $d; }
function is_user_logged_in() { return $GLOBALS['STATE']['user'] !== 'visitor'; }
function current_user_can( $c, ...$r ) { return $GLOBALS['STATE']['user'] === 'staff'; }
function sanitize_key( $s ) { return strtolower( preg_replace( '/[^a-z0-9_\-]/i', '', $s ) ); }
function wp_unslash( $s ) { return $s; }
function plugins_url( $p, $f ) { return 'https://striv.tv/wp-content/plugins/striv-redesign/' . $p; }
function plugin_basename( $f ) { return 'striv-redesign/striv-redesign.php'; }
function is_admin() { return $GLOBALS['STATE']['admin']; }
function is_front_page() { return $GLOBALS['STATE']['page'] === 'home'; }
function is_singular( $t = '' ) { return $GLOBALS['STATE']['page'] === 'channel' && $t === 'channels'; }
function is_page( $p = '' ) { $map = array( 'dashboard' => array( 1854, 'dashboard' ), 'schools' => array( 'schools' ), 'about' => array( 'our-team' ), 'contact' => array( 'contact' ), 'privacy' => array( 'privacy-policy' ), 'terms' => array( 'terms-of-service' ), 'schedule' => array( 'upcoming-events' ), 'sponsors' => array( 'sponsors' ), 'support' => array( 'support' ) );
	foreach ( (array) $p as $x ) { if ( in_array( $x, $map[ $GLOBALS['STATE']['page'] ] ?? array(), true ) ) return true; } return false; }
function home_url( $p = '' ) { return 'https://striv.tv' . $p; }
function admin_url( $p = '' ) { return 'https://striv.tv/wp-admin/' . $p; }
function wp_enqueue_style( $h, $src = '', ...$r ) { $GLOBALS['ENQ'][ $h ] = $src; }
function wp_enqueue_script( $h, $src = '', ...$r ) { $GLOBALS['ENQ'][ $h ] = $src; }
function wp_style_is( $h, $l = 'enqueued' ) { return isset( $GLOBALS['ENQ'][ $h ] ); }
function wp_print_inline_script_tag( $js, $attr = array() ) { echo '<script id="' . $attr['id'] . '">' . $js . '</script>'; }
function wp_localize_script( $h, $n, $d ) { $GLOBALS['LOCALIZED'][ $n ] = $d; }
function esc_url_raw( $u ) { return $u; } function esc_url( $u ) { return $u; } function esc_attr( $s ) { return htmlspecialchars( (string) $s, ENT_QUOTES ); } function esc_html( $s ) { return htmlspecialchars( (string) $s, ENT_QUOTES ); }
function add_query_arg( $k, $v, $u = 'https://striv.tv/dashboard/' ) { return $u . ( strpos( $u, '?' ) === false ? '?' : '&' ) . "$k=$v"; }
function register_setting( $g, $n, $a ) { $GLOBALS['SETTING'] = $a; }
function add_options_page( ...$a ) { $GLOBALS['MENU'][] = $a; }
function add_meta_box( ...$a ) { $GLOBALS['BOXES'][] = $a; }
function settings_fields( $g ) { echo "<input type=hidden name=option_page value=$g>"; }
function checked( $a, $b = true ) { $r = ( (string) $a === (string) $b ) ? ' checked' : ''; echo $r; return $r; } function submit_button() { echo '<button>Save</button>'; }
function is_ssl() { return true; }
function get_post_meta( $id, $k, $s = false ) { return $GLOBALS['META'][ $id ][ $k ] ?? ''; }
function update_post_meta( $id, $k, $v ) { $GLOBALS['META'][ $id ][ $k ] = $v; }
function delete_post_meta( $id, $k ) { unset( $GLOBALS['META'][ $id ][ $k ] ); }
function sanitize_email( $e ) { return filter_var( trim( $e ), FILTER_SANITIZE_EMAIL ); }
function sanitize_textarea_field( $s ) { return trim( strip_tags( $s ) ); }
function absint( $n ) { return abs( (int) $n ); }
function get_the_title( $id ) { return 'Channel ' . $id; } function has_post_thumbnail( $id ) { return false; } function get_the_post_thumbnail_url( ...$a ) { return ''; }
function get_permalink( $id ) { return 'https://striv.tv/dashboard/'; } function get_edit_post_link( $id ) { return "https://striv.tv/wp-admin/post.php?post=$id&action=edit"; }
function wp_strip_all_tags( $s ) { return trim( strip_tags( $s ) ); } function wp_json_encode( $v ) { return json_encode( $v ); }
function wp_nonce_field( $a, $n ) { echo "<input type=hidden name=$n value=nonce-$a>"; } function wp_verify_nonce( $v, $a ) { return $v === "nonce-$a"; }
function wp_die( $m, $t = '', $a = array() ) { $GLOBALS['DIED'] = array( $m, $a['response'] ?? 0 ); throw new RuntimeException( 'wp_die' ); }
function esc_textarea( $s ) { return htmlspecialchars( (string) $s ); }
class Bar { public $nodes = array(); function add_node( $n ) { $this->nodes[] = $n; } }

require "$PLUG/striv-redesign.php";

/* ---------- 1. Who sees the new look ---------- */
echo "Who sees the new look\n";
$expect = array( // mode, user, cookie => enabled?
	array( 'off', 'visitor', '', false ), array( 'off', 'staff', '', false ), array( 'off', 'staff', 'on', true ), array( 'off', 'visitor', 'on', false ),
	array( 'staff', 'visitor', '', false ), array( 'staff', 'staff', '', true ), array( 'staff', 'visitor', 'on', true ), array( 'staff', 'staff', 'off', false ),
	array( 'everyone', 'visitor', '', true ), array( 'everyone', 'visitor', 'off', false ), array( 'everyone', 'staff', '', true ),
	array( null, 'visitor', '', false ), array( null, 'staff', '', true ), array( 'garbage', 'staff', '', true ),
);
foreach ( $expect as list( $mode, $user, $cookie, $want ) ) {
	$OPT = $mode === null ? array() : array( 'srd_mode' => $mode ); $STATE['user'] = $user; $_COOKIE = $cookie ? array( 'srd_newlook' => $cookie ) : array();
	check( sprintf( 'mode=%-9s %-7s cookie=%-3s -> %s', $mode ?? '(unset)', $user, $cookie ?: '-', $want ? 'new look' : 'classic' ), srd_is_enabled() === $want );
}
$_COOKIE = array();

/* ---------- 2. Each page loads its own files, and every file exists ---------- */
echo "Files loaded on each page (new look on)\n";
$OPT = array( 'srd_mode' => 'everyone' );
$want = array(
	'home' => array( 'srd-site', 'srd-home', 'srd-colors', 'srd-home' ), 'channel' => array( 'srd-channel', 'srd-colors' ), 'schools' => array( 'srd-schools', 'srd-colors' ),
	'about' => array( 'srd-about' ), 'contact' => array( 'srd-contact' ), 'privacy' => array( 'srd-legal' ), 'terms' => array( 'srd-legal' ), 'dashboard' => array( 'srd-dashboard', 'srd-dashboard-demo' ), 'other' => array( 'srd-site' ),
);
foreach ( $want as $page => $handles ) {
	$STATE['page'] = $page; $STATE['user'] = $page === 'dashboard' ? 'school' : 'visitor'; $ENQ = array(); $LOCALIZED = array();
	run_hook( 'wp_enqueue_scripts' );
	$missing = array_diff( $handles, array_keys( $ENQ ) );
	$files_ok = true; $bad = '';
	foreach ( $ENQ as $h => $src ) { if ( strpos( $src, 'plugins/striv-redesign/' ) !== false ) { $f = $PLUG . '/' . explode( 'plugins/striv-redesign/', $src )[1]; if ( ! is_file( $f ) ) { $files_ok = false; $bad .= " $f"; } } }
	check( sprintf( '%-9s loads %s', $page, implode( ', ', array_keys( $ENQ ) ) ), ! $missing && $files_ok, $missing ? 'missing ' . implode( ',', $missing ) : $bad );
}
$STATE['page'] = 'dashboard'; $STATE['user'] = 'visitor'; $ENQ = array(); run_hook( 'wp_enqueue_scripts' );
check( 'dashboard login screen (signed out) gets the site script, not the BroadcastOps one', isset( $ENQ['srd-site'] ) && ! isset( $ENQ['srd-dashboard'] ) );
$STATE['page'] = 'dashboard'; $STATE['user'] = 'school'; $ENQ = array(); $LOCALIZED = array(); run_hook( 'wp_enqueue_scripts' );
check( 'signed-in dashboard gets the "Switch to classic look" link address', isset( $LOCALIZED['SRD']['classicUrl'] ) && strpos( $LOCALIZED['SRD']['classicUrl'], 'newlook=off' ) !== false );
$OPT = array( 'srd_mode' => 'off' ); $STATE['page'] = 'home'; $STATE['user'] = 'visitor'; $ENQ = array(); run_hook( 'wp_enqueue_scripts' );
check( 'with the switch Off, a visitor gets none of the new files', ! $ENQ );

/* ---------- 3. Site icon ---------- */
echo "Site icon\n";
$OPT = array( 'srd_mode' => 'everyone' ); $STATE['admin'] = false;
foreach ( array( 16 => 32, 32 => 32, 180 => 180, 192 => 192, 270 => 270, 512 => 512 ) as $size => $file ) {
	$url = run_hook( 'get_site_icon_url', 'old.png', $size );
	check( "size $size -> striv-icon-$file.png exists", strtok( $url, '?' ) === plugins_url( "assets/img/icon/striv-icon-$file.png", '' ) && false !== strpos( $url, '?v=' . SRD_VERSION ) && is_file( "$PLUG/assets/img/icon/striv-icon-$file.png" ), $url );
}
$OPT = array( 'srd_mode' => 'off' ); check( 'old icon kept when the new look is off', run_hook( 'get_site_icon_url', 'old.png', 32 ) === 'old.png' );

/* ---------- 4. Settings ---------- */
echo "Settings page\n";
$H2 = $H; run_hook( 'admin_init' ); run_hook( 'admin_menu' );
check( 'Settings -> Striv Redesign menu item added', isset( $MENU[0] ) && $MENU[0][3] === 'striv-redesign' );
$san = $SETTING['sanitize_callback'];
check( 'saving rejects an unknown value (falls back to Staff preview)', $san( 'everyone' ) === 'everyone' && $san( '<script>' ) === 'staff' );
$OPT = array( 'srd_mode' => 'staff' ); ob_start(); srd_settings_page(); $html = ob_get_clean();
check( 'settings page shows the look and dark mode choices, Staff preview selected', substr_count( $html, 'type="radio"' ) === 6 && preg_match_all( '/value="staff"\s+checked/', $html ) === 2 );
check( 'settings page has the Dark mode row', strpos( $html, '>Dark mode<' ) !== false && strpos( $html, 'name="srd_dark"' ) !== false );
$links = run_hook( 'plugin_action_links_striv-redesign/striv-redesign.php', array() );
check( 'Plugins screen gets a Settings link', is_array( $links ) && strpos( $links[0], 'page=striv-redesign' ) !== false );
$STATE['user'] = 'staff'; $STATE['admin'] = false; $OPT = array( 'srd_mode' => 'everyone' ); $bar = new Bar(); run_hook( 'admin_bar_menu', $bar );
check( 'staff get the admin bar switch', count( $bar->nodes ) === 1 && $bar->nodes[0]['title'] === 'Striv: New look ✓' );
$STATE['user'] = 'school'; $bar = new Bar(); run_hook( 'admin_bar_menu', $bar ); check( 'school users do not', ! $bar->nodes );

/* ---------- 5. No school lock, and no database writes ---------- */
echo "No school lock (removed in 1.2.0)\n";
check( 'the lock code is not in the plugin', ! is_dir( "$PLUG/includes" ) && ! function_exists( 'striv_lock_boot' ) );
foreach ( array( 'template_redirect', 'add_meta_boxes_channels', 'save_post_channels', 'manage_channels_posts_columns', 'manage_channels_posts_custom_column' ) as $hook ) {
	check( "nothing hooks into $hook", empty( $H[ $hook ] ) );
}
$STATE['user'] = 'school'; $GLOBALS['pagenow'] = 'admin-post.php'; $_POST = array( 'channel_id' => '15' ); $DIED = null;
try { run_hook( 'admin_init' ); } catch ( RuntimeException $e ) {}
check( "a school's dashboard forms always go through", $DIED === null );
unset( $GLOBALS['pagenow'] ); $_POST = array();
check( 'nothing was written to any school (Channel)', ! $META );

/* ---------- 6. Dark mode ---------- */
echo "Dark mode\n";
$expect = array( // look mode, dark mode, user, cookie => dark on?
	array( 'everyone', null, 'visitor', '', false ), array( 'everyone', null, 'staff', '', true ), array( 'everyone', 'staff', 'school', '', false ),
	array( 'everyone', 'everyone', 'visitor', '', true ), array( 'everyone', 'off', 'staff', '', false ), array( 'everyone', 'garbage', 'staff', '', true ),
	array( 'off', 'everyone', 'visitor', '', false ), array( 'everyone', 'everyone', 'visitor', 'off', false ), array( 'staff', 'everyone', 'visitor', '', false ),
);
$STATE['page'] = 'home';
foreach ( $expect as list( $look, $dark, $user, $cookie, $want ) ) {
	$OPT = array( 'srd_mode' => $look ); if ( $dark !== null ) $OPT['srd_dark'] = $dark; $STATE['user'] = $user; $_COOKIE = $cookie ? array( 'srd_newlook' => $cookie ) : array();
	check( sprintf( 'look=%-8s dark=%-8s %-7s cookie=%-3s -> %s', $look, $dark ?? '(unset)', $user, $cookie ?: '-', $want ? 'dark mode' : 'none' ), srd_dark_enabled() === $want );
}
$_COOKIE = array();
foreach ( array( 'home', 'channel', 'schools', 'about', 'contact', 'privacy', 'terms', 'dashboard', 'schedule', 'sponsors', 'support' ) as $page ) {
	$OPT = array( 'srd_mode' => 'everyone', 'srd_dark' => 'everyone' ); $STATE['page'] = $page; $STATE['user'] = $page === 'dashboard' ? 'school' : 'visitor'; $ENQ = array();
	run_hook( 'wp_enqueue_scripts' );
	$keys = array_keys( $ENQ ); $last_style = '';
	foreach ( $keys as $k ) { if ( substr( $ENQ[ $k ], -4 ) === '.css' ) $last_style = $k; }
	$ok = isset( $ENQ['srd-dark'], $ENQ['srd-dark-button'] ) && $last_style === 'srd-dark' && is_file( "$PLUG/assets/striv-dark.css" ) && is_file( "$PLUG/assets/striv-dark.js" );
	check( "$page: dark styles load after all the others, plus the button script", $ok, implode( ',', $keys ) );
}
$OPT = array( 'srd_mode' => 'everyone', 'srd_dark' => 'everyone' ); $STATE['user'] = 'visitor';
foreach ( array( 'other' => 'visitor', 'dashboard' => 'visitor' ) as $page => $user ) { // other = e.g. Product, Blog
	$STATE['page'] = $page; $STATE['user'] = $user; $ENQ = array(); run_hook( 'wp_enqueue_scripts' ); ob_start(); run_hook( 'wp_head' ); $head = ob_get_clean();
	check( "no dark mode on $page" . ( $page === 'dashboard' ? ' login screen' : ' (Striv\'s older pages)' ), ! isset( $ENQ['srd-dark'] ) && $head === '' );
}
$STATE['user'] = 'visitor'; $STATE['page'] = 'home';
ob_start(); run_hook( 'wp_head' ); $head = ob_get_clean();
check( 'the head gets the inline first-step script that sets light / dark before drawing', strpos( $head, 'id="srd-dark-boot"' ) !== false && strpos( $head, 'data-srd-theme' ) !== false );
$OPT['srd_dark'] = 'off'; $ENQ = array(); run_hook( 'wp_enqueue_scripts' ); ob_start(); run_hook( 'wp_head' ); $head = ob_get_clean();
check( 'dark mode Off: no dark files, no head script', ! isset( $ENQ['srd-dark'] ) && $head === '' );
$OPT = array( 'srd_mode' => 'off', 'srd_dark' => 'everyone' ); $ENQ = array(); run_hook( 'wp_enqueue_scripts' ); ob_start(); run_hook( 'wp_head' ); $head = ob_get_clean();
check( 'new look Off: no dark mode either', ! $ENQ && $head === '' );

echo "\n$pass passed, $fail failed\n";
exit( $fail ? 1 : 0 );
