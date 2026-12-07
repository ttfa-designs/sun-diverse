<?php
/**
 * /our-projects/ rendered as the repo's projects.html (1:1).
 *
 * @package SunDiverseChild
 */

defined( 'ABSPATH' ) || exit;

$u = sdg_urls();

$sdg_projects = array(
	array( 'coatings', 'enduraplast-project.jpeg', 'Enduraplast Coating', 'Enduraplast residential exterior' ),
	array( 'coatings', 'enduraplast-charcoal.jpg', 'Enduraplast Coating', 'Smooth Enduraplast & charcoal detailing' ),
	array( 'coatings', 'cement-wall-detail.jpg', 'Enduraplast Coating', 'Cementitious wall finish' ),
	array( 'coatings', 'cement-wall-coating.jpg', 'Enduraplast Coating', 'Exterior colour & texture' ),
	array( 'tiles', 'roof-before.jpeg', 'Tile Waterproofing', 'Roof before waterproofing' ),
	array( 'tiles', 'roof-waterproofing-process.jpeg', 'Tile Waterproofing', 'Waterproofing in progress' ),
	array( 'tiles', 'roof-waterproofing.jpeg', 'Tile Waterproofing', 'Roof tile waterproofing' ),
	array( 'corrugated', 'corrugated-roof.jpg', 'Corrugated Roofs', 'Corrugated roof waterproofing' ),
	array( 'corrugated', 'corrugated-roof-detail.jpeg', 'Corrugated Roofs', 'Corrugated roof protection' ),
	array( 'membranes', 'torch-on-silver.jpeg', 'Mineral & Torch On', 'Torch-on with silver UV paint' ),
	array( 'membranes', 'mineral-stone-torch-on.jpeg', 'Mineral & Torch On', 'Mineral stone torch-on membrane' ),
	array( 'membranes', 'bituminous-membrane.jpeg', 'Mineral & Torch On', 'Bituminous membrane application' ),
	array( 'membranes', 'torch-on-silver-detail.jpeg', 'Mineral & Torch On', 'Silver UV protective finish' ),
);
$sdg_filters  = array(
	'all'        => 'All Projects',
	'coatings'   => 'Enduraplast Coating',
	'tiles'      => 'Tile Waterproofing',
	'corrugated' => 'Corrugated Roofs',
	'membranes'  => 'Mineral & Torch On',
);

sdg_document_open( 'home' );
?>
<main id="main">
	<section class="page-hero projects-hero">
		<div class="container">
			<p class="section-kicker light">SUN DIVERSE GROUP</p>
			<h1>Our <em>Projects.</em></h1>
			<p>Explore our wall coatings and waterproofing work, from textured home exteriors to roof protection.</p>
		</div>
	</section>

	<section class="page-content container" aria-labelledby="project-gallery-title">
		<div class="section-heading">
			<div>
				<p class="section-kicker">COLOUR, TEXTURE &amp; PROTECTION</p>
				<h2 id="project-gallery-title">See Our Work</h2>
			</div>
			<p class="gallery-description">Get inspired by our finishes and explore the waterproofing process. Select a category or open a photo for a closer look.</p>
		</div>
		<div class="project-filters" role="group" aria-label="Filter projects by service" hidden>
			<?php foreach ( $sdg_filters as $sdg_key => $sdg_label ) : ?>
				<button type="button" data-project-filter="<?php echo esc_attr( $sdg_key ); ?>" aria-pressed="<?php echo 'all' === $sdg_key ? 'true' : 'false'; ?>" aria-controls="project-grid"><?php echo esc_html( $sdg_label ); ?></button>
			<?php endforeach; ?>
		</div>
		<p class="project-count" id="project-count" role="status" aria-live="polite">Showing all <?php echo count( $sdg_projects ); ?> projects</p>
		<div class="project-grid" id="project-grid">
			<?php foreach ( $sdg_projects as $sdg_p ) : ?>
				<article class="project-card" data-project-category="<?php echo esc_attr( $sdg_p[0] ); ?>">
					<a class="project-photo" href="<?php echo esc_url( sdg_img( $sdg_p[1] ) ); ?>" target="_blank" rel="noopener" aria-label="<?php echo esc_attr( sprintf( 'View %s photo (opens in a new tab)', $sdg_p[3] ) ); ?>">
						<img src="<?php echo esc_url( sdg_img( $sdg_p[1] ) ); ?>" alt="<?php echo esc_attr( $sdg_p[3] . ' — Sun Diverse Group project' ); ?>" loading="lazy">
						<span class="project-view" aria-hidden="true"><?php echo sdg_icon( 'expand' ); // phpcs:ignore ?></span>
					</a>
					<div class="project-caption">
						<p><?php echo esc_html( $sdg_p[2] ); ?></p>
						<h3><?php echo esc_html( $sdg_p[3] ); ?></h3>
					</div>
				</article>
			<?php endforeach; ?>
		</div>
		<div class="page-cta">
			<div>
				<h2>Let's Talk About Your Project</h2>
				<p>Speak to our team about decorative coatings or waterproofing for your space.</p>
			</div>
			<a class="btn btn-maroon" href="<?php echo esc_url( $u['shop'] ); ?>">Buy Now <?php echo sdg_icon( 'arrow-right' ); // phpcs:ignore ?></a>
		</div>
	</section>
</main>
<?php
sdg_document_close( 'home' );
