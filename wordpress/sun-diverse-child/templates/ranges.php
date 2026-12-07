<?php
/**
 * /gamazine-paint-colours-south-africa/ rendered as the repo's products.html
 * ("Our ranges" in the nav).
 *
 * This URL ranks for Gamazine colour searches, so the design is kept 1:1 with
 * these SEO exceptions:
 * - The hero H1 keeps the page's existing heading, "Gamazine Paint Colours",
 *   in the design's two-line style.
 * - The product grid shows the page's existing Gamazine products (same design
 *   card), so the links to those product pages stay.
 * - One band keeps the page's existing colour-guide copy and its links.
 *
 * @package SunDiverseChild
 */

defined( 'ABSPATH' ) || exit;

$u   = sdg_urls();
$ext = sdg_icon( 'arrow-up-right-from-square' );

$sdg_slugs    = array( 'gamazine-white', 'gamazine-walnut', 'gamazine-sunset-orange', 'gamazine-sunrise-yellow', 'gamazine-stone-grey', 'gamazine-grey', 'gamazine-cream', 'gamazine-almond' );
$sdg_products = array();
foreach ( $sdg_slugs as $sdg_slug ) {
	$sdg_post = get_page_by_path( $sdg_slug, OBJECT, 'product' );
	$sdg_item = ( $sdg_post && 'publish' === $sdg_post->post_status ) ? wc_get_product( $sdg_post ) : null;
	if ( $sdg_item ) {
		$sdg_products[] = $sdg_item;
	}
}

sdg_document_open( 'home' );
?>
<main id="main">
	<section class="page-hero ranges-hero">
		<div class="container">
			<p class="section-kicker light">FIND YOUR PERFECT FINISH</p>
			<h1>Gamazine Paint<br><em>Colours.</em></h1>
			<p>Decorative coatings that bring colour, texture and a distinctive finish to your walls.</p>
		</div>
	</section>

	<section class="page-content container">
		<div class="page-intro">
			<p class="section-kicker">OUR RANGE</p>
			<h2>Finishes to Bring Your Vision to Life</h2>
			<p>Discover the coating families we manufacture, then browse available colours in our online shop or visit the showroom to see samples.</p>
		</div>

		<div class="product-grid stock-grid">
			<?php foreach ( $sdg_products as $sdg_p ) : ?>
				<a class="product-card" href="<?php echo esc_url( $sdg_p->get_permalink() ); ?>">
					<div class="product-image">
						<?php echo $sdg_p->get_image( 'woocommerce_single', array( 'loading' => 'lazy' ) ); // phpcs:ignore ?>
					</div>
					<div class="product-caption">
						<div>
							<span><?php echo esc_html( strtoupper( sdg_product_kicker( $sdg_p ) ) ); ?> &middot; <?php echo wp_kses_post( wc_price( (float) $sdg_p->get_price() ) ); ?></span>
							<h3><?php echo esc_html( $sdg_p->get_name() ); ?></h3>
						</div>
						<span><?php echo $ext; // phpcs:ignore ?></span>
					</div>
				</a>
			<?php endforeach; ?>
		</div>

		<section class="product-detail" aria-labelledby="green-wall-coating-title">
			<div>
				<h2 id="green-wall-coating-title">Enduraglam Peppermint Paint</h2>
				<p class="product-detail-subtitle">Wall coating for exterior, interior walls and ceilings.</p>
				<p>Made from white specialised stones, coloured stones, glitter and specialised chips, prepared with high-performance resin and precisely graded additives. The resin binds and protects the coating, helping it resist extreme atmospheric conditions in inland and coastal areas. The additives help prevent fungal and algal growth. Ideal for refreshing existing walls and ceilings.</p>
			</div>
			<ul class="product-specifications">
				<li><?php echo sdg_icon( 'box' ); // phpcs:ignore ?><span>Supplied in <strong>20 L</strong> plastic-lined buckets with safety-lock lids.</span></li>
				<li><?php echo sdg_icon( 'ruler-combined' ); // phpcs:ignore ?><span>Spread rate: <strong>5&ndash;6 sqm</strong>, depending on substrate and surface texture; provides a <strong>3 mm</strong> thickness.</span></li>
			</ul>
		</section>
		<section class="product-detail" aria-labelledby="cherry-red-wall-coating-title">
			<div>
				<h2 id="cherry-red-wall-coating-title">Cherry Red Enduraplast Paint</h2>
				<p class="product-detail-subtitle">Cherry Red Enduraplast for exterior and interior walls and ceilings.</p>
				<p>A washable, hydrophobic decorative coating designed to resist weathering and atmospheric conditions in inland and coastal areas. Its elastic finish helps hide plaster cracks, while graded additives help prevent fungal and algal growth.</p>
			</div>
			<ul class="product-specifications">
				<li><?php echo sdg_icon( 'box' ); // phpcs:ignore ?><span>Supplied in <strong>20 L</strong> plastic-lined buckets with safety-lock lids.</span></li>
				<li><?php echo sdg_icon( 'ruler-combined' ); // phpcs:ignore ?><span>Spread rate: <strong>6&ndash;8 sqm</strong>, depending on substrate and surface texture; provides a <strong>3 mm</strong> thickness.</span></li>
			</ul>
		</section>

		<?php /* SEO band: the page's existing colour-guide copy and links. */ ?>
		<section class="seo-band seo-band-inline" aria-labelledby="colours-guide-title">
			<div class="seo-band-inner">
				<h2 id="colours-guide-title">Gamazine Paint Colours South Africa</h2>
				<div class="seo-band-copy">
					<p>Choosing the right gamazine paint colours is an important part of any wall coating project. The colour you select not only affects the appearance of your space but also plays a role in how the finish complements your overall design. Gamazine offers a wide range of colour options suitable for both modern and traditional applications.</p>
					<p>Exterior colours are typically chosen for durability and long-term visual appeal. Neutral tones, greys, and earth colours are commonly used for homes and commercial buildings. These colours maintain their appearance over time and work well with different architectural styles.</p>
					<p>Interior colours, on the other hand, allow for more flexibility. From soft neutral shades to bold feature walls, gamazine provides options that can enhance living spaces, offices, and retail environments.</p>
					<p>When selecting colours, it is also important to consider pricing. Some finishes may vary depending on pigment and texture. You can review our <a href="<?php echo esc_url( home_url( '/gamazine-price-list-lenasia/' ) ); ?>">gamazine price list</a> to understand how colour choices may impact cost.</p>
					<p>For those ready to purchase, we offer a range of popular products, including <a href="<?php echo esc_url( home_url( '/product/gamazine-white/' ) ); ?>">white gamazine paint</a>, which remains one of the most widely used options. Browse <a href="<?php echo esc_url( home_url( '/product-category/gamazine/gamazine-light-colours/' ) ); ?>">Gamazine Light Colours</a> and <a href="<?php echo esc_url( home_url( '/product-category/gamazine-dark-colours/' ) ); ?>">Gamazine Dark Colours</a>.</p>
					<p>If you are working on a larger project, understanding coverage is essential. Our <a href="<?php echo esc_url( home_url( '/20l-gamazine-prices-south-africa/' ) ); ?>">20 litre gamazine guide</a> provides useful information on how much product you will need.</p>
					<p>At Sun Diverse Group, we help clients select colours that not only look good on day one but continue to perform over time. Our goal is to provide coatings that deliver both aesthetic value and long-term durability.</p>
					<h3>Request A Quote For Your Choice Of Gamazine</h3>
					<p>Choose from our amazing array of colours and request a quote, and one of our experts will contact you to confirm that you are ordering exactly what you need: request a quote, receive the quote, then pay via EFT or our online store. Your order will be delivered within a week, or it can be collected in person.</p>
				</div>
			</div>
		</section>

		<p class="section-note">Product samples from Sun Diverse Group. Ask us about available colours and finishes before ordering.</p>
		<div class="page-cta">
			<div>
				<h2>Ready to Choose Your Finish?</h2>
				<p>Browse current colours in the online shop, or speak to our team about the right coating for your project.</p>
			</div>
			<a class="btn btn-maroon" href="<?php echo esc_url( $u['shop'] ); ?>">Explore the New Shop <span><?php echo sdg_icon( 'arrow-right' ); // phpcs:ignore ?></span></a>
		</div>
	</section>
</main>
<?php
sdg_document_close( 'home' );
