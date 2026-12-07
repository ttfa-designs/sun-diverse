# Homepage and shop staging pilot

## Production baseline

Captured on 7 December 2026. The [production sitemap baseline](production-sitemap-baseline.json) records 2,319 distinct URLs across 15 child sitemaps. The [sample inventory](url-inventory.csv) records ten pages that returned HTTP 200 without redirecting, pointed their canonicals at their own production URLs, and were listed in the sitemap. Sitemap inclusion does not prove indexing or ranking. Use Search Console to identify high-traffic URLs and capture their clicks, impressions, and queries before release.

| Page | URL to preserve | Existing title | Structured data to check |
| --- | --- | --- | --- |
| Homepage | `/` | Gamazine Paint Prices, Gamazine for sale, Gamazine Factory | WebSite and WebPage |
| Shop | `/shop/` | Shop - Sun Diverse Group | CollectionPage and business entity |
| Product sample | `/product/sdg-glamour-coat-multi-grey/` | SDG Glamour Coat - Multi Grey - Sun Diverse Group | Product, Offer, and ItemPage |

## First staging build

- Use the existing WordPress homepage and WooCommerce shop archive. Keep OceanWP and Elementor active while assessing how much of the merged design can be implemented through the current templates. Scope the first visual changes to the homepage and shop.
- Homepage: adapt the approved hero, navigation, featured product presentation, and contact calls to action. Preserve substantive copy about Gamazine, pricing, factory supply and the showroom, along with the links to location, colour, and pricing guides.
- Shop: reproduce the merged layout and filtering where practical using WooCommerce products. Product links, categories, stock, prices, cart and checkout should continue to use WooCommerce. Reconcile the Enduraplast and existing Gamazine listings before changing product names, pack sizes, prices, or slugs.
- Keep Rank Math responsible for SEO output. Retain titles, descriptions, canonicals and existing structured data during the first visual pass. Check the existing repeated quiz/promo H1 separately before changing heading markup across the site.

## Acceptance checks before publishing

- Confirm the staging site is access-controlled and excluded from indexing. Verify production email, payment and tracking integrations cannot fire from staging tests.
- Compare the sitemap URL set with the production baseline. Review any removal, redirect or canonical change explicitly. Check rendered main content, internal links, metadata, and structured data for the homepage, shop and sampled product and landing pages. Use Search Console for the ranking baseline.
- Verify the mobile and desktop homepage and shop, product pages, cart, accounts, delivery rates, checkout, Bob Pay sandbox callbacks, stock updates, staff order visibility and transactional email. Test plugin and database updates separately from the redesign so a checkout regression can be isolated.
- Publish the approved templates and configuration only. Keep production orders, customers and WooCommerce transaction data in the live database. Confirm current backups and a tested restore procedure before rollout.

## WordPress-only staging setup

Use the signed-in WordPress Admin. The owner approved [WP STAGING](https://wordpress.org/plugins/wp-staging/) and installed and activated it. The first backup attempt timed out. On retry, the owner ran the full local backup and WP STAGING displayed **Backup Complete**. A restore rehearsal is still pending. The next step is to create a private clone and verify that unauthenticated requests cannot reach it, it is excluded from indexing, and outbound production integrations are isolated before testing the homepage and shop.

The hosted clone wizard was inspected before submitting it. WP STAGING Free showed email, WordPress cron and WooCommerce scheduled actions as always on, with controls gated behind Pro. The clone was not started. Use an isolated local WordPress restore with outbound integrations blocked or a hosted staging configuration with those controls enabled before the first request.

The owner approved the local restore on this Mac and downloaded the 1.80 GB single-site backup from 7 December 2026. The archive and extracted data stay outside Git. File checksums passed for 40,240 content files and the database export. The local restore uses freshly generated WordPress configuration and certificates. Production web-root files, TLS files and host-specific drop-ins were excluded.

The preview uses `https://sun-diverse-preview.local/` on Mac loopback. Docker exposes only the local web server. The PHP and database containers are on an internal network. A direct outbound connection and an external DNS lookup both failed from PHP before importing the backup. Keep the isolated Compose configuration when restarting the clone. A WP Staging Desktop reset can regenerate the configuration. Check that the site and admin URLs target the local copy, cron and WooCommerce background actions cannot reach production, and email is captured locally. Record evidence of a successful restore before changing the homepage or shop.

### Local restore verified (7 December 2026)

- Database rolled back point: `~/wpstaging/sites/sun-diverse-preview.local/data/pre-url-rewrite.sql.gz` (taken before the URL rewrite).
- `home` and `siteurl` rewritten to `https://sun-diverse-preview.local` with WP-CLI `search-replace --precise` (about 17,700 replacements). `guid` and `wp_rank_math_analytics_inspections` were left untouched so the Search Console inspection data keeps the production URLs as a ranking reference.
- `blog_public` set to 0. Homepage, shop and sampled product return 200 with `noindex, nofollow`. Titles match the production baseline.
- Bob Pay switched to sandbox (`dev = yes`) and its live API key and passphrase blanked in the copy only.
- Deactivated in the copy only: Facebook for WooCommerce, Google Listings & Ads, Site Kit, PixelYourSite, Tawk.to, Wordfence, W3 Total Cache.
- Isolation evidence: `wp_mail()` landed in Mailpit (1 message captured, nothing sent). A raw PHP request to the Bob Pay API failed, DNS for the production domain did not resolve, and `wp_remote_get()` was refused by `WP_HTTP_BLOCK_EXTERNAL`.
- Remaining links to the live domain in rendered pages are only the `info@sundiversegroup.co.za` contact address.

### Redesign on the private copy (7 December 2026)

Built as an OceanWP child theme in [wordpress/sun-diverse-child/](../../wordpress/sun-diverse-child/), deployed to the local copy by copying the folder into `wp-content/themes/`. It renders the repo's `index.html` and `shop.html` 1:1 on the homepage and the WooCommerce catalogue (shop, product categories, product search). Every other page still uses OceanWP and Elementor.

Owner decisions:
- Homepage keeps the Gamazine ranking signals: the H1 is visually hidden (as in the design) and carries the Gamazine wording, and one "Gamazine Factory Supply Across South Africa" band above the footer keeps the location and price-guide links. The "Welcome" section from the old homepage was dropped.
- Catalogue uses the Enduraplast navy branding from `shop.html`. Product names, images and prices still come from WooCommerce (SDG Glamour Coat / Gamazine at R550), so reconcile the catalogue before launch.
- Menu uses the design's labels mapped to existing URLs: About us → `/services/`, Our ranges → `/gamazine-paint-colours-south-africa/`. No URLs were added or changed.

Checks run on the copy:
- Same Rank Math title, meta description and schema types on `/` and `/shop/`. `/shop/page/2/` and `/shop/page/3/` return 200, `/shop/page/4/` 404, as before (12 per page).
- Homepage no longer links directly to the eight featured Gamazine product pages and two Gamazine category pages (the design's product cards link to `/shop/`). They remain linked from the catalogue. Watch these in Search Console after launch.
- Card price label follows the store tax setting ("ex. VAT"); the design's "VAT included" would be wrong for this store.
- The design's Application, Coating type, Colour availability and Purchase type filters need WooCommerce product attributes; only Product category is shown until those exist.
- The site-wide Elementor popups (the "Also available at Makro…" bar and the quiz popup with its own H1) still load on every page, as on the live site.

### Inner pages, product page and cart (7 December 2026)

The redesign now also covers these pages. Their URLs and Rank Math titles are unchanged.

| Page | URL | Design file |
|---|---|---|
| About us | `/services/` | `about.html` |
| Our ranges | `/gamazine-paint-colours-south-africa/` | `products.html` |
| Projects | `/our-projects/` | `projects.html` |
| Contact | `/contact/` | `contact.html` |
| Single product | every product URL | `product.html` |
| Cart | `/cart/` | `checkout.html` plus the cart drawer |

- **About us and Our ranges:** the old SEO copy and links are kept in a styled band on each page.
- **Contact:** the page still uses the existing Elementor form (it emails rampa@, uses reCAPTCHA v3 and keeps its submission history), restyled to match the design. Five Gamazine FAQs were added.
- **Single product:**
  - The product name is the H1, and the full product description stays on the page in the open "Product overview" panel.
  - Add to cart is WooCommerce's own form: stock limits and plugin hooks still apply.
  - The colour buttons link to the other products in the same category.
- **Cart:**
  - Built on WooCommerce's cart form and all of its hooks.
  - Tested on the copy: a quantity change updates the totals over AJAX, removing a product shows the "removed. Undo?" notice, removing the last product shows the empty-cart panel, and Proceed to checkout goes to `/checkout/`.
  - Totals show the VAT row at R0.00, as the current store settings produce.
- **Still on the old design:** checkout, My account and login. Bob Pay and Bob Go must be tested on checkout before launch.

### Checkout (7 December 2026)

- `/checkout/` uses the redesign as well: `checkout.html`'s header, progress steps and two-column layout.
- The form inside is WooCommerce's own `[woocommerce_checkout]` output, unchanged. Fields, validation, Bob Go shipping, Bob Pay and the order-pay and order-received pages work as before; only the styling changed.
- Checked on the copy:
  - The login and coupon toggles appear.
  - Placing an empty order lists every required field and marks each one in red.
  - The layout stacks on a phone.
- The copy shows "no available payment methods" because the Bob Pay keys were blanked here. A sandbox key is needed to test payment and the order-received page before launch.
- Guest checkout is off on the store, so every buyer must create an account at checkout. That behaviour is unchanged.

### My Account and sign-in (7 December 2026)

- **Signed out, `/my-account/` and every account URL:** the page is rendered as `login.html`, a full-screen sign-in without the site header.
  - The form is WooCommerce's own login: same field names, security check and login hooks, so sign-in and redirects work as before.
  - "Forgot password?" opens WooCommerce's lost-password and reset forms inside the same card.
  - Registration is off in the store settings, so "Create an account" was replaced with "Your account is created with your first order".
- **Signed in:** the account menu and pages (dashboard, orders, addresses, account details) use the shop header and footer, restyled. OceanWP's avatar block is hidden.
- **Old "Login" menu link:** it pointed to `/my-account/orders/`. That URL shows the new sign-in when signed out and the orders list when signed in.
- **Checked on the copy with a temporary customer (since deleted):**
  - Wrong-password error.
  - Sign-in, which lands on the requested orders page.
  - The addresses form and sign-out.
  - A lost-password request ("reset email sent", captured by Mailpit).
  - Phone layout.
  - The page stays `noindex`.

### Live launch (7 December 2026)

- **Theme:** `sun-diverse-child` 0.7.1 was uploaded in wp-admin and activated from Appearance → Themes. WordPress copied the OceanWP settings across. OceanWP 4.2.9 stays installed as the parent theme.
- **Database:** no changes, apart from the active theme setting.
- **Restore point:** the WP Staging backup of 7 December 2026, 13:01.
- **Cache:** W3 Total Cache, all caches emptied after activation.
- **Checked as a logged-out visitor:**
  - Home, shop and shop page 2, a product page, About us, Our ranges, Projects, Contact, the cart and My Account all return 200 with their Rank Math titles unchanged.
  - Indexable pages stay `index`; the cart and My Account stay `noindex`.
  - The location pages (for example `/glamour-coat-germiston/`) still render with OceanWP and Elementor, unchanged. They had no H1 before the launch either.
  - Add to cart goes to the cart, and the checkout lists the 8 Bob Pay methods and the Place order button. No order was placed, and the test cart was emptied.
- **VAT:** the live cart adds 15% VAT (R550 → R632.50), while the copy showed R0.00. This is a store tax setting, not something the theme changed.
- **To roll back:** activate OceanWP in Appearance → Themes, then empty all caches.
- **Still to do:**
  - One real low-value Bob Pay order, then check the order emails and Bob Go rates.
  - Test the contact form on the live site.
  - Request indexing for `/` and `/shop/` in Search Console.

### Every page on the redesign (7 December 2026, theme 0.8.0–0.8.2)

**What changed**

- Every front-end view now goes through the redesign. That covers:
  - the 2,267 Page Generator Pro location pages,
  - `/waterproofing-johannesburg/`, `/our-services/`, `/home-new/`, `/quote-request/`, `/shipping-details/` and `/download-comparison-report/`,
  - the blog, the blog post and the landing page,
  - attachment pages, category, tag, author and date archives,
  - site search and the 404 page.
- Elementor-built pages are re-rendered from their own `_elementor_data` (`inc/elementor-render.php`). Their text, headings, inline links, images, image alt text and the 8-product grid all stay. Their first heading is now the H1; before, these pages had none.
- The Elementor editor preview (`?elementor-preview=`) and the Customizer still get the original templates, so pages stay editable.

**Live crawl of 3,025 URLs**

- The list came from the WordPress database, not only the sitemap: pages, posts, products, the landing page, 668 attachment pages, terms, authors with posts, date archives, shop pages 2–4, search and a 404 test.
- All 3,025 render with the redesign. None show the old header, and none have PHP errors.
- 3,019 return 200.
- 6 return 404, all expected:
  - `/shop/page/4/` and the test URL,
  - 4 attachment pages whose parent page is not published (WordPress hides those; unchanged).
- 39 URLs follow existing Rank Math redirects; these are unchanged.
- 169 author URLs for users without posts were not crawled; WordPress answers them with 404.

**Fixes found by the crawl, shipped in 0.8.2**

- Attachment pages now show their image.
- ElementsKit accordions (the `/home-new/` FAQs) now render.
- A sample of 40 pages crawled before 0.8.2 was re-checked after the update: all were on 0.8.2.

**Closed on 7 December 2026 (theme 0.8.3)**

- The quiz popup heading ("Gamazine vs Glamour Coat") is now a `<div>` with the same styling. The change is a filter on Elementor's popup output in `functions.php`, so the Elementor popup itself was not edited. Every page has exactly one H1: checked on `/`, `/services/`, `/shop/`, `/home-new/` and a location page. Elementor's cache was cleared so the change shows everywhere.
- `/home-new/` is set to `noindex, follow` in Rank Math. It is still online and its links are still followed.
- The Rank Math sitemap cache was out of date. After the page was saved it rebuilt the sitemap: 2,280 pages in `page-sitemap1.xml` to `page-sitemap12.xml` (200 per file, Rank Math's default). `/page-sitemap.xml` now redirects to `/page-sitemap1.xml`, and `/home-new/` is in none of the files. In Search Console, submit `sitemap_index.xml` rather than single sitemap files.
