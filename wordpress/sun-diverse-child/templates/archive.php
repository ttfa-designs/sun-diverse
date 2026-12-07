<?php
/**
 * Blog index (/blog/), post categories, tags, author and date archives, and
 * site search (product search keeps the catalogue template).
 *
 * @package SunDiverseChild
 */

defined( 'ABSPATH' ) || exit;

if ( is_search() ) {
	/* translators: %s: search terms */
	$sdg_title = sprintf( 'Results for “%s”', get_search_query() );
	$sdg_kick  = 'SEARCH';
} elseif ( is_home() ) {
	$sdg_title = get_the_title( (int) get_option( 'page_for_posts' ) );
	$sdg_kick  = 'SUN DIVERSE GROUP BLOG';
} else {
	$sdg_title = wp_strip_all_tags( get_the_archive_title() );
	$sdg_kick  = 'SUN DIVERSE GROUP BLOG';
}
$sdg_desc = is_archive() ? get_the_archive_description() : '';

sdg_document_open( 'home' );
?>
<main id="main" class="sdg-generic">
	<section class="page-hero sdg-el-hero">
		<div class="container">
			<p class="section-kicker light"><?php echo esc_html( $sdg_kick ); ?></p>
			<h1><?php echo esc_html( $sdg_title ); ?></h1>
			<?php if ( $sdg_desc ) : ?>
				<div class="sdg-el-hero-lead"><?php echo wp_kses_post( $sdg_desc ); ?></div>
			<?php endif; ?>
		</div>
	</section>

	<section class="section">
		<div class="container">
			<?php if ( is_search() ) : ?>
				<form class="sdg-site-search" role="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>">
					<label class="screen-reader-text" for="sdgSearch">Search the site</label>
					<input id="sdgSearch" type="search" name="s" value="<?php echo esc_attr( get_search_query() ); ?>" placeholder="Search the site">
					<button class="btn btn-maroon" type="submit">Search</button>
				</form>
			<?php endif; ?>

			<?php if ( have_posts() ) : ?>
				<div class="sdg-post-grid">
					<?php
					while ( have_posts() ) :
						the_post();
						?>
						<article class="page-card sdg-post-card">
							<?php if ( has_post_thumbnail() ) : ?>
								<a class="sdg-post-thumb" href="<?php the_permalink(); ?>" tabindex="-1" aria-hidden="true"><?php the_post_thumbnail( 'medium_large', array( 'loading' => 'lazy' ) ); ?></a>
							<?php endif; ?>
							<p class="sdg-post-meta"><?php echo esc_html( 'post' === get_post_type() ? get_the_date() : get_post_type_object( get_post_type() )->labels->singular_name ); ?></p>
							<h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
							<p><?php echo esc_html( wp_trim_words( get_the_excerpt(), 28 ) ); ?></p>
							<a class="text-link" href="<?php the_permalink(); ?>">Read more <?php echo sdg_icon( 'arrow-right' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></a>
						</article>
					<?php endwhile; ?>
				</div>
				<nav class="woocommerce-pagination" aria-label="Pagination">
					<?php
					echo paginate_links( // phpcs:ignore WordPress.Security.EscapeOutput
						array(
							'type'      => 'list',
							'prev_text' => '&larr;',
							'next_text' => '&rarr;',
						)
					);
					?>
				</nav>
			<?php else : ?>
				<div class="empty-results">
					<h2>Nothing found</h2>
					<p>Try another search, or browse the shop.</p>
					<a class="btn btn-maroon" href="<?php echo esc_url( sdg_urls()['shop'] ); ?>">Go to the shop</a>
				</div>
			<?php endif; ?>
		</div>
	</section>
</main>
<?php
sdg_document_close( 'home' );
