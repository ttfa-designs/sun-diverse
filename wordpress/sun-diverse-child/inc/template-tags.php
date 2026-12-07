<?php
/**
 * Template helpers for the redesign. Markup mirrors the repo design files
 * (index.html and shop.html) so the WordPress pages match them 1:1.
 *
 * @package SunDiverseChild
 */

defined( 'ABSPATH' ) || exit;

/**
 * URL of an image shipped with the child theme.
 *
 * @param string $file File name in assets/images.
 * @return string
 */
function sdg_img( $file ) {
	return SDG_CHILD_URI . '/assets/images/' . $file;
}

/**
 * Common site URLs. The design's pages are mapped onto existing WordPress
 * URLs; no new URLs are introduced.
 *
 * @return array<string,string>
 */
function sdg_urls() {
	$shop = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/shop/' );
	return array(
		'home'     => home_url( '/' ),
		'about'    => home_url( '/services/' ),
		'ranges'   => home_url( '/gamazine-paint-colours-south-africa/' ),
		'shop'     => $shop,
		'projects' => home_url( '/our-projects/' ),
		'contact'  => home_url( '/contact/' ),
		'quote'    => home_url( '/contact/' ),
		'cart'     => function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : home_url( '/cart/' ),
		'account'  => function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : home_url( '/my-account/' ),
		'waterproofing' => home_url( '/waterproofing-johannesburg/' ),
	);
}

/**
 * Header cart count badge. The class is the WooCommerce fragment key.
 *
 * @return string
 */
function sdg_cart_count_markup() {
	$count = ( function_exists( 'WC' ) && WC()->cart ) ? WC()->cart->get_cart_contents_count() : 0;
	return sprintf(
		'<span class="cart-count"%s>%s</span>',
		$count ? '' : ' hidden',
		esc_html( (string) $count )
	);
}

/**
 * Main navigation, with the design's labels.
 *
 * @param string $active Key of the active item.
 */
function sdg_primary_nav( $active ) {
	$u     = sdg_urls();
	$items = array(
		'home'     => 'Home',
		'about'    => 'About us',
		'ranges'   => 'Our Ranges',
		'shop'     => 'Shop',
		'projects' => 'Projects',
		'contact'  => 'Contact',
	);
	foreach ( $items as $key => $label ) {
		printf(
			'<a href="%s"%s>%s</a>',
			esc_url( $u[ $key ] ),
			$key === $active ? ' class="active" aria-current="page"' : '',
			esc_html( $label )
		);
	}
}

/**
 * Nav key for the current redesigned page.
 *
 * @return string
 */
function sdg_active_nav() {
	$map = array(
		'about'    => 'about',
		'ranges'   => 'ranges',
		'projects' => 'projects',
		'contact'  => 'contact',
	);
	$page = sdg_page_template();
	if ( isset( $map[ $page ] ) ) {
		return $map[ $page ];
	}
	return is_front_page() ? 'home' : '';
}

/**
 * Render one widget from an existing Elementor layout, with Elementor's own
 * behaviour (form handler, email action, reCAPTCHA, saved submissions).
 *
 * @param int    $post_id    Post whose Elementor data holds the widget.
 * @param string $element_id Elementor element ID.
 * @return bool Whether the widget was rendered.
 */
function sdg_render_elementor_widget( $post_id, $element_id ) {
	if ( ! class_exists( '\\Elementor\\Plugin' ) ) {
		return false;
	}
	$data = json_decode( (string) get_post_meta( $post_id, '_elementor_data', true ), true );
	if ( ! is_array( $data ) ) {
		return false;
	}
	$find = function ( $elements ) use ( &$find, $element_id ) {
		foreach ( $elements as $element ) {
			if ( isset( $element['id'] ) && $element_id === $element['id'] ) {
				return $element;
			}
			if ( ! empty( $element['elements'] ) ) {
				$found = $find( $element['elements'] );
				if ( $found ) {
					return $found;
				}
			}
		}
		return null;
	};
	$element = $find( $data );
	if ( ! $element ) {
		return false;
	}
	$plugin   = \Elementor\Plugin::instance();
	$instance = $plugin->elements_manager->create_element_instance( $element );
	if ( ! $instance ) {
		return false;
	}
	// The form handler reads post_id/form_id from the document being rendered.
	$document = $plugin->documents->get( $post_id );
	if ( $document ) {
		$plugin->documents->switch_to_document( $document );
	}
	echo '<div class="elementor elementor-' . (int) $post_id . ' sdg-elementor-widget">';
	$instance->print_element();
	echo '</div>';
	if ( $document ) {
		$plugin->documents->restore_document();
	}
	return true;
}

/**
 * Site header.
 *
 * @param string $variant 'home' (Sun Diverse) or 'shop' (Enduraplast).
 */
function sdg_site_header( $variant ) {
	$u    = sdg_urls();
	$shop = 'shop' === $variant;
	?>
	<a class="skip-link visually-hidden" href="#main">Skip to content</a>
	<div class="topbar">
		<div class="container topbar-inner">
			<span>Beautiful walls. Lasting impressions.</span>
			<div>
				<a href="mailto:info@sundiversegroup.co.za"><?php echo sdg_icon( 'envelope' ); // phpcs:ignore ?>&nbsp; info@sundiversegroup.co.za</a>
				<span class="divider">|</span>
				<span>Meadowdale, Germiston</span>
			</div>
		</div>
	</div>
	<header class="site-header<?php echo $shop ? ' shop-header' : ''; ?>" id="top">
		<div class="container header-main">
			<?php if ( $shop ) : ?>
				<a class="header-contact" href="tel:+27696370582"><span class="eyebrow">PROJECT SUPPORT</span><strong>069 637 0582</strong></a>
				<a class="logo" href="<?php echo esc_url( $u['shop'] ); ?>" aria-label="Enduraplast shop home">
					<img class="logo-image" src="<?php echo esc_url( sdg_img( 'enduraplast-logo.svg' ) ); ?>" alt="Enduraplast" width="1302" height="300">
				</a>
				<a class="header-quote" href="<?php echo esc_url( $u['quote'] ); ?>"><span class="eyebrow">PROFESSIONAL ORDERS</span><strong>Request a Quote <?php echo sdg_icon( 'arrow-right' ); // phpcs:ignore ?></strong></a>
			<?php else : ?>
				<a class="header-contact" href="tel:+27696370582"><span class="eyebrow">CALL US TODAY</span><strong>069 637 0582</strong></a>
				<a class="logo" href="<?php echo esc_url( $u['home'] ); ?>" aria-label="Sun Diverse Group home">
					<img class="logo-image" src="<?php echo esc_url( sdg_img( 'logo.png' ) ); ?>" alt="Sun Diverse Group" width="720" height="249">
				</a>
				<a class="header-quote" href="<?php echo esc_url( $u['shop'] ); ?>"><span class="eyebrow">LET'S GET STARTED</span><strong>Buy Now <?php echo sdg_icon( 'arrow-right' ); // phpcs:ignore ?></strong></a>
			<?php endif; ?>
			<button class="menu-toggle" id="menuToggle" type="button" aria-expanded="false" aria-controls="primaryNav" aria-label="Open navigation">
				<span class="menu-icon-open"><?php echo sdg_icon( 'bars' ); // phpcs:ignore ?></span>
				<span class="menu-icon-close"><?php echo sdg_icon( 'xmark' ); // phpcs:ignore ?></span>
			</button>
		</div>
		<nav class="nav" id="primaryNav" aria-label="Main navigation">
			<?php sdg_primary_nav( $shop ? 'shop' : sdg_active_nav() ); ?>
			<?php if ( $shop ) : ?>
				<a class="mobile-quote" href="<?php echo esc_url( $u['quote'] ); ?>">Request a Quote</a>
			<?php else : ?>
				<a class="mobile-quote" href="<?php echo esc_url( $u['shop'] ); ?>">Buy Now <?php echo sdg_icon( 'arrow-up-right-from-square' ); // phpcs:ignore ?></a>
			<?php endif; ?>
			<div class="nav-utilities">
				<?php if ( ! $shop ) : ?>
					<form class="navbar-search" role="search" action="<?php echo esc_url( home_url( '/' ) ); ?>" method="get">
						<label class="visually-hidden" for="siteSearch">Search products</label>
						<input id="siteSearch" name="s" type="search" placeholder="Search products" autocomplete="off">
						<input type="hidden" name="post_type" value="product">
						<button type="submit" aria-label="Search"><?php echo sdg_icon( 'magnifying-glass' ); // phpcs:ignore ?></button>
					</form>
				<?php endif; ?>
				<a class="account-link" href="<?php echo esc_url( $u['account'] ); ?>" aria-label="Sign in to your account" title="Sign in"><?php echo sdg_icon( 'user-regular' ); // phpcs:ignore ?></a>
				<a class="cart-link" href="<?php echo esc_url( $u['cart'] ); ?>" aria-label="Shopping cart" title="Shopping cart">
					<?php echo sdg_icon( 'cart-shopping' ); // phpcs:ignore ?>
					<?php echo sdg_cart_count_markup(); // phpcs:ignore ?>
				</a>
			</div>
		</nav>
	</header>
	<?php
}

/**
 * Site footer.
 *
 * @param string $variant 'home' (Sun Diverse) or 'shop' (Enduraplast).
 */
function sdg_site_footer( $variant ) {
	$u = sdg_urls();
	?>
	<footer class="footer">
		<?php if ( 'shop' === $variant ) : ?>
			<div class="container footer-grid">
				<div class="footer-brand">
					<a class="logo footer-logo" href="<?php echo esc_url( $u['shop'] ); ?>" aria-label="Enduraplast shop home">
						<img class="logo-image" src="<?php echo esc_url( sdg_img( 'enduraplast-logo.svg' ) ); ?>" alt="Enduraplast" width="1302" height="300" loading="lazy">
					</a>
					<p>Quality decorative wall coatings and specialist waterproofing solutions across South Africa.</p>
				</div>
				<div>
					<h4>Shop</h4>
					<a href="<?php echo esc_url( $u['shop'] ); ?>">All products</a>
					<a href="<?php echo esc_url( $u['quote'] ); ?>">Project quote</a>
					<a href="<?php echo esc_url( $u['ranges'] ); ?>">Product ranges</a>
				</div>
				<div>
					<h4>Company</h4>
					<a href="<?php echo esc_url( $u['about'] ); ?>">About us</a>
					<a href="<?php echo esc_url( $u['projects'] ); ?>">Projects</a>
					<a href="<?php echo esc_url( $u['contact'] ); ?>">Contact</a>
				</div>
				<div>
					<h4>Contact</h4>
					<p>98 Newton Road<br>Meadowdale, Germiston, 1614</p>
					<a href="tel:+27696370582">069 637 0582</a>
					<a href="mailto:info@sundiversegroup.co.za">info@sundiversegroup.co.za</a>
				</div>
			</div>
			<div class="container footer-bottom">
				<span>&copy; <?php echo esc_html( gmdate( 'Y' ) ); ?> Sun Diverse Group.</span>
				<span>Professional coatings &middot; Project support</span>
				<span>Designed and developed by Brandscapers Africa.</span>
			</div>
		<?php else : ?>
			<div class="container footer-grid">
				<div class="footer-brand">
					<a class="logo footer-logo" href="<?php echo esc_url( $u['home'] ); ?>">
						<img class="logo-image" src="<?php echo esc_url( sdg_img( 'logo.png' ) ); ?>" alt="Sun Diverse Group" width="720" height="249" loading="lazy">
					</a>
					<p>Quality decorative wall coatings and specialist waterproofing solutions for spaces across South Africa.</p>
				</div>
				<div>
					<h4>Quick Links</h4>
					<a href="<?php echo esc_url( $u['home'] ); ?>">Home</a>
					<a href="<?php echo esc_url( $u['about'] ); ?>">About Us</a>
					<a href="<?php echo esc_url( $u['shop'] ); ?>">Our Shop</a>
					<a href="<?php echo esc_url( $u['contact'] ); ?>">Contact Us</a>
				</div>
				<div>
					<h4>Explore</h4>
					<a href="<?php echo esc_url( $u['shop'] ); ?>">Shop Online</a>
					<a href="<?php echo esc_url( $u['projects'] ); ?>">Our Projects</a>
					<a href="<?php echo esc_url( $u['shop'] ); ?>">Buy Now</a>
				</div>
				<div>
					<h4>Contact Information</h4>
					<p>98 Newton Road<br>Meadowdale, Germiston, 1614</p>
					<a href="tel:+27696370582">069 637 0582</a>
					<a href="mailto:info@sundiversegroup.co.za">info@sundiversegroup.co.za</a>
					<a class="footer-cta" href="<?php echo esc_url( $u['shop'] ); ?>">BUY NOW <?php echo sdg_icon( 'arrow-up-right-from-square' ); // phpcs:ignore ?></a>
				</div>
			</div>
			<section class="footer-retailers" aria-labelledby="footer-retailers-title">
				<div class="container retailers-inner">
					<h2 id="footer-retailers-title">Now available at Makro, Takealot and Amazon</h2>
					<div class="retailer-logos">
						<a href="https://www.makro.co.za/search?q=enduraplast&amp;otracker=search&amp;otracker1=search&amp;as-show=on&amp;as=off&amp;as-pos=1&amp;as-type=HISTORY" target="_blank" rel="noopener noreferrer" aria-label="Shop Enduraplast at Makro (opens in a new tab)">
							<img src="<?php echo esc_url( sdg_img( 'makro-logo.png' ) ); ?>" alt="Makro" width="266" height="55" loading="lazy">
						</a>
						<a href="https://www.takealot.com/all?filter=Brand:Sun+Diverse+Group" target="_blank" rel="noopener noreferrer" aria-label="Shop Sun Diverse Group at Takealot (opens in a new tab)">
							<img src="<?php echo esc_url( sdg_img( 'takealot-logo.png' ) ); ?>" alt="Takealot" width="400" height="84" loading="lazy">
						</a>
						<a href="https://www.amazon.co.za/s?k=SUN+DIVERSE+GROUP&amp;ref=bl_dp_s_web_0" target="_blank" rel="noopener noreferrer" aria-label="Shop Sun Diverse Group at Amazon (opens in a new tab)">
							<img src="<?php echo esc_url( sdg_img( 'amazon-logo.png' ) ); ?>" alt="Amazon" width="400" height="121" loading="lazy">
						</a>
					</div>
				</div>
			</section>
			<div class="container footer-bottom">
				<span>&copy; <?php echo esc_html( gmdate( 'Y' ) ); ?> Sun Diverse Group. All rights reserved.</span>
				<span>Beautiful walls. Lasting impressions.</span>
				<span>Designed and developed by Brandscapers Africa.</span>
			</div>
		<?php endif; ?>
	</footer>
	<?php
}

/**
 * Opening document markup shared by the redesign templates.
 *
 * @param string $variant 'home' or 'shop'.
 */
function sdg_document_open( $variant ) {
	?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<meta name="theme-color" content="<?php echo 'shop' === $variant ? '#142f42' : '#651e32'; ?>">
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
	<?php
	wp_body_open();
	if ( 'auth' !== $variant ) {
		sdg_site_header( $variant );
	}
}

/**
 * Closing document markup shared by the redesign templates.
 *
 * @param string $variant 'home', 'shop' or 'auth' (sign-in screen: no site header or footer, as login.html).
 */
function sdg_document_close( $variant ) {
	if ( 'auth' !== $variant ) {
		sdg_site_footer( $variant );
	}
	wp_footer();
	echo "\n</body>\n</html>\n";
}

/**
 * The product's main category name, used as the card kicker.
 *
 * @param WC_Product $product Product.
 * @return string
 */
function sdg_product_kicker( $product ) {
	$terms = get_the_terms( $product->get_id(), 'product_cat' );
	if ( ! $terms || is_wp_error( $terms ) ) {
		return '';
	}
	foreach ( $terms as $term ) {
		if ( $term->parent ) {
			return $term->name;
		}
	}
	return $terms[0]->name;
}

/**
 * Catalogue card, matching shop.js's card markup, built from WooCommerce data.
 *
 * @param WC_Product $product Product.
 */
function sdg_product_card( $product ) {
	if ( ! $product || ! $product->is_visible() ) {
		return;
	}
	$link      = $product->get_permalink();
	$kicker    = sdg_product_kicker( $product );
	$buyable   = $product->is_purchasable() && $product->is_in_stock() && '' !== $product->get_price();
	$desc      = wp_trim_words( wp_strip_all_tags( $product->get_short_description() ), 18 );
	$tax_label = 'incl' === get_option( 'woocommerce_tax_display_shop' ) ? WC()->countries->inc_tax_or_vat() : WC()->countries->ex_tax_or_vat();
	?>
	<article class="shop-card">
		<a class="shop-card-media" href="<?php echo esc_url( $link ); ?>" tabindex="-1" aria-hidden="true">
			<span class="product-badge"><?php echo $buyable ? 'Buy online' : ( $product->is_in_stock() ? 'Quote only' : 'Out of stock' ); ?></span>
			<?php echo $product->get_image( 'woocommerce_thumbnail', array( 'loading' => 'lazy' ) ); // phpcs:ignore ?>
		</a>
		<div class="shop-card-copy">
			<?php if ( $kicker ) : ?>
				<span class="shop-card-kicker"><?php echo esc_html( $kicker ); ?></span>
			<?php endif; ?>
			<h3><a href="<?php echo esc_url( $link ); ?>"><?php echo esc_html( $product->get_name() ); ?></a></h3>
			<?php if ( $desc ) : ?>
				<p class="shop-card-desc"><?php echo esc_html( $desc ); ?></p>
			<?php endif; ?>
			<div class="card-bottom">
				<div>
					<?php if ( '' !== $product->get_price() ) : ?>
						<span class="price"><?php echo wp_kses_post( $product->get_price_html() ); ?></span>
						<span class="price-note"><?php echo wp_kses_post( $tax_label ); ?></span>
					<?php else : ?>
						<span class="price">Project priced</span>
						<span class="price-note">Prepared to your requirements</span>
					<?php endif; ?>
				</div>
				<a class="card-action" href="<?php echo esc_url( $link ); ?>"><?php echo $buyable ? 'View product' : 'Request quote'; ?> &rarr;</a>
			</div>
		</div>
	</article>
	<?php
}
