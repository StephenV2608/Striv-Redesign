<?php
/**
 * Striv 2026 Demo. Every page is served by functions.php before WordPress
 * gets here. Anything else (an address that isn't a saved page) goes home.
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
wp_safe_redirect( home_url( '/' ) );
exit;
