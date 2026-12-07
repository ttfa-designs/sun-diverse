<?php
/**
 * Cart, in the repo's checkout.html / cart drawer style (Enduraplast shop
 * branding), built on WooCommerce's own cart form.
 *
 * Kept from WooCommerce so the store behaves the same:
 * - The form posts to the cart URL with cart[key][qty], update_cart, the
 *   coupon field and the woocommerce-cart nonce, so cart.js still updates
 *   quantities, removes lines and applies coupons over AJAX.
 * - Totals, shipping and the shipping calculator come from
 *   woocommerce_cart_collaterals (cart-totals.php), and the Proceed to
 *   checkout button from woocommerce_proceed_to_checkout.
 * - Every cart action hook still fires, for plugins.
 *
 * @package SunDiverseChild
 */

defined( 'ABSPATH' ) || exit;

$u = sdg_urls();

sdg_document_open( 'shop' );
?>
<main id="main" class="sdg-cart-page">
	<section class="flow-hero">
		<div class="container">
			<p class="section-kicker">YOUR ORDER</p>
			<h1><?php echo esc_html( get_the_title( wc_get_page_id( 'cart' ) ) ); ?></h1>
			<p>Review your products and quantities, then continue to checkout and pay securely with Bob Pay.</p>
		</div>
	</section>

	<section class="container flow-shell">
		<div class="stepper" aria-label="Checkout progress">
			<div class="step active" aria-current="step">Cart review</div>
			<div class="step">Customer</div>
			<div class="step">Delivery &amp; review</div>
			<div class="step">Payment</div>
		</div>

		<div class="woocommerce">
			<?php if ( WC()->cart->is_empty() ) : ?>
				<?php
				// The design's empty state below replaces WooCommerce's one-line message.
				remove_action( 'woocommerce_cart_is_empty', 'wc_empty_cart_message', 10 );
				do_action( 'woocommerce_cart_is_empty' );
				?>
				<div class="wc-empty-cart-message cart-empty sdg-cart-empty">
					<?php echo sdg_icon( 'cart-shopping' ); // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG. ?>
					<h2>Your cart is empty.</h2>
					<p>Browse the coating catalogue to add products, or ask us for a project quote.</p>
					<?php if ( wc_get_page_id( 'shop' ) > 0 ) : ?>
						<a class="btn btn-maroon" href="<?php echo esc_url( apply_filters( 'woocommerce_return_to_shop_redirect', wc_get_page_permalink( 'shop' ) ) ); ?>">Return to the shop</a>
					<?php endif; ?>
				</div>
			<?php else : ?>
				<?php do_action( 'woocommerce_before_cart' ); ?>
				<div class="checkout-layout sdg-cart-layout">
					<form class="woocommerce-cart-form" action="<?php echo esc_url( wc_get_cart_url() ); ?>" method="post">
						<?php do_action( 'woocommerce_before_cart_table' ); ?>
						<div class="form-section">
							<h2>Review your cart</h2>
							<div class="shop_table cart woocommerce-cart-form__contents sdg-cart-lines">
								<?php do_action( 'woocommerce_before_cart_contents' ); ?>
								<?php
								foreach ( WC()->cart->get_cart() as $cart_item_key => $cart_item ) :
									$_product   = apply_filters( 'woocommerce_cart_item_product', $cart_item['data'], $cart_item, $cart_item_key );
									$product_id = apply_filters( 'woocommerce_cart_item_product_id', $cart_item['product_id'], $cart_item, $cart_item_key );
									$item_name  = $_product ? $_product->get_name() : '';

									if ( ! $_product || ! $_product->exists() || $cart_item['quantity'] <= 0 || ! apply_filters( 'woocommerce_cart_item_visible', true, $cart_item, $cart_item_key ) ) {
										continue;
									}
									$permalink = apply_filters( 'woocommerce_cart_item_permalink', $_product->is_visible() ? $_product->get_permalink( $cart_item ) : '', $cart_item, $cart_item_key );
									$thumbnail = apply_filters( 'woocommerce_cart_item_thumbnail', $_product->get_image( 'woocommerce_thumbnail' ), $cart_item, $cart_item_key );
									$kicker    = sdg_product_kicker( wc_get_product( $product_id ) );
									?>
									<article class="cart-line woocommerce-cart-form__cart-item <?php echo esc_attr( apply_filters( 'woocommerce_cart_item_class', 'cart_item', $cart_item, $cart_item_key ) ); ?>">
										<div class="cart-line-image product-thumbnail">
											<?php
											if ( $permalink ) {
												printf( '<a href="%s" tabindex="-1" aria-hidden="true">%s</a>', esc_url( $permalink ), $thumbnail ); // phpcs:ignore WordPress.Security.EscapeOutput
											} else {
												echo $thumbnail; // phpcs:ignore WordPress.Security.EscapeOutput
											}
											?>
										</div>
										<div class="cart-line-details product-name" data-title="<?php esc_attr_e( 'Product', 'woocommerce' ); ?>">
											<?php if ( $kicker ) : ?>
												<p class="cart-line-kicker"><?php echo esc_html( $kicker ); ?></p>
											<?php endif; ?>
											<h3>
												<?php
												if ( $permalink ) {
													echo wp_kses_post( apply_filters( 'woocommerce_cart_item_name', sprintf( '<a href="%s">%s</a>', esc_url( $permalink ), $item_name ), $cart_item, $cart_item_key ) );
												} else {
													echo wp_kses_post( apply_filters( 'woocommerce_cart_item_name', $item_name, $cart_item, $cart_item_key ) . '&nbsp;' );
												}
												?>
											</h3>
											<?php
											do_action( 'woocommerce_after_cart_item_name', $cart_item, $cart_item_key );
											echo wc_get_formatted_cart_item_data( $cart_item ); // phpcs:ignore WordPress.Security.EscapeOutput
											if ( $_product->backorders_require_notification() && $_product->is_on_backorder( $cart_item['quantity'] ) ) {
												echo wp_kses_post( apply_filters( 'woocommerce_cart_item_backorder_notification', '<p class="backorder_notification">' . esc_html__( 'Available on backorder', 'woocommerce' ) . '</p>', $product_id ) );
											}
											?>
											<p class="cart-line-price product-price">
												<?php echo apply_filters( 'woocommerce_cart_item_price', WC()->cart->get_product_price( $_product ), $cart_item, $cart_item_key ); // phpcs:ignore WordPress.Security.EscapeOutput ?> each
											</p>
											<div class="product-quantity" data-title="<?php esc_attr_e( 'Quantity', 'woocommerce' ); ?>">
												<?php
												if ( $_product->is_sold_individually() ) {
													$min_quantity = 1;
													$max_quantity = 1;
												} else {
													$min_quantity = 0;
													$max_quantity = $_product->get_max_purchase_quantity();
												}
												$product_quantity = woocommerce_quantity_input(
													array(
														'input_name'   => "cart[{$cart_item_key}][qty]",
														'input_value'  => $cart_item['quantity'],
														'max_value'    => $max_quantity,
														'min_value'    => $min_quantity,
														'product_name' => $item_name,
													),
													$_product,
													false
												);
												echo apply_filters( 'woocommerce_cart_item_quantity', $product_quantity, $cart_item_key, $cart_item ); // phpcs:ignore WordPress.Security.EscapeOutput
												?>
											</div>
										</div>
										<div class="cart-line-total">
											<strong class="product-subtotal" data-title="<?php esc_attr_e( 'Subtotal', 'woocommerce' ); ?>">
												<?php echo apply_filters( 'woocommerce_cart_item_subtotal', WC()->cart->get_product_subtotal( $_product, $cart_item['quantity'] ), $cart_item, $cart_item_key ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
											</strong>
											<span class="product-remove">
												<?php
												echo apply_filters( // phpcs:ignore WordPress.Security.EscapeOutput
													'woocommerce_cart_item_remove_link',
													sprintf(
														'<a role="button" href="%s" class="remove remove-line" aria-label="%s" data-product_id="%s" data-product_sku="%s">%s</a>',
														esc_url( wc_get_cart_remove_url( $cart_item_key ) ),
														/* translators: %s is the product name */
														esc_attr( sprintf( __( 'Remove %s from cart', 'woocommerce' ), wp_strip_all_tags( $item_name ) ) ),
														esc_attr( $product_id ),
														esc_attr( $_product->get_sku() ),
														sdg_icon( 'xmark' ) . '<span class="sdg-remove-label">Remove</span>'
													),
													$cart_item_key
												);
												?>
											</span>
										</div>
									</article>
								<?php endforeach; ?>

								<?php do_action( 'woocommerce_cart_contents' ); ?>

								<div class="actions sdg-cart-actions">
									<?php if ( wc_coupons_enabled() ) : ?>
										<div class="coupon">
											<label for="coupon_code">Coupon code</label>
											<div class="sdg-coupon-row">
												<input type="text" name="coupon_code" class="input-text" id="coupon_code" value="" placeholder="Enter coupon code" />
												<button type="submit" class="btn secondary-action" name="apply_coupon" value="<?php esc_attr_e( 'Apply coupon', 'woocommerce' ); ?>">Apply</button>
											</div>
											<?php do_action( 'woocommerce_cart_coupon' ); ?>
										</div>
									<?php endif; ?>
									<div class="sdg-cart-buttons">
										<a class="sdg-continue" href="<?php echo esc_url( $u['shop'] ); ?>">&larr; Continue shopping</a>
										<button type="submit" class="btn secondary-action" name="update_cart" value="<?php esc_attr_e( 'Update cart', 'woocommerce' ); ?>">Update cart</button>
									</div>
									<?php do_action( 'woocommerce_cart_actions' ); ?>
									<?php wp_nonce_field( 'woocommerce-cart', 'woocommerce-cart-nonce' ); ?>
								</div>

								<?php do_action( 'woocommerce_after_cart_contents' ); ?>
							</div>
						</div>
						<?php do_action( 'woocommerce_after_cart_table' ); ?>
					</form>

					<?php do_action( 'woocommerce_before_cart_collaterals' ); ?>
					<aside class="summary-card cart-collaterals">
						<?php do_action( 'woocommerce_cart_collaterals' ); ?>
						<p class="sdg-cart-note">Delivery charges are confirmed before payment. Need project quantities? <a href="<?php echo esc_url( $u['quote'] ); ?>">Request a quote</a>.</p>
					</aside>
				</div>
				<?php do_action( 'woocommerce_after_cart' ); ?>
			<?php endif; ?>
		</div>
	</section>
</main>
<?php
sdg_document_close( 'shop' );
