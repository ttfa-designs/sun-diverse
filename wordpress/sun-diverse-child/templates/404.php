<?php
/**
 * Page not found, in the design's style. The 404 status is unchanged.
 *
 * @package SunDiverseChild
 */

defined( 'ABSPATH' ) || exit;

$u = sdg_urls();
sdg_document_open( 'home' );
?>
<main id="main" class="sdg-generic">
	<section class="page-hero sdg-el-hero">
		<div class="container">
			<p class="section-kicker light">ERROR 404</p>
			<h1>Page not found</h1>
			<p>The page you are looking for has moved or no longer exists.</p>
			<div class="sdg-el-hero-actions">
				<a class="btn btn-light" href="<?php echo esc_url( $u['home'] ); ?>">Back to home <?php echo sdg_icon( 'arrow-right' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></a>
				<a class="btn btn-outline" href="<?php echo esc_url( $u['shop'] ); ?>">Shop online</a>
			</div>
		</div>
	</section>
	<section class="section">
		<div class="container">
			<form class="sdg-site-search" role="search" method="get" action="<?php echo esc_url( $u['shop'] ); ?>">
				<label class="screen-reader-text" for="sdgSearch404">Search products</label>
				<input id="sdgSearch404" type="search" name="s" placeholder="Search products">
				<input type="hidden" name="post_type" value="product">
				<button class="btn btn-maroon" type="submit">Search</button>
			</form>
		</div>
	</section>
</main>
<?php
sdg_document_close( 'home' );
