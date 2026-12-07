<?php
/**
 * /services/ rendered as the repo's about.html ("About us" in the nav).
 *
 * SEO: the URL and Rank Math title stay. The page's existing services copy
 * is kept in one band above the footer, styled like the design.
 *
 * @package SunDiverseChild
 */

defined( 'ABSPATH' ) || exit;

$u   = sdg_urls();
$ext = sdg_icon( 'arrow-up-right-from-square' );

sdg_document_open( 'home' );
?>
<main id="main">
	<section class="page-hero about-hero">
		<div class="container">
			<p class="section-kicker light">ABOUT SUN DIVERSE GROUP</p>
			<h1>Welcome To<br><em>Sun Diverse Group</em></h1>
			<p>We help make South African homes and businesses more distinctive, one finish at a time.</p>
		</div>
	</section>

	<section class="about about-director container" aria-labelledby="director-title">
		<div class="about-media">
			<img class="director-portrait" src="<?php echo esc_url( sdg_img( 'director2.png' ) ); ?>" alt="Sun Diverse Group director Mmatsatsi Rampa">
		</div>
		<div class="about-content">
			<p class="section-kicker">MEET OUR DIRECTOR</p>
			<h2 id="director-title">Mmatsatsi Rampa</h2>
			<div class="accent-line"></div>
			<p>We specialise in manufacturing wall coatings, including Enduraplast paint, Granite coating, Glamour Coat Paint and various textured paints. We also specialise in building projects, including waterproofing for roof leaks and damp proofing for residential and commercial properties, with guaranteed workmanship. We are a <strong>100% black female-owned entity.</strong></p>
			<p>Mmatsatsi Rampa, a Soweto-born entrepreneur and mother to an energetic son, developed an interest in building finishes at an early age. This passion led her to pursue supplying wall coating products. After her studies, she knew she wanted to start something that would fulfil her daily and allow her to transform customers&rsquo; wall textures.</p>
			<p>With years of experience in sales and marketing, Mmatsatsi plans to grow Sun Diverse Group by providing first-class service delivery for all things Enduraplast paint.</p>
			<a class="text-link" href="<?php echo esc_url( $u['contact'] ); ?>">TALK TO OUR TEAM <span><?php echo $ext; // phpcs:ignore ?></span></a>
		</div>
	</section>

	<section class="showroom">
		<div class="container showroom-layout">
			<div>
				<p class="section-kicker light">COME AND MEET US</p>
				<h2>Visit Us At Our New Premises</h2>
				<p>We&rsquo;re excited to announce the opening of our brand-new <strong>Sun Diverse Group showroom</strong>! Come and experience our full range of <strong>Enduraplast</strong> and <strong>Glamour Coat</strong> paints in person. See the vibrant colours, feel the textures and choose the perfect finish for your space with confidence.</p>
				<p>Our showroom gives you the chance to visualise the final look before you buy, while enjoying <strong>factory-direct prices</strong>. Whether you&rsquo;re renovating or building from scratch, we&rsquo;re here to bring your vision to life. Visit us today and let our team help you make the right choice for your walls!</p>
				<a class="btn btn-light" href="<?php echo esc_url( $u['contact'] ); ?>">Get Directions <span><?php echo $ext; // phpcs:ignore ?></span></a>
			</div>
			<div class="showroom-info">
				<span>OUR SHOWROOM</span>
				<strong>98 Newton Road<br>Meadowdale, Germiston<br>1614</strong>
				<span>CALL US</span>
				<strong>069 637 0582</strong>
				<span>EMAIL US</span>
				<strong>info@sundiversegroup.co.za</strong>
			</div>
		</div>
	</section>

	<section class="section container factory-supply" aria-labelledby="factory-supply-title">
		<figure class="about-product-image">
			<img src="<?php echo esc_url( sdg_img( 'berry.jpg' ) ); ?>" alt="Enduraplast decorative wall coating bucket in Cherry Red" width="1000" height="1250" loading="lazy">
			<figcaption>Colour. Texture. Lasting protection.</figcaption>
		</figure>
		<div class="about-product-copy">
			<p class="section-kicker">FACTORY-DIRECT COATINGS</p>
			<h2 id="factory-supply-title">Enduraplast, made for your space.</h2>
			<p>Bring your walls to life with Enduraplast decorative wall coatings. From rich colours to distinctive textures, our range helps homeowners, contractors and developers create beautiful interior and exterior finishes.</p>
			<p>We combine quality products, factory-direct pricing and practical advice to help you choose the right coating for your next project, wherever you are in South Africa.</p>
			<ul class="about-product-benefits">
				<li><?php echo sdg_icon( 'paint-roller' ); // phpcs:ignore ?> Decorative colours &amp; textures</li>
				<li><?php echo sdg_icon( 'house' ); // phpcs:ignore ?> Interior &amp; exterior finishes</li>
				<li><?php echo sdg_icon( 'comments' ); // phpcs:ignore ?> Expert product advice</li>
			</ul>
			<a class="btn btn-maroon" href="<?php echo esc_url( $u['shop'] ); ?>">Shop Enduraplast <?php echo sdg_icon( 'arrow-right' ); // phpcs:ignore ?></a>
		</div>
	</section>

	<section class="gallery-section section" aria-label="Our vision and products">
		<div class="container about-values">
			<article class="page-card">
				<div class="feature-icon"><?php echo sdg_icon( 'eye' ); // phpcs:ignore ?></div>
				<h2>Our Vision</h2>
				<p>Our vision is to continue growing our footprint year on year in residential and commercial markets, nationally and across the rest of Africa. We aim to be the preferred wall coating and Enduraplast paint manufacturer, and the preferred waterproofing and damp proofing specialist.</p>
				<p>This will be achieved through our contractors certification programme, which empowers emerging contractors with training to deliver world-class service to our customers and become independent resellers of our Enduraplast and selected products.</p>
			</article>
			<article class="page-card">
				<div class="feature-icon"><?php echo sdg_icon( 'paint-roller' ); // phpcs:ignore ?></div>
				<h2>Our Products</h2>
				<p>With quality at the core of our values, our manufactured wall coatings are SABS (ISO 9000:2015) approved to meet the highest standards. Sun Diverse Group is a reputable manufacturer of Glamour Coat paint, Enduraplast paint and more, providing impeccable service delivery to our clients.</p>
				<p>We maintain these high standards by ensuring that all assignments are supervised, so we continuously comply with the standards we have set for our organisation.</p>
			</article>
		</div>
	</section>

	<?php /* SEO band: the existing /services/ copy, kept so the page keeps its content. */ ?>
	<section class="seo-band" aria-labelledby="services-title">
		<div class="container seo-band-inner">
			<h2 id="services-title">Our Services</h2>
			<div class="seo-band-copy">
				<h3>Building</h3>
				<p>Our building solutions are tailor made for quick and efficient construction to reduce assembly time. These solutions are Temporary Relocation Unit (TRU) / Alternative Building Technologies (ABT).</p>
				<h3>Waterproofing</h3>
				<p>We provide guaranteed solutions for roofs (incl. tiled, corrugated and concrete slabs, roof garden etc), balconies, foundations, basements, ponds and extend our services to offer roof painting as well. See <a href="<?php echo esc_url( $u['waterproofing'] ); ?>">waterproofing in Johannesburg</a>.</p>
				<h3>Gamazine / Glamour Coat</h3>
				<p>Both these textured coatings, including Granite/Glamour coat, Vertical, Smooth and Circular Gamazine, provide an alternative to conventional paint. Used both for interior and exterior application leaving your establishment looking newer for longer.</p>
				<h3>Our Project Management Philosophy</h3>
				<p>Effective communication on site, supervise closely on quality of work undertaken at all stages to ensure integrity and conformation to required standards. Detailed pictorial reports are supplied upon quotation, and project completion, stages. Guaranteed systems from 2 years to 20 years. Our work process: wall / site assessment, diagnosis of the affected area, then recommendations and a quote.</p>
			</div>
		</div>
	</section>
</main>
<?php
sdg_document_close( 'home' );
