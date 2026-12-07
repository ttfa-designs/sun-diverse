<?php
/**
 * Homepage: a 1:1 port of the repo's index.html.
 *
 * SEO exceptions to the design, agreed with the owner:
 * - The visually hidden H1 carries the ranking Gamazine wording.
 * - One text band above the footer keeps the "Gamazine Factory Supply" copy
 *   and its internal links to the location and price pages.
 * Rank Math still supplies the title, description and schema via wp_head().
 *
 * @package SunDiverseChild
 */

defined( 'ABSPATH' ) || exit;

$u = sdg_urls();

$sdg_products = array(
	array( 'cherry-red-enduraplast-paint-bucket.jpg', 'Cherry Red Enduraplast Paint', 'ENDURAPLAST &middot; INTERIOR &amp; EXTERIOR' ),
	array( 'dark-chocolate-enduraplast-coating-bucket.jpg', 'Dark Chocolate Enduraplast Coating', 'ENDURAPLAST &middot; INTERIOR &amp; EXTERIOR' ),
	array( 'enduraglam-kalahari-paint-bucket.jpg', 'Enduraglam Kalahari Paint', 'ENDURAGLAM &middot; INTERIOR &amp; EXTERIOR' ),
	array( 'enduraglam-peppermint-paint-bucket.jpg', 'Enduraglam Peppermint Paint', 'ENDURAGLAM &middot; INTERIOR &amp; EXTERIOR' ),
);

$sdg_gallery = array(
	array( 'building3.jpg', 'Sun Diverse Group Enduraplast residential exterior project', 'RESIDENTIAL SPACES', 'gallery-tall', true ),
	array( 'enduraplast-charcoal.jpg', 'Smooth Enduraplast exterior with textured charcoal detailing', 'ENDURAPLAST &amp; CHARCOAL', '', false ),
	array( 'cement-wall-coating.jpg', 'Sun Diverse Group cementitious exterior wall coating project', 'CEMENTITIOUS COATINGS', '', false ),
	array( 'waterproof.jpg', 'Sun Diverse Group roof waterproofing work in progress', 'ROOF WATERPROOFING', '', false ),
	array( 'corrugated-roof.jpg', 'Sun Diverse Group waterproofing on a corrugated roof', 'CORRUGATED ROOF PROTECTION', '', false ),
);

$sdg_ext = sdg_icon( 'arrow-up-right-from-square' );

sdg_document_open( 'home' );
?>
<main id="main">
	<section class="hero" aria-labelledby="hero-title">
		<h1 class="visually-hidden" id="hero-title">Gamazine Paint Prices, Gamazine for Sale &amp; Gamazine Factory: decorative wall coatings, waterproofing &amp; damp proofing</h1>
		<div class="container hero-inner">
			<div class="hero-service-list">
				<a class="hero-service" href="<?php echo esc_url( $u['shop'] ); ?>">
					<img src="<?php echo esc_url( sdg_img( 'building1.jpg' ) ); ?>" alt="Enduraplast exterior wall coating" fetchpriority="high">
					<div><h2>Enduraplast Wall Coating</h2><p>Interior &amp; Exterior</p></div>
				</a>
				<a class="hero-service" href="<?php echo esc_url( $u['shop'] ); ?>">
					<img src="<?php echo esc_url( sdg_img( 'building2.jpg' ) ); ?>" alt="Enduraplast wall texture">
					<div><h2>Enduraplast Glam</h2><p>Interior Luxury</p></div>
				</a>
				<a class="hero-service" href="<?php echo esc_url( $u['waterproofing'] ); ?>">
					<img src="<?php echo esc_url( sdg_img( 'waterproof.jpg' ) ); ?>" alt="Roof waterproofing project">
					<div><h2>Waterproofing</h2><p>Water &amp; Damp Proofing Specialists</p></div>
				</a>
			</div>
		</div>
	</section>

	<section class="products section container home-products" id="products">
		<div class="section-heading">
			<div>
				<h2>Explore Our Products</h2>
				<p>Find the right finish for your space and shop our range online.</p>
			</div>
			<a class="btn btn-maroon" href="<?php echo esc_url( $u['shop'] ); ?>">Buy Now <span><?php echo $sdg_ext; // phpcs:ignore ?></span></a>
		</div>
		<div class="product-grid stock-grid">
			<?php foreach ( $sdg_products as $sdg_p ) : ?>
				<a class="product-card" href="<?php echo esc_url( $u['shop'] ); ?>">
					<div class="product-image product-image-bucket">
						<img loading="lazy" src="<?php echo esc_url( sdg_img( $sdg_p[0] ) ); ?>" alt="<?php echo esc_attr( $sdg_p[1] ); ?>">
					</div>
					<div class="product-caption">
						<div>
							<span><?php echo wp_kses_post( $sdg_p[2] ); ?></span>
							<h3><?php echo esc_html( $sdg_p[1] ); ?></h3>
						</div>
						<span><?php echo $sdg_ext; // phpcs:ignore ?></span>
					</div>
				</a>
			<?php endforeach; ?>
		</div>
		<p class="section-note">Our coatings come in a wide range of colours. Visit the online shop to explore the range.</p>
		<a class="text-link home-products-link" href="<?php echo esc_url( $u['shop'] ); ?>">EXPLORE ALL PRODUCTS <span><?php echo $sdg_ext; // phpcs:ignore ?></span></a>
	</section>

	<section class="services-section" id="services">
		<div class="container services-layout">
			<div class="services-panel">
				<h2>Our Special<br>Services</h2>
				<p class="services-intro">Practical solutions. Distinctive finishes. Quality craftsmanship.</p>
				<div class="service-list">
					<a href="<?php echo esc_url( $u['shop'] ); ?>">
						<span class="service-icon"><?php echo sdg_icon( 'paint-roller' ); // phpcs:ignore ?></span>
						<span><strong>Decorative Wall Coatings</strong><small>Enduraplast &amp; granite finishes</small></span>
						<span class="service-arrow"><?php echo $sdg_ext; // phpcs:ignore ?></span>
					</a>
					<a href="<?php echo esc_url( $u['waterproofing'] ); ?>">
						<span class="service-icon"><?php echo sdg_icon( 'house' ); // phpcs:ignore ?></span>
						<span><strong>Waterproofing</strong><small>Roof leaks, balconies &amp; moisture protection</small></span>
						<span class="service-arrow"><?php echo $sdg_ext; // phpcs:ignore ?></span>
					</a>
					<a href="<?php echo esc_url( $u['contact'] ); ?>">
						<span class="service-icon"><?php echo sdg_icon( 'droplet' ); // phpcs:ignore ?></span>
						<span><strong>Damp Proofing</strong><small>Protection for homes &amp; commercial buildings</small></span>
						<span class="service-arrow"><?php echo $sdg_ext; // phpcs:ignore ?></span>
					</a>
				</div>
			</div>
			<div class="services-image">
				<img loading="lazy" src="<?php echo esc_url( sdg_img( 'building2.jpg' ) ); ?>" alt="Sun Diverse Group smooth Enduraplast finish with charcoal detailing">
			</div>
		</div>
	</section>

	<section class="gallery-section section" id="projects">
		<div class="container">
			<div class="section-heading">
				<div><h2>The Look &amp; Feel</h2></div>
				<p class="gallery-description">Discover the beauty of considered colour, architectural detail and exceptional wall finishes.</p>
			</div>
			<div class="gallery-grid">
				<?php foreach ( $sdg_gallery as $sdg_g ) : ?>
					<a class="gallery-item <?php echo esc_attr( $sdg_g[3] ); ?>" href="<?php echo esc_url( $u['projects'] ); ?>">
						<img loading="lazy" src="<?php echo esc_url( sdg_img( $sdg_g[0] ) ); ?>" alt="<?php echo esc_attr( $sdg_g[1] ); ?>">
						<span><?php echo wp_kses_post( $sdg_g[2] ); ?><?php echo $sdg_g[4] ? ' ' . $sdg_ext : ''; // phpcs:ignore ?></span>
					</a>
				<?php endforeach; ?>
			</div>
			<p class="image-note">Featured coating and waterproofing projects from Sun Diverse Group.</p>
		</div>
	</section>

	<section class="showroom" id="showroom">
		<div class="container showroom-layout">
			<div>
				<h2>Visit Our Meadowdale Showroom.</h2>
				<p>Explore our Enduraplast range, compare colours and textures, and get expert advice on the finish that's right for your space.</p>
				<a class="btn btn-light" href="https://www.google.com/maps/search/?api=1&amp;query=98+Newton+Road+Meadowdale+Germiston" target="_blank" rel="noopener">Get Directions <span><?php echo $sdg_ext; // phpcs:ignore ?></span></a>
			</div>
			<div class="showroom-info">
				<span>OUR SHOWROOM</span>
				<strong>98 Newton Road<br>Meadowdale, Germiston<br>1614</strong>
				<span>OPENING HOURS</span>
				<strong>Monday &ndash; Friday<br>08:30 &ndash; 17:00</strong>
			</div>
		</div>
	</section>

	<section class="contact-section section container" id="contact">
		<div class="contact-copy">
			<h2>Ready to Transform Your Space?</h2>
			<p>Tell us what you have in mind. Whether it's a new coating, a renovation or waterproofing, we're here to help you take the next step.</p>
			<div class="contact-detail"><span>CALL US</span><a href="tel:+27696370582">069 637 0582</a></div>
			<div class="contact-detail"><span>EMAIL US</span><a href="mailto:info@sundiversegroup.co.za">info@sundiversegroup.co.za</a></div>
		</div>
		<form class="contact-form" id="quoteForm">
			<h3>Request a Free Quote</h3>
			<p>Fill in the details and we'll prepare your enquiry.</p>
			<div class="form-row">
				<label>Your Name <input name="name" type="text" autocomplete="name" required placeholder="Full name"></label>
				<label>Phone Number <input name="phone" type="tel" autocomplete="tel" required placeholder="Phone number"></label>
			</div>
			<label>Email Address <input name="email" type="email" autocomplete="email" required placeholder="Email address"></label>
			<label>What do you need?
				<select name="service" required>
					<option value="">Select a service</option>
					<option>Enduraplast Coatings</option>
					<option>Enduraplast</option>
					<option>Granite / Textured Coatings</option>
					<option>Waterproofing</option>
					<option>Damp Proofing</option>
					<option>Trade account application</option>
					<option>Other Enquiry</option>
				</select>
			</label>
			<label>Tell us about your project <textarea name="message" rows="4" placeholder="Your project details..."></textarea></label>
			<button class="btn btn-maroon" type="submit">Prepare Email Enquiry <span><?php echo $sdg_ext; // phpcs:ignore ?></span></button>
			<p class="form-note" id="formStatus" role="status">Your email application will open with the completed enquiry. No information is stored through this website.</p>
		</form>
	</section>

	<section class="section container gamazine-guide" aria-labelledby="gamazine-guide-title">
		<div class="section-heading">
			<div>
				<p class="section-kicker">YOUR PERFECT FINISH IN THREE STEPS</p>
				<h2 id="gamazine-guide-title">Looking For The Right Gamazine Paint?</h2>
				<p class="gamazine-guide-intro">Choose from our amazing array of Gamazine paint colours. We can do any colour you want. Chat with one of our experts and follow these simple steps to get your dream Gamazine paint.</p>
			</div>
		</div>
		<div class="gamazine-steps">
			<article class="gamazine-step">
				<span class="feature-icon" aria-hidden="true">01</span>
				<h3>Start A Live Chat With Us?</h3>
				<p>The first step is to chat to us or send an enquiry. You can also visit our showroom in Johannesburg, request a quote on our products and order directly.</p>
				<a class="text-link" href="<?php echo esc_url( $u['contact'] ); ?>">CHAT OR SEND AN ENQUIRY <span aria-hidden="true">&rarr;</span></a>
			</article>
			<article class="gamazine-step">
				<span class="feature-icon" aria-hidden="true">02</span>
				<h3>We Can Help You Choose The Right Product</h3>
				<p>After one of our team members has discussed exactly what you need, they will provide you with a quote or point you to the products that can quickly be bought and paid for online.</p>
				<a class="text-link" href="<?php echo esc_url( $u['quote'] ); ?>">REQUEST A QUOTE <span aria-hidden="true">&rarr;</span></a>
			</article>
			<article class="gamazine-step">
				<span class="feature-icon" aria-hidden="true">03</span>
				<h3>Shop Online and Get Fast Delivery</h3>
				<p>Choose to shop online and get fast delivery. Chat to us about buying from our partner sites as well.</p>
				<a class="text-link" href="<?php echo esc_url( $u['shop'] ); ?>">SHOP ONLINE <span aria-hidden="true">&rarr;</span></a>
			</article>
		</div>
	</section>

	<?php /* SEO band (owner-approved addition): keeps the ranking copy and internal links from the old homepage. */ ?>
	<section class="seo-band" aria-labelledby="supply-title">
		<div class="container seo-band-inner">
			<h2 id="supply-title">Gamazine Factory Supply Across South Africa</h2>
			<div class="seo-band-copy">
				<p>Sundiverse Group continues to expand its nationwide factory network, helping homeowners, contractors, developers and resellers source premium decorative wall coatings directly from trusted suppliers. Whether you are comparing products, looking for a nearby factory or planning your next project, our team can help you find the right decorative coating solution backed by expert advice and factory-direct pricing.</p>
				<p>Explore our growing network of factory locations, including our <a href="<?php echo esc_url( home_url( '/gamazine-factory-south-africa/' ) ); ?>">Gamazine Factory South Africa</a>, <a href="<?php echo esc_url( home_url( '/gamazine-factory-in-johannesburg/' ) ); ?>">Gamazine Factory Johannesburg</a>, <a href="<?php echo esc_url( home_url( '/gamazine-factory-east-london/' ) ); ?>">Gamazine Factory East London</a>, <a href="<?php echo esc_url( home_url( '/gamazine-factory-bedfordview/' ) ); ?>">Gamazine Factory Bedfordview</a>, <a href="<?php echo esc_url( home_url( '/gamazine-factory-meadowdale/' ) ); ?>">Gamazine Factory Meadowdale</a> and <a href="<?php echo esc_url( home_url( '/gamazine-factory-shop-pretoria/' ) ); ?>">Gamazine Factory Shop Pretoria</a>.</p>
				<p>If you&rsquo;re comparing products before purchasing, we also recommend viewing our <a href="<?php echo esc_url( home_url( '/gamazine-price-list-lenasia/' ) ); ?>">Gamazine Price List</a>, reviewing the latest <a href="<?php echo esc_url( home_url( '/20l-gamazine-prices-south-africa/' ) ); ?>">20L Gamazine Prices South Africa</a> and exploring our complete range of <a href="<?php echo esc_url( home_url( '/gamazine-paint-colours-south-africa/' ) ); ?>">Gamazine Paint Colours</a>. Customers looking for additional decorative finishes can browse our <a href="<?php echo esc_url( home_url( '/product-category/glamour-coat/' ) ); ?>">Glamour Coat Decorative Wall Coatings</a> for premium interior and exterior wall coating solutions.</p>
			</div>
		</div>
	</section>
</main>
<?php
sdg_document_close( 'home' );
