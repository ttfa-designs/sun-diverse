<?php
/**
 * My Account.
 *
 * Signed out: the repo's login.html (Enduraplast), a full-screen sign-in.
 * The form is WooCommerce's login form (username, password, rememberme,
 * woocommerce-login-nonce, login), so WooCommerce still signs people in,
 * redirects them and fires the login hooks. The lost-password and
 * reset-password screens are WooCommerce's own forms inside the same card.
 *
 * Signed in: the shop header and footer around WooCommerce's account
 * navigation and endpoints (orders, addresses, account details), restyled.
 *
 * @package SunDiverseChild
 */

defined( 'ABSPATH' ) || exit;

$u = sdg_urls();

while ( have_posts() ) {
	the_post();
}

if ( ! is_user_logged_in() ) :
	$sdg_lost  = is_wc_endpoint_url( 'lost-password' );
	$sdg_logo  = sdg_img( 'enduraplast-logo.svg' );
	$sdg_reg   = 'yes' === get_option( 'woocommerce_enable_myaccount_registration' );
	sdg_document_open( 'auth' );
	?>
	<a class="skip-link" href="#sdgAuthCard">Skip to sign in</a>

	<main class="auth-shell" id="main">
		<section class="auth-story" aria-labelledby="authStoryTitle">
			<div class="auth-story__image" aria-hidden="true"></div>
			<div class="auth-story__shade" aria-hidden="true"></div>

			<a class="auth-brand" href="<?php echo esc_url( $u['shop'] ); ?>" aria-label="Enduraplast shop home">
				<img src="<?php echo esc_url( $sdg_logo ); ?>" alt="Enduraplast" width="1302" height="300">
			</a>

			<div class="auth-story__content">
				<p class="auth-eyebrow">Built for better projects</p>
				<h1 id="authStoryTitle">Your project desk,<br>in one place.</h1>
				<p class="auth-story__intro">Return to your orders, delivery addresses and account details.</p>

				<ul class="auth-benefits" aria-label="Account benefits">
					<li><?php echo sdg_icon( 'check' ); // phpcs:ignore WordPress.Security.EscapeOutput ?><span>Track your orders and deliveries</span></li>
					<li><?php echo sdg_icon( 'check' ); // phpcs:ignore WordPress.Security.EscapeOutput ?><span>Check out faster with saved addresses</span></li>
					<li><?php echo sdg_icon( 'check' ); // phpcs:ignore WordPress.Security.EscapeOutput ?><span>Get support from a coatings specialist</span></li>
				</ul>
			</div>

			<p class="auth-story__support">Project support <a href="tel:0696370582">069 637 0582</a></p>
		</section>

		<section class="auth-panel" aria-labelledby="loginTitle">
			<div class="auth-panel__topbar">
				<a href="<?php echo esc_url( $u['shop'] ); ?>"><?php echo sdg_icon( 'arrow-left' ); // phpcs:ignore WordPress.Security.EscapeOutput ?> Back to shop</a>
				<a href="<?php echo esc_url( $u['shop'] ); ?>" class="auth-panel__home" aria-label="Enduraplast shop home">
					<img src="<?php echo esc_url( $sdg_logo ); ?>" alt="Enduraplast" width="1302" height="300">
				</a>
			</div>

			<div class="auth-card" id="sdgAuthCard">
				<?php if ( $sdg_lost ) : ?>
					<p class="auth-kicker">Account recovery</p>
					<h2 id="loginTitle">Reset your password</h2>
					<div class="sdg-auth-wc">
						<?php echo do_shortcode( '[woocommerce_my_account]' ); ?>
					</div>
					<div class="auth-secondary">
						<p>Remembered it?</p>
						<a href="<?php echo esc_url( $u['account'] ); ?>">Back to sign in <?php echo sdg_icon( 'arrow-right' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></a>
					</div>
				<?php else : ?>
					<p class="auth-kicker">Account access</p>
					<h2 id="loginTitle">Welcome back</h2>
					<p class="auth-lead">Sign in to see your orders and continue shopping.</p>

					<?php do_action( 'woocommerce_before_customer_login_form' ); ?>

					<form class="woocommerce-form woocommerce-form-login login login-form" method="post" novalidate>
						<?php do_action( 'woocommerce_login_form_start' ); ?>

						<div class="form-field">
							<label for="username">Email address or username</label>
							<input id="username" name="username" type="text" autocomplete="username" placeholder="you@example.com" required value="<?php echo ( ! empty( $_POST['username'] ) && is_string( $_POST['username'] ) ) ? esc_attr( wp_unslash( $_POST['username'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing ?>">
						</div>

						<div class="form-field">
							<label for="password">Password</label>
							<div class="password-field">
								<input id="password" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" required>
								<button class="password-toggle" type="button" aria-label="Show password" aria-pressed="false" aria-controls="password"><?php echo sdg_icon( 'eye' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></button>
							</div>
						</div>

						<?php do_action( 'woocommerce_login_form' ); ?>

						<div class="form-options">
							<label class="remember-option">
								<input name="rememberme" type="checkbox" id="rememberme" value="forever">
								<span>Keep me signed in</span>
							</label>
							<a class="text-button" href="<?php echo esc_url( wp_lostpassword_url() ); ?>">Forgot password?</a>
						</div>

						<?php wp_nonce_field( 'woocommerce-login', 'woocommerce-login-nonce' ); ?>
						<button class="auth-submit" type="submit" name="login" value="<?php esc_attr_e( 'Log in', 'woocommerce' ); ?>">
							<span>Sign in</span>
							<?php echo sdg_icon( 'arrow-right' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
						</button>

						<?php do_action( 'woocommerce_login_form_end' ); ?>
					</form>

					<div class="auth-secondary">
						<p>New to Sun Diverse?</p>
						<?php if ( $sdg_reg ) : ?>
							<a href="<?php echo esc_url( add_query_arg( 'action', 'register', $u['account'] ) ); ?>">Create an account <?php echo sdg_icon( 'arrow-right' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></a>
						<?php else : ?>
							<a href="<?php echo esc_url( $u['shop'] ); ?>">Your account is created with your first order <?php echo sdg_icon( 'arrow-right' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></a>
						<?php endif; ?>
					</div>

					<div class="auth-secondary auth-secondary--compact">
						<p>Industry professional?</p>
						<a href="<?php echo esc_url( $u['contact'] ); ?>">Request a trade account <?php echo sdg_icon( 'arrow-right' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></a>
					</div>

					<p class="auth-note"><?php echo sdg_icon( 'circle-info' ); // phpcs:ignore WordPress.Security.EscapeOutput ?> Keep your account details private and sign out on shared devices.</p>

					<?php do_action( 'woocommerce_after_customer_login_form' ); ?>
				<?php endif; ?>
			</div>

			<p class="auth-legal">By continuing, you agree to use your account responsibly.</p>
		</section>
	</main>
	<?php
	sdg_document_close( 'auth' );
	return;
endif;

$sdg_user = wp_get_current_user();
sdg_document_open( 'shop' );
?>
<main id="main" class="sdg-account-page">
	<section class="flow-hero">
		<div class="container">
			<p class="section-kicker">MY ACCOUNT</p>
			<h1><?php echo esc_html( get_the_title( wc_get_page_id( 'myaccount' ) ) ); ?></h1>
			<p>Hello <?php echo esc_html( $sdg_user->first_name ? $sdg_user->first_name : $sdg_user->display_name ); ?>. Track your orders, manage delivery addresses and update your account details.</p>
		</div>
	</section>

	<section class="container flow-shell">
		<?php echo do_shortcode( '[woocommerce_my_account]' ); ?>
	</section>
</main>
<?php
sdg_document_close( 'shop' );
