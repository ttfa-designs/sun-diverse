<?php
/**
 * Sun Diverse child theme.
 *
 * The redesign applies only to the homepage and the WooCommerce catalogue
 * (shop, product categories, product tags and product search). Every other
 * page keeps OceanWP and the existing Elementor templates.
 *
 * SEO: titles, meta descriptions, canonicals and schema keep coming from
 * Rank Math through wp_head(). URLs and pagination are unchanged.
 *
 * @package SunDiverseChild
 */

defined( 'ABSPATH' ) || exit;

define( 'SDG_CHILD_VERSION', '0.8.3' );
define( 'SDG_CHILD_DIR', get_stylesheet_directory() );
define( 'SDG_CHILD_URI', get_stylesheet_directory_uri() );

require_once SDG_CHILD_DIR . '/inc/icons.php';
require_once SDG_CHILD_DIR . '/inc/template-tags.php';
require_once SDG_CHILD_DIR . '/inc/elementor-render.php';

/**
 * Is the current request one of the redesigned catalogue views?
 *
 * @return bool
 */
function sdg_is_catalogue() {
	return function_exists( 'is_shop' ) && ( is_shop() || is_product_taxonomy() );
}

/**
 * Is the current request a shop view (catalogue or single product)? These use
 * the Enduraplast shop header, footer and colours from shop.html/product.html.
 *
 * @return bool
 */
function sdg_is_shop_view() {
	return sdg_is_catalogue() || ( function_exists( 'is_product' ) && is_product() ) || sdg_is_store_page();
}

/**
 * Is the current request the cart or checkout (including the order-pay and
 * order-received endpoints)? Both are WooCommerce pages built with Elementor
 * around a shortcode; the redesign renders the shortcode itself.
 *
 * @return bool
 */
function sdg_is_store_page() {
	return function_exists( 'is_cart' ) && ( is_cart() || is_checkout() || is_account_page() );
}

/**
 * Is this the signed-out My Account screen (login, lost password)? It is
 * rendered as login.html: a full-screen sign-in without the site header.
 *
 * @return bool
 */
function sdg_is_auth_screen() {
	return function_exists( 'is_account_page' ) && is_account_page() && ! is_user_logged_in();
}

/**
 * Existing pages rendered with the redesign, by slug. URLs stay the same;
 * Rank Math keeps supplying their titles and meta.
 *
 * @return array<string,string> slug => template file in templates/.
 */
function sdg_redesigned_pages() {
	return array(
		'services'                            => 'about',
		'gamazine-paint-colours-south-africa' => 'ranges',
		'our-projects'                        => 'projects',
		'contact'                             => 'contact',
	);
}

/**
 * Template key for the current page, if it is one of the redesigned pages.
 *
 * @return string
 */
function sdg_page_template() {
	if ( ! is_page() ) {
		return '';
	}
	$slug  = get_post_field( 'post_name', get_queried_object_id() );
	$pages = sdg_redesigned_pages();
	return isset( $pages[ $slug ] ) ? $pages[ $slug ] : '';
}

/**
 * Is the current request rendered with the redesign?
 *
 * @return bool
 */
function sdg_is_redesign() {
	if ( is_admin() || is_feed() || is_embed() || sdg_is_builder_preview() ) {
		return false;
	}
	return true;
}

/**
 * Is this request the Elementor editor's preview (or a Customizer preview)?
 * Those keep the original templates so pages can still be edited.
 *
 * @return bool
 */
function sdg_is_builder_preview() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only check.
	if ( isset( $_GET['elementor-preview'] ) || is_customize_preview() ) {
		return true;
	}
	return class_exists( '\\Elementor\\Plugin' ) && isset( \Elementor\Plugin::$instance->preview ) && \Elementor\Plugin::$instance->preview->is_preview_mode();
}

/**
 * Pages with no hand-built template (location pages, blog posts, and so on):
 * rendered by templates/page.php.
 *
 * @return bool
 */
function sdg_is_generic_view() {
	return ! is_front_page() && ! sdg_is_shop_view() && '' === sdg_page_template();
}

/**
 * Route the homepage and catalogue to the redesign templates.
 *
 * Runs after Elementor Pro's theme builder so its "Shop" archive template does
 * not take over the catalogue. Single products, the cart, checkout and My
 * Account use the redesign too.
 */
add_filter(
	'template_include',
	function ( $template ) {
		if ( ! sdg_is_redesign() ) {
			return $template;
		}
		if ( is_front_page() ) {
			return SDG_CHILD_DIR . '/front-page.php';
		}
		if ( sdg_is_catalogue() ) {
			return SDG_CHILD_DIR . '/templates/catalogue.php';
		}
		if ( function_exists( 'is_product' ) && is_product() ) {
			return SDG_CHILD_DIR . '/templates/product.php';
		}
		if ( function_exists( 'is_cart' ) && is_cart() ) {
			return SDG_CHILD_DIR . '/templates/cart.php';
		}
		if ( function_exists( 'is_checkout' ) && is_checkout() ) {
			return SDG_CHILD_DIR . '/templates/checkout.php';
		}
		if ( function_exists( 'is_account_page' ) && is_account_page() ) {
			return SDG_CHILD_DIR . '/templates/account.php';
		}
		$page = sdg_page_template();
		if ( $page ) {
			return SDG_CHILD_DIR . '/templates/' . $page . '.php';
		}
		if ( is_404() ) {
			return SDG_CHILD_DIR . '/templates/404.php';
		}
		if ( is_singular() ) {
			return SDG_CHILD_DIR . '/templates/page.php';
		}
		if ( is_home() || is_archive() || is_search() ) {
			return SDG_CHILD_DIR . '/templates/archive.php';
		}
		return $template;
	},
	99999
);

add_filter(
	'body_class',
	function ( $classes ) {
		if ( sdg_is_redesign() ) {
			$classes[] = 'sdg-redesign';
			if ( sdg_is_shop_view() ) {
				$classes[] = 'shop-body';
				$classes[] = 'enduroplast-shop';
			}
			if ( sdg_is_auth_screen() ) {
				$classes[] = 'auth-body';
			}
			if ( 'about' === sdg_page_template() ) {
				$classes[] = 'about-page';
			}
			// Elementor's global kit styles headings and links site-wide; keep them off the redesign.
			$classes = array_values(
				array_filter(
					$classes,
					function ( $class ) {
						return 0 !== strpos( $class, 'elementor-kit-' );
					}
				)
			);
		}
		return $classes;
	},
	99
);

/**
 * Keep 12 products per catalogue page so /shop/page/2/ and /shop/page/3/
 * keep the same products as before.
 */
add_filter(
	'loop_shop_per_page',
	function ( $per_page ) {
		return sdg_is_catalogue() ? 12 : $per_page;
	},
	99
);

/**
 * On redesigned pages, drop OceanWP head output the design replaces: its
 * customizer CSS (it recolours prices and form fields) and its viewport meta
 * (the templates print their own).
 */
add_action(
	'wp',
	function () {
		if ( sdg_is_redesign() && class_exists( 'OCEANWP_Theme_Class' ) ) {
			remove_action( 'wp_head', array( 'OCEANWP_Theme_Class', 'custom_css' ), 999 );
			remove_action( 'wp_head', array( 'OCEANWP_Theme_Class', 'meta_viewport' ), 1 );
		}
	}
);

/**
 * Elementor theme-builder templates (header, footer, archive, single) that the
 * redesigned pages do not render. Popups are kept.
 *
 * @return int[]
 */
function sdg_unused_elementor_templates() {
	$conditions = get_option( 'elementor_pro_theme_builder_conditions', array() );
	$ids        = array( (int) get_option( 'elementor_active_kit' ) );
	foreach ( array( 'header', 'footer', 'archive', 'single' ) as $location ) {
		if ( ! empty( $conditions[ $location ] ) && is_array( $conditions[ $location ] ) ) {
			$ids = array_merge( $ids, array_map( 'intval', array_keys( $conditions[ $location ] ) ) );
		}
	}
	// A redesigned page's own Elementor layout is not rendered either.
	if ( is_singular() ) {
		$ids[] = get_queried_object_id();
	}
	return array_filter( $ids );
}

/**
 * Dequeue the CSS of Elementor templates that are not rendered here.
 */
function sdg_dequeue_unused_elementor_css() {
	if ( ! sdg_is_redesign() ) {
		return;
	}
	foreach ( sdg_unused_elementor_templates() as $id ) {
		wp_dequeue_style( 'elementor-post-' . $id );
	}
}
add_action( 'wp_print_styles', 'sdg_dequeue_unused_elementor_css', 1 );
add_action( 'wp_print_footer_scripts', 'sdg_dequeue_unused_elementor_css', 1 );

add_action(
	'wp_enqueue_scripts',
	function () {
		if ( ! sdg_is_redesign() ) {
			return;
		}

		// OceanWP's global styles fight the redesign; its templates are not used on these pages.
		foreach ( array( 'oceanwp-style', 'oceanwp-woocommerce', 'oceanwp-woo-star-font', 'oceanwp-woo-quick-view', 'oceanwp-hamburgers', 'oceanwp-google-font-montserrat', 'simple-line-icons', 'font-awesome', 'oceanwp-woo-mini-cart' ) as $handle ) {
			wp_dequeue_style( $handle );
		}

		wp_enqueue_style( 'sdg-design', SDG_CHILD_URI . '/assets/css/design.css', array(), SDG_CHILD_VERSION );
		wp_enqueue_style( 'sdg-shop', SDG_CHILD_URI . '/assets/css/shop.css', array( 'sdg-design' ), SDG_CHILD_VERSION );
		$deps = array( 'sdg-shop' );
		if ( ! is_front_page() && ! sdg_is_catalogue() ) {
			// Inner pages load pages.css, as about/products/projects/contact.html do.
			wp_enqueue_style( 'sdg-pages', SDG_CHILD_URI . '/assets/css/pages.css', array( 'sdg-shop' ), SDG_CHILD_VERSION );
			$deps[] = 'sdg-pages';
		}
		if ( sdg_is_shop_view() ) {
			wp_enqueue_style( 'sdg-enduraplast', SDG_CHILD_URI . '/assets/css/enduroplast.css', array( 'sdg-shop' ), SDG_CHILD_VERSION );
			$deps[] = 'sdg-enduraplast';
		}
		if ( sdg_is_auth_screen() ) {
			wp_enqueue_style( 'sdg-login', SDG_CHILD_URI . '/assets/css/login.css', $deps, SDG_CHILD_VERSION );
			$deps[] = 'sdg-login';
		}
		wp_enqueue_style( 'sdg-wp', SDG_CHILD_URI . '/assets/css/wp.css', $deps, SDG_CHILD_VERSION );
		wp_add_inline_style( 'sdg-design', sdg_font_faces() );

		wp_enqueue_script( 'sdg-site', SDG_CHILD_URI . '/assets/js/site.js', array(), SDG_CHILD_VERSION, true );
	},
	100
);

add_action(
	'wp_head',
	function () {
		if ( ! sdg_is_redesign() ) {
			return;
		}
		foreach ( array( 'manrope-latin-wght-normal', 'dm-sans-latin-wght-normal' ) as $font ) {
			printf(
				'<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n",
				esc_url( SDG_CHILD_URI . '/assets/fonts/' . $font . '.woff2' )
			);
		}
	},
	1
);

/**
 * Self-hosted variable fonts. Families keep the names the design CSS uses.
 *
 * @return string
 */
function sdg_font_faces() {
	$base = SDG_CHILD_URI . '/assets/fonts/';
	$css  = '';
	foreach ( array( 'Manrope' => 'manrope', 'DM Sans' => 'dm-sans' ) as $family => $file ) {
		$css .= sprintf(
			"@font-face{font-family:'%s';font-style:normal;font-display:swap;font-weight:200 1000;src:url('%s') format('woff2');}",
			$family,
			esc_url( $base . $file . '-latin-wght-normal.woff2' )
		);
	}
	return $css;
}

/**
 * Keep the header cart count current after AJAX add-to-cart.
 */
add_filter(
	'woocommerce_add_to_cart_fragments',
	function ( $fragments ) {
		$fragments['span.cart-count'] = sdg_cart_count_markup();
		return $fragments;
	}
);

/**
 * Site-wide Elementor popups (the "Gamazine or Glamour Coat?" report sign-up)
 * used an H1, giving every page a second H1. Inside popups, H1 headings are
 * output as a div: same classes, so they look the same, but each page keeps
 * one H1 of its own.
 */
add_filter(
	'elementor/widget/render_content',
	function ( $content, $widget ) {
		if ( 'heading' !== $widget->get_name() || 'h1' !== $widget->get_settings( 'header_size' ) ) {
			return $content;
		}
		$document = \Elementor\Plugin::$instance->documents->get_current();
		if ( ! $document || 'popup' !== $document->get_name() ) {
			return $content;
		}
		return preg_replace( array( '#<h1(\s|>)#i', '#</h1>#i' ), array( '<div$1', '</div>' ), $content );
	},
	10,
	2
);
