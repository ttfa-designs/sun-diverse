<?php
/**
 * /contact/ rendered as the repo's contact.html.
 *
 * Exceptions to 1:1, both to protect existing behaviour:
 * - The form is the page's existing Elementor form (it emails enquiries,
 *   runs reCAPTCHA and saves submissions), restyled to match the design.
 *   The design's mailto form is the fallback if Elementor is unavailable.
 * - The page's existing Gamazine FAQ is kept below the contact details.
 *
 * @package SunDiverseChild
 */

defined( 'ABSPATH' ) || exit;

$u       = sdg_urls();
$ext     = sdg_icon( 'arrow-up-right-from-square' );
$maps    = 'https://maps.google.com/?q=98+Newton+Road,+Meadowdale,+Germiston,+1614';
$page_id = get_queried_object_id();

$sdg_faq = array(
	array( 'Can I paint over Gamazine?', 'Yes, SDG has Gamazine paint that is customised to match your sample.' ),
	array( 'So I have to paint before using Gamazine?', 'For newly built structures it&rsquo;s advisable to prime the substrate with the colour that matches the Gamazine colour, as it helps save material.' ),
	array( 'Can I use Gamazine and not do waterproofing?', 'Substrates that have rising damp need to be treated prior to its application to restore this material.' ),
	array( 'What is the spread rate of Gamazine (How much does it cover)?', '8 sqm per 40 kg drum.' ),
	array( 'How long does Gamazine last?', 'It can last 10 to 15 years. It&rsquo;s important before application that the substrate is well prepared. For further advice, contact the office.' ),
);

sdg_document_open( 'home' );
?>
<main id="main">
	<section class="page-hero contact-hero">
		<div class="container">
			<p class="section-kicker light">LET'S WORK TOGETHER</p>
			<h1>Tell Us About<br><em>Your Project.</em></h1>
			<p>Whether you're exploring a new finish or need help protecting your property, our team is ready to talk.</p>
		</div>
	</section>

	<section class="page-content container">
		<div class="contact-section">
			<div class="contact-copy">
				<p class="section-kicker">GET IN TOUCH</p>
				<h2>Ready to Transform Your Space?</h2>
				<p>Tell us what you have in mind. Whether it's a new coating, a renovation or waterproofing, we're here to help you take the next step.</p>
				<div class="contact-detail"><span>CALL US</span><a href="tel:+27696370582">069 637 0582</a></div>
				<div class="contact-detail"><span>EMAIL US</span><a href="mailto:info@sundiversegroup.co.za">info@sundiversegroup.co.za</a></div>
				<div class="contact-detail"><span>VISIT US</span><a href="<?php echo esc_url( $maps ); ?>" target="_blank" rel="noopener">98 Newton Road, Meadowdale, Germiston 1614</a></div>
			</div>

			<div class="contact-form sdg-live-form">
				<h3>Request a Free Quote</h3>
				<p>Fill in the details and we'll get back to you.</p>
				<?php if ( ! sdg_render_elementor_widget( $page_id, '31759ec3' ) ) : ?>
					<form id="quoteForm" class="sdg-fallback-form">
						<div class="form-row">
							<label>Your Name <input name="name" type="text" autocomplete="name" required placeholder="Full name"></label>
							<label>Phone Number <input name="phone" type="tel" autocomplete="tel" required placeholder="Phone number"></label>
						</div>
						<label>Email Address <input name="email" type="email" autocomplete="email" required placeholder="Email address"></label>
						<label>What do you need?
							<select name="service" required>
								<option value="">Select a service</option>
								<option>Enduraplast Coatings</option>
								<option>Granite / Textured Coatings</option>
								<option>Waterproofing</option>
								<option>Damp Proofing</option>
								<option>Other Enquiry</option>
							</select>
						</label>
						<label>Tell us about your project <textarea name="message" rows="4" placeholder="Your project details..."></textarea></label>
						<button class="btn btn-maroon" type="submit">Prepare Email Enquiry <span><?php echo $ext; // phpcs:ignore ?></span></button>
						<p class="form-note" id="formStatus" role="status">Your email application will open with the completed enquiry.</p>
					</form>
				<?php endif; ?>
			</div>
		</div>

		<div class="page-contact-details">
			<div class="contact-detail"><span>SHOWROOM</span><a href="<?php echo esc_url( $maps ); ?>" target="_blank" rel="noopener">98 Newton Road<br>Meadowdale, Germiston 1614</a></div>
			<div class="contact-detail"><span>CALL</span><a href="tel:+27696370582">069 637 0582</a></div>
			<div class="contact-detail"><span>EMAIL</span><a href="mailto:info@sundiversegroup.co.za">info@sundiversegroup.co.za</a></div>
		</div>

		<section class="sdg-faq" aria-labelledby="faq-title">
			<p class="section-kicker">GAMAZINE QUESTIONS</p>
			<h2 id="faq-title">Frequently Asked Questions</h2>
			<div class="accordion">
				<?php foreach ( $sdg_faq as $sdg_q ) : ?>
					<details class="accordion-item">
						<summary class="accordion-trigger"><?php echo esc_html( $sdg_q[0] ); ?><span aria-hidden="true">+</span></summary>
						<div class="accordion-panel"><p><?php echo wp_kses_post( $sdg_q[1] ); ?></p></div>
					</details>
				<?php endforeach; ?>
			</div>
		</section>
	</section>
</main>
<?php
sdg_document_close( 'home' );
