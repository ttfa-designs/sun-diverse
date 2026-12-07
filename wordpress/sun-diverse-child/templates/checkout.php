<?php
/**
 * Checkout, in the repo's checkout.html style (Enduraplast shop branding).
 *
 * The checkout itself is WooCommerce's own [woocommerce_checkout] output,
 * unchanged: fields, Bob Go shipping rates, Bob Pay payment methods, the
 * order-pay and order-received endpoints and every plugin hook work as
 * before. This template only adds the design's header, progress steps and
 * footer around it; wp.css restyles the markup.
 *
 * @package SunDiverseChild
 */

defined( 'ABSPATH' ) || exit;

$u = sdg_urls();

if ( is_wc_endpoint_url( 'order-received' ) ) {
	$sdg_step  = 4;
	$sdg_kick  = 'ORDER CONFIRMED';
	$sdg_title = 'Thank you for your order';
	$sdg_lead  = 'Your order details are below. A confirmation has been sent to your email address.';
} elseif ( is_wc_endpoint_url( 'order-pay' ) ) {
	$sdg_step  = 3;
	$sdg_kick  = 'SECURE PAYMENT';
	$sdg_title = 'Pay for your order';
	$sdg_lead  = 'Choose a payment method to complete this order securely with Bob Pay.';
} else {
	$sdg_step  = 2;
	$sdg_kick  = 'SECURE CHECKOUT';
	$sdg_title = get_the_title( wc_get_page_id( 'checkout' ) );
	$sdg_lead  = 'Add your details and delivery address, review your order, then pay securely with Bob Pay.';
}
$sdg_steps = array( 'Cart review', 'Customer', 'Delivery &amp; review', 'Payment' );

sdg_document_open( 'shop' );
?>
<main id="main" class="sdg-checkout-page">
	<section class="flow-hero">
		<div class="container">
			<p class="section-kicker"><?php echo esc_html( $sdg_kick ); ?></p>
			<h1><?php echo esc_html( $sdg_title ); ?></h1>
			<p><?php echo esc_html( $sdg_lead ); ?></p>
		</div>
	</section>

	<section class="container flow-shell">
		<div class="stepper" aria-label="Checkout progress">
			<?php foreach ( $sdg_steps as $i => $label ) : ?>
				<?php
				$n     = $i + 1;
				$class = 'step';
				if ( $n < $sdg_step || 4 === $sdg_step ) {
					$class .= ' done';
				} elseif ( $n === $sdg_step || ( 2 === $sdg_step && 3 === $n ) ) {
					// The details, delivery and review steps share one WooCommerce page.
					$class .= ' active';
				}
				?>
				<div class="<?php echo esc_attr( $class ); ?>"<?php echo ( $n === $sdg_step ) ? ' aria-current="step"' : ''; ?>>
					<?php if ( 1 === $n && 2 === $sdg_step ) : ?>
						<a href="<?php echo esc_url( wc_get_cart_url() ); ?>"><?php echo $label; // phpcs:ignore WordPress.Security.EscapeOutput -- static. ?></a>
					<?php else : ?>
						<?php echo $label; // phpcs:ignore WordPress.Security.EscapeOutput -- static. ?>
					<?php endif; ?>
				</div>
			<?php endforeach; ?>
		</div>

		<?php
		while ( have_posts() ) {
			the_post();
		}
		echo do_shortcode( '[woocommerce_checkout]' );
		?>

		<?php if ( 2 === $sdg_step ) : ?>
			<p class="sdg-checkout-back"><a href="<?php echo esc_url( wc_get_cart_url() ); ?>">&larr; Back to cart</a></p>
		<?php endif; ?>
	</section>
</main>
<?php
sdg_document_close( 'shop' );
