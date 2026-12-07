<?php
/**
 * Any page, post or landing page without its own redesign template: the
 * ~2,270 Page Generator Pro location pages, /waterproofing-johannesburg/,
 * /our-services/, blog posts and the rest.
 *
 * Elementor-built pages are re-rendered in the design's style from their
 * own content (inc/elementor-render.php). Other pages show their content in
 * a design article. URLs, titles and Rank Math meta do not change.
 *
 * @package SunDiverseChild
 */

defined( 'ABSPATH' ) || exit;

the_post();
$sdg_id   = get_the_ID();
$sdg_data = sdg_el_data( $sdg_id );
$u        = sdg_urls();

sdg_document_open( 'home' );
?>
<main id="main" class="sdg-generic">
	<?php if ( $sdg_data ) : ?>
		<?php sdg_el_render_page( $sdg_id, $sdg_data, is_singular( 'post' ) ? 'SUN DIVERSE GROUP BLOG' : 'SUN DIVERSE GROUP' ); ?>
	<?php else : ?>
		<section class="page-hero sdg-el-hero">
			<div class="container">
				<p class="section-kicker light"><?php echo is_singular( 'post' ) ? 'SUN DIVERSE GROUP BLOG' : 'SUN DIVERSE GROUP'; ?></p>
				<h1><?php the_title(); ?></h1>
				<?php if ( is_singular( 'post' ) ) : ?>
					<p><?php echo esc_html( get_the_date() ); ?></p>
				<?php endif; ?>
			</div>
		</section>
		<section class="section">
			<div class="container">
				<article class="sdg-prose">
					<?php
					if ( is_attachment() ) {
						// Media pages: the file itself, then a link back to where it is used.
						echo '<figure class="sdg-el-image sdg-attachment">';
						echo wp_attachment_is_image( $sdg_id ) ? wp_get_attachment_image( $sdg_id, 'large' ) : '<a href="' . esc_url( wp_get_attachment_url( $sdg_id ) ) . '">' . esc_html( basename( (string) get_attached_file( $sdg_id ) ) ) . '</a>';
						if ( has_excerpt() ) {
							echo '<figcaption>' . wp_kses_post( get_the_excerpt() ) . '</figcaption>';
						}
						echo '</figure>';
						$sdg_parent = wp_get_post_parent_id( $sdg_id );
						if ( $sdg_parent && 'publish' === get_post_status( $sdg_parent ) ) {
							echo '<p><a href="' . esc_url( get_permalink( $sdg_parent ) ) . '">&larr; ' . esc_html( get_the_title( $sdg_parent ) ) . '</a></p>';
						}
					} elseif ( has_post_thumbnail() && is_singular( 'post' ) ) {
						echo '<figure class="sdg-el-image">';
						the_post_thumbnail( 'large' );
						echo '</figure>';
					}
					the_content();
					wp_link_pages();
					?>
				</article>
			</div>
		</section>
	<?php endif; ?>

	<section class="section">
		<div class="container">
			<div class="page-cta">
				<div>
					<h2>Ready to transform your walls?</h2>
					<p>Visit our Meadowdale showroom, shop online or ask our team for a project quote.</p>
				</div>
				<a class="btn btn-maroon" href="<?php echo esc_url( $u['quote'] ); ?>">Request a quote <?php echo sdg_icon( 'arrow-right' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></a>
			</div>
		</div>
	</section>
</main>
<?php
sdg_document_close( 'home' );
