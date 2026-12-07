<?php
/**
 * WooCommerce catalogue: a 1:1 port of the repo's shop.html (Enduraplast
 * branding) for /shop/, product categories, product tags and product search.
 *
 * Uses the main WooCommerce query, so URLs, sorting and /page/N/ pagination
 * behave exactly as before. Rank Math still supplies titles and meta.
 *
 * @package SunDiverseChild
 */

defined( 'ABSPATH' ) || exit;

$u        = sdg_urls();
$sdg_term = is_product_taxonomy() ? get_queried_object() : null;

if ( is_search() ) {
	/* translators: %s: search query. */
	$sdg_title = sprintf( esc_html__( 'Results for “%s”', 'sun-diverse-child' ), esc_html( get_search_query() ) );
	$sdg_intro = esc_html__( 'Products matching your search.', 'sun-diverse-child' );
} elseif ( $sdg_term ) {
	$sdg_title = esc_html( single_term_title( '', false ) );
	$sdg_intro = term_description() ? wp_kses_post( wp_strip_all_tags( term_description() ) ) : esc_html__( 'Discover textured wall coatings and professional surface finishes designed for residential, commercial and industrial applications.', 'sun-diverse-child' );
} else {
	$sdg_title = esc_html__( 'Explore Our Coatings', 'sun-diverse-child' );
	$sdg_intro = esc_html__( 'Discover textured wall coatings and professional surface finishes designed for residential, commercial and industrial applications.', 'sun-diverse-child' );
}

$sdg_total   = (int) wc_get_loop_prop( 'total' );
$sdg_orderby = isset( $_GET['orderby'] ) ? wc_clean( wp_unslash( $_GET['orderby'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
$sdg_sorts   = array(
	''           => 'Sort: Recommended',
	'title'      => 'Sort: Product name',
	'price'      => 'Price: Low to high',
	'price-desc' => 'Price: High to low',
);

sdg_document_open( 'shop' );
?>
<main id="main">
	<section class="shop-hero">
		<div class="container shop-hero-inner">
			<p class="section-kicker light">ENDURAPLAST &middot; PROFESSIONAL COATINGS</p>
			<h1><?php echo $sdg_title; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above. ?></h1>
			<p><?php echo $sdg_intro; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above. ?></p>
			<div class="hero-actions">
				<a class="btn btn-light" href="#catalogue">Explore Products <?php echo sdg_icon( 'arrow-down' ); // phpcs:ignore ?></a>
				<a class="btn btn-outline" href="<?php echo esc_url( $u['quote'] ); ?>">Request Bulk Pricing <?php echo sdg_icon( 'arrow-right' ); // phpcs:ignore ?></a>
			</div>
		</div>
	</section>

	<div class="shop-trust">
		<div class="container shop-trust-inner">
			<span><?php echo sdg_icon( 'layer-group' ); // phpcs:ignore ?>&nbsp; Technical product selection</span>
			<span><?php echo sdg_icon( 'palette' ); // phpcs:ignore ?>&nbsp; Standard and custom colours</span>
			<span><?php echo sdg_icon( 'building' ); // phpcs:ignore ?>&nbsp; Residential to industrial projects</span>
		</div>
	</div>

	<section class="shop-catalogue container" id="catalogue">
		<?php woocommerce_output_all_notices(); ?>

		<div class="catalogue-heading">
			<div>
				<p class="section-kicker">COATING CATALOGUE</p>
				<h2>Specify the right finish.</h2>
			</div>
			<p>Browse standard products or build a professional quotation for custom colours, bulk requirements and project-led finishes.</p>
		</div>

		<div class="catalogue-tools">
			<form class="shop-search" role="search" action="<?php echo esc_url( home_url( '/' ) ); ?>" method="get">
				<?php echo sdg_icon( 'magnifying-glass' ); // phpcs:ignore ?>
				<label class="visually-hidden" for="catalogueSearch">Search products</label>
				<input id="catalogueSearch" type="search" name="s" placeholder="Search by product, finish or use" value="<?php echo esc_attr( get_search_query() ); ?>">
				<input type="hidden" name="post_type" value="product">
			</form>
			<form class="woocommerce-ordering" method="get">
				<label class="visually-hidden" for="sortProducts">Sort products</label>
				<select class="select-control orderby" id="sortProducts" name="orderby">
					<?php foreach ( $sdg_sorts as $sdg_value => $sdg_label ) : ?>
						<option value="<?php echo esc_attr( $sdg_value ); ?>" <?php selected( $sdg_orderby, $sdg_value ); ?>><?php echo esc_html( $sdg_label ); ?></option>
					<?php endforeach; ?>
				</select>
				<input type="hidden" name="paged" value="1">
				<?php wc_query_string_form_fields( null, array( 'orderby', 'submit', 'paged', 'product-page' ) ); ?>
			</form>
			<button class="btn btn-maroon filter-open" type="button" data-filter-open aria-controls="filters" aria-expanded="false">
				<?php echo sdg_icon( 'sliders' ); // phpcs:ignore ?><span class="visually-hidden">Open filters</span>
			</button>
		</div>

		<div class="catalogue-layout">
			<aside class="filters" id="filters" aria-label="Product filters">
				<div class="filters-heading">
					<span>Filter products</span>
					<button class="icon-button filter-open" type="button" data-filter-close aria-label="Close filters"><?php echo sdg_icon( 'xmark' ); // phpcs:ignore ?></button>
				</div>
				<div class="filter-group">
					<h3>Product category</h3>
					<?php
					$sdg_cats = get_terms(
						array(
							'taxonomy'   => 'product_cat',
							'hide_empty' => true,
							'orderby'    => 'name',
							'exclude'    => array( (int) get_option( 'default_product_cat' ) ),
						)
					);
					if ( ! is_wp_error( $sdg_cats ) ) :
						foreach ( $sdg_cats as $sdg_cat ) :
							$sdg_current = $sdg_term && (int) $sdg_term->term_id === (int) $sdg_cat->term_id;
							?>
							<a class="filter-option<?php echo $sdg_current ? ' is-current' : ''; ?>" href="<?php echo esc_url( $sdg_current ? $u['shop'] : get_term_link( $sdg_cat ) ); ?>"<?php echo $sdg_current ? ' aria-current="page"' : ''; ?>>
								<span class="filter-box" aria-hidden="true"></span><span><?php echo esc_html( $sdg_cat->name ); ?></span>
							</a>
							<?php
						endforeach;
					endif;
					?>
				</div>
				<a class="clear-filters" href="<?php echo esc_url( $u['shop'] ); ?>">Clear all filters</a>
			</aside>

			<div class="catalogue-results">
				<div class="results-bar">
					<span id="resultCount" aria-live="polite">
						<?php
						/* translators: %d: number of products. */
						echo esc_html( sprintf( _n( '%d product', '%d products', $sdg_total, 'sun-diverse-child' ), $sdg_total ) );
						?>
					</span>
				</div>
				<?php if ( woocommerce_product_loop() ) : ?>
					<div class="shop-grid" id="shopGrid">
						<?php
						while ( have_posts() ) :
							the_post();
							sdg_product_card( wc_get_product( get_the_ID() ) );
						endwhile;
						?>
					</div>
					<?php woocommerce_pagination(); ?>
				<?php else : ?>
					<div class="shop-grid">
						<div class="empty-results">
							<p>No products match your search.</p>
							<a class="btn btn-maroon" href="<?php echo esc_url( $u['shop'] ); ?>">View all products</a>
						</div>
					</div>
				<?php endif; ?>
			</div>
		</div>
	</section>

	<section class="b2b-band">
		<div class="container b2b-inner">
			<div>
				<p class="section-kicker light">PROFESSIONAL PROCUREMENT</p>
				<h2>Planning a Larger Project?</h2>
				<p>From commercial developments to large-scale coating applications, our team can assist with product selection, custom finishes and bulk requirements.</p>
			</div>
			<div class="b2b-actions">
				<a class="btn btn-light" href="<?php echo esc_url( $u['quote'] ); ?>">Request a Project Quote</a>
				<a class="btn btn-outline" href="#catalogue">Explore Products</a>
			</div>
		</div>
	</section>
</main>
<?php
sdg_document_close( 'shop' );
