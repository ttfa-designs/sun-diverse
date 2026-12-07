<?php
/**
 * Single product, rendered as the repo's product.html (Enduraplast shop
 * branding) from WooCommerce data.
 *
 * Kept from WooCommerce so behaviour and rankings do not change:
 * - The product title is the H1, and the full product description (the long
 *   SEO copy) is shown, open, in the "Product overview" panel.
 * - The add-to-cart form is WooCommerce's own (stock limits, plugin hooks,
 *   AJAX cart), restyled as the design's quantity control and button.
 * - Rank Math keeps outputting the title, meta and Product/Offer schema.
 * Colour buttons link to the other products in the same category, because
 * each colour is its own WooCommerce product here.
 *
 * @package SunDiverseChild
 */

defined( 'ABSPATH' ) || exit;

the_post();
$product = wc_get_product( get_the_ID() );
if ( ! $product ) {
	return;
}
$GLOBALS['product'] = $product; // phpcs:ignore WordPress.WP.GlobalVariablesOverride -- WooCommerce templates read it.

$u          = sdg_urls();
$sdg_cat    = sdg_product_kicker( $product );
$sdg_terms  = get_the_terms( $product->get_id(), 'product_cat' );
$sdg_term   = ( $sdg_terms && ! is_wp_error( $sdg_terms ) ) ? $sdg_terms[0] : null;
foreach ( (array) $sdg_terms as $sdg_t ) {
	if ( $sdg_t instanceof WP_Term && $sdg_t->parent ) {
		$sdg_term = $sdg_t;
	}
}
$sdg_images = array_filter( array_merge( array( $product->get_image_id() ), $product->get_gallery_image_ids() ) );
$sdg_lead   = wp_strip_all_tags( $product->get_short_description() );
$sdg_tax    = 'incl' === get_option( 'woocommerce_tax_display_shop' ) ? WC()->countries->inc_tax_or_vat() : WC()->countries->ex_tax_or_vat();

// Other colours: the products in the same category.
$sdg_colours = array();
if ( $sdg_term ) {
	$sdg_colours = wc_get_products(
		array(
			'status'   => 'publish',
			'limit'    => 16,
			'category' => array( $sdg_term->slug ),
			'orderby'  => 'menu_order',
			'order'    => 'ASC',
		)
	);
}

$sdg_specs = array();
foreach ( $product->get_attributes() as $sdg_attr ) {
	$sdg_specs[ wc_attribute_label( $sdg_attr->get_name() ) ] = $sdg_attr->is_taxonomy()
		? implode( ', ', wc_get_product_terms( $product->get_id(), $sdg_attr->get_name(), array( 'fields' => 'names' ) ) )
		: implode( ', ', $sdg_attr->get_options() );
}
if ( $product->get_sku() ) {
	$sdg_specs['SKU'] = $product->get_sku();
}
if ( $product->has_weight() ) {
	$sdg_specs['Weight'] = wc_format_weight( $product->get_weight() );
}
if ( $sdg_term ) {
	$sdg_specs['Category'] = $sdg_term->name;
}

sdg_document_open( 'shop' );
?>
<main id="main">
	<div class="container detail-shell" id="productDetail">
		<?php woocommerce_output_all_notices(); ?>
		<div class="breadcrumbs">
			<a href="<?php echo esc_url( $u['shop'] ); ?>">Shop</a> /
			<?php if ( $sdg_term ) : ?>
				<a href="<?php echo esc_url( get_term_link( $sdg_term ) ); ?>"><?php echo esc_html( $sdg_term->name ); ?></a> /
			<?php endif; ?>
			<?php echo esc_html( $product->get_name() ); ?>
		</div>

		<div class="detail-main">
			<section>
				<div class="gallery-main" id="galleryMain" title="Click to zoom">
					<?php
					echo $sdg_images // phpcs:ignore WordPress.Security.EscapeOutput
						? wp_get_attachment_image( $sdg_images[0], 'woocommerce_single', false, array( 'id' => 'mainProductImage', 'alt' => $product->get_name(), 'fetchpriority' => 'high' ) )
						: wc_placeholder_img( 'woocommerce_single' );
					?>
				</div>
				<?php if ( count( $sdg_images ) > 1 ) : ?>
					<div class="gallery-thumbs">
						<?php foreach ( $sdg_images as $sdg_i => $sdg_img ) : ?>
							<button class="gallery-thumb" type="button" data-image="<?php echo esc_url( wp_get_attachment_image_url( $sdg_img, 'woocommerce_single' ) ); ?>" aria-current="<?php echo 0 === $sdg_i ? 'true' : 'false'; ?>" aria-label="<?php echo esc_attr( sprintf( 'View image %d', $sdg_i + 1 ) ); ?>">
								<?php echo wp_get_attachment_image( $sdg_img, 'thumbnail', false, array( 'alt' => '' ) ); ?>
							</button>
						<?php endforeach; ?>
					</div>
				<?php endif; ?>
			</section>

			<section class="detail-info">
				<span class="detail-brand">Sun Diverse<?php echo $sdg_cat ? ' &middot; ' . esc_html( $sdg_cat ) : ''; ?></span>
				<h1><?php echo esc_html( $product->get_name() ); ?></h1>
				<?php if ( $sdg_lead ) : ?>
					<p class="detail-lead"><?php echo esc_html( wp_trim_words( $sdg_lead, 45 ) ); ?></p>
				<?php endif; ?>
				<ul class="detail-benefits">
					<li>Interior &amp; exterior</li>
					<li>Decorative finish</li>
					<li>Any colour on request</li>
				</ul>

				<?php if ( count( $sdg_colours ) > 1 ) : ?>
					<div class="selector">
						<div class="selector-head"><strong>Colour</strong><span><?php echo esc_html( $product->get_name() ); ?></span></div>
						<div class="colour-options">
							<?php foreach ( $sdg_colours as $sdg_c ) : ?>
								<a class="colour-option" href="<?php echo esc_url( $sdg_c->get_permalink() ); ?>" aria-label="<?php echo esc_attr( $sdg_c->get_name() ); ?>" title="<?php echo esc_attr( $sdg_c->get_name() ); ?>" aria-pressed="<?php echo $sdg_c->get_id() === $product->get_id() ? 'true' : 'false'; ?>"<?php echo $sdg_c->get_id() === $product->get_id() ? ' aria-current="page"' : ''; ?> style="background-image:url('<?php echo esc_url( (string) wp_get_attachment_image_url( $sdg_c->get_image_id(), 'thumbnail' ) ); ?>')"></a>
							<?php endforeach; ?>
						</div>
						<a class="custom-colour-link" href="<?php echo esc_url( $u['quote'] ); ?>">Can&rsquo;t find your colour? Request a custom colour.</a>
					</div>
				<?php endif; ?>

				<div class="detail-price">
					<?php if ( '' !== $product->get_price() ) : ?>
						<strong id="detailTotal"><?php echo wp_kses_post( $product->get_price_html() ); ?></strong>
						<small><?php echo wp_kses_post( $sdg_tax ); ?> &middot; delivery excluded</small>
					<?php else : ?>
						<strong>Prepared by quotation</strong>
						<small>Pricing depends on project specification and quantity.</small>
					<?php endif; ?>
				</div>

				<div class="sdg-add-to-cart">
					<?php woocommerce_template_single_add_to_cart(); ?>
				</div>
				<a class="btn secondary-action" href="<?php echo esc_url( $u['quote'] ); ?>">Request bulk / project quote</a>
			</section>
		</div>

		<div class="detail-lower spec-layout">
			<section>
				<p class="section-kicker">PRODUCT INFORMATION</p>
				<div class="accordion">
					<details class="accordion-item" open>
						<summary class="accordion-trigger">Product overview <span aria-hidden="true">+</span></summary>
						<div class="accordion-panel sdg-description">
							<?php the_content(); ?>
							<?php if ( $sdg_specs ) : ?>
								<dl class="spec-list">
									<?php foreach ( $sdg_specs as $sdg_k => $sdg_v ) : ?>
										<div><dt><?php echo esc_html( $sdg_k ); ?></dt><dd><?php echo esc_html( $sdg_v ); ?></dd></div>
									<?php endforeach; ?>
								</dl>
							<?php endif; ?>
						</div>
					</details>
					<details class="accordion-item">
						<summary class="accordion-trigger">Recommended applications <span aria-hidden="true">+</span></summary>
						<div class="accordion-panel"><p>Interior and exterior walls and ceilings, for residential, commercial and industrial projects.</p></div>
					</details>
					<details class="accordion-item">
						<summary class="accordion-trigger">Surface preparation &amp; application <span aria-hidden="true">+</span></summary>
						<div class="accordion-panel"><p>Technical preparation and application guidance must be confirmed with Sun Diverse for the specific substrate and project conditions.</p></div>
					</details>
					<details class="accordion-item">
						<summary class="accordion-trigger">Coverage information <span aria-hidden="true">+</span></summary>
						<div class="accordion-panel"><p>Verified coverage information is not yet available for this product. Contact the technical team for an estimate.</p></div>
					</details>
				</div>
			</section>
			<section class="calculator">
				<p class="section-kicker">PROJECT PLANNING</p>
				<h2>Coverage calculator</h2>
				<div class="form-note">A calculator is unavailable because verified coverage has not been configured for this product. Call <a href="tel:+27696370582">069 637 0582</a> for an estimate.</div>
			</section>
		</div>
	</div>

	<section class="related">
		<div class="container">
			<h2>Need help choosing?</h2>
			<div class="page-cta">
				<div>
					<h2>Bring us your project requirements.</h2>
					<p>Our team can help with finish selection, custom colours and professional quantities.</p>
				</div>
				<a class="btn btn-maroon" href="<?php echo esc_url( $u['quote'] ); ?>">Start a project quote &rarr;</a>
			</div>
		</div>
	</section>
</main>
<?php
sdg_document_close( 'shop' );
