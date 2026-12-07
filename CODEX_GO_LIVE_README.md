# Sun Diverse: Production and WordPress Migration Brief

This document is the source of truth for taking the design in this repository live without sacrificing the existing website's search visibility.

## Starter prompt for Codex

Copy and paste this prompt into Codex from the root of this repository:

> Read `CODEX_GO_LIVE_README.md` completely, then inspect this repository and the existing production WordPress site. Treat the current live site's SEO equity, URLs, content, analytics and business integrations as production data that must be preserved. Begin with the read-only discovery and architecture phase described in the brief. Do not deploy, change DNS, modify the live site, install production plugins, import production data or rotate credentials without my explicit approval. Create the audit artifacts and implementation plan first, recommend the lowest-risk architecture, and then implement approved phases on staging. Continue until each approved phase is tested and documented; do not claim the site is production-ready unless every release gate in this brief has evidence.

## Objective

Turn the static Sun Diverse redesign in this repository into a secure, editable, production website while preserving or improving the existing WordPress site's organic rankings.

The finished site must provide:

- Server-rendered, indexable marketing, product and project pages.
- An editor-friendly WordPress content workflow.
- A single public login form. The backend determines the user's role after authentication.
- Ordinary customer registration without a customer/trade selector.
- A separate trade-account application. There must never be a public “trade login” option.
- Real server-side accounts, sessions, orders, quotes, inventory and settings.
- Real email delivery and reliable form handling.
- A production checkout only after delivery, tax and payment rules are confirmed.
- Preserved URLs, metadata, structured data, media, analytics and redirects.
- A documented staging, deployment and rollback process.

## Important context

This repository is currently a static HTML/CSS/JavaScript implementation. Its local browser storage and front-end success screens are not a production backend.

Important files include:

- `index.html`, `about.html`, `products.html`, `projects.html` and `contact.html`
- `shop.html`, `product.html`, `quote.html` and `checkout.html`
- `login.html`, `signup.html` and the scripts under `assets/js/account/`
- The storefront scripts under `assets/js/shop/`, plus `admin.html` and `assets/js/admin/admin.js`
- Shared styles and images in the repository root and `assets/images/`

The current production site is WordPress and already has valuable search rankings. Do not replace it blindly with a JavaScript single-page application.

## Architecture decision

### Preferred default

Prefer a custom native WordPress theme with server-rendered output:

- Use a block theme when it provides the required editorial control cleanly.
- Use a hybrid or classic PHP theme when that better matches the existing WordPress installation, plugins, URL structure or content model.
- Use `theme.json` for design tokens where appropriate.
- Use React only for isolated interactive components or custom editor blocks that genuinely require it.
- Put site-critical behavior and content types in a site plugin, not exclusively in the theme.
- Use WordPress core APIs and established plugins instead of rebuilding authentication, commerce, email or SEO infrastructure without a strong reason.

### Commerce decision

Evaluate WooCommerce first for products, customers, orders, tax, stock, coupons and checkout. Confirm compatibility with the current hosting environment and required South African payment and delivery providers before implementation.

Do not assume that Bob Pay, Bob Go or another provider has a suitable current plugin. Verify official vendor documentation, support status, webhook behavior, sandbox access and WordPress/WooCommerce compatibility before choosing an integration.

If online payment or delivery pricing is not approved, launch those products as enquiry or quote-only items. Never present a locally stored browser record as a completed order.

### When headless React is acceptable

A headless React implementation is not the default. Propose it only if all of the following are demonstrated:

- A concrete business or technical requirement cannot be met well in native WordPress.
- Pages use server-side rendering or static generation; essential content is present in the initial HTML response.
- Every existing public URL, canonical, metadata field and structured-data entity can be preserved.
- Preview, drafts, redirects, sitemap generation and editorial workflows are solved.
- Hosting, caching, deployment, monitoring and rollback responsibilities are accepted.
- The additional long-term maintenance burden is justified.

Do not ship a client-rendered SPA for SEO-critical pages.

## Phase 0: required access and inputs

Record missing inputs in `docs/migration/open-questions.md`. Do not put secrets in the repository.

Required before production deployment:

- Production domain and all aliases.
- WordPress administrator access through an approved secure channel.
- Hosting control-panel or deployment access.
- Database and file backup access.
- DNS provider access for the owner, if DNS changes are actually required.
- Google Search Console and analytics access.
- Current sitemap URLs.
- Current SEO plugin and its export/configuration.
- Current caching, security, forms, SMTP and commerce plugins.
- Payment, delivery and transactional-email provider decisions.
- Legal business details, privacy policy, terms, returns and delivery policies.
- Approved product prices, stock rules, VAT treatment and service areas.

Missing production credentials do not block a read-only repository audit or local implementation. They do block live changes.

## Phase 1: read-only discovery

Before writing application code, inspect the repository and audit the current site. Create:

- `docs/migration/current-site-audit.md`
- `docs/migration/url-inventory.csv`
- `docs/migration/url-map.csv`
- `docs/migration/content-model.md`
- `docs/migration/plugin-and-integration-inventory.md`
- `docs/migration/architecture-decision.md`
- `docs/migration/implementation-plan.md`
- `docs/migration/rollback-plan.md`

The audit must capture, where access permits:

- Every indexable URL, status code and redirect.
- Page titles, meta descriptions, canonical URLs and robots directives.
- Headings, body content, internal links and image alternative text.
- Open Graph and social metadata.
- JSON-LD and other structured data.
- XML sitemaps and `robots.txt`.
- Permalink settings, taxonomies, posts, pages, products and media.
- Top landing pages, search queries and backlinks available in Search Console or analytics.
- Existing forms and their delivery destinations.
- Analytics, Tag Manager, advertising pixels and consent tooling.
- Plugin, theme, PHP and WordPress versions.
- Existing users, roles and capabilities without exporting passwords.
- Performance baselines and Core Web Vitals where data is available.
- Current accessibility and mobile usability issues.

Do not rely only on navigation menus. Crawl the sitemap, database-backed content and known redirects.

## Phase 2: URL and SEO preservation plan

Treat the URL inventory and mapping as release-critical data.

Requirements:

- Preserve every valuable existing URL exactly whenever possible.
- Map each old URL to one equivalent new URL.
- Use direct server-side `301` or `308` redirects only when a URL must change.
- Never redirect unrelated retired pages to the home page.
- Avoid redirect chains and redirect loops.
- Preserve or deliberately improve each page's search intent, headings and substantive copy.
- Preserve high-value downloadable files and image URLs where practical.
- Reproduce canonical URLs, robots rules, Open Graph metadata and structured data correctly.
- Keep staging blocked from indexing and remove that block before production launch.
- Generate correct XML sitemaps containing canonical, indexable production URLs only.
- Return real `404` or `410` responses for removed content as appropriate.
- Ensure internal links point directly to final URLs rather than redirects.

`docs/migration/url-map.csv` must include at least:

```csv
old_url,old_status,new_url,action,redirect_status,indexable,canonical,content_owner,verified
```

No launch is allowed while high-value URLs are unmapped or metadata parity remains unverified.

## Phase 3: WordPress content model

Model content so non-technical staff can maintain it without editing templates.

Recommended content ownership:

- Pages: home, about, contact, showroom and legal content.
- Products: product name, slug, brand, category, description, benefits, applications, specifications, sizes, colours, gallery, pricing mode, price, stock and SEO fields.
- Projects: title, slug, service category, location, description, gallery and completion details.
- Quote requests: customer details, requested products, project details, consent, status and audit metadata.
- Trade applications: applicant and company details, business type, registration information if legally required, consent, status and internal notes.

If custom post types are needed, register them in a site-specific plugin so the content survives a theme change. Prefix custom identifiers to avoid conflicts. Preserve existing slugs unless the approved URL map says otherwise.

## Phase 4: authentication and authorization

Implement authentication server-side.

Requirements:

- One public login form with email/username and password only.
- No public role or account-type selector during login.
- The backend determines the authenticated user's role and destination.
- Customer sign-up creates only the default customer role.
- Trade status is granted only after a separate application and administrator approval.
- WordPress administrators use protected WordPress administration access; do not expose administrator credentials in front-end code.
- Use secure cookies, HTTPS, CSRF protection/nonces, rate limiting and safe password-reset flows.
- Enforce authorization on the server for every protected action.
- Never store passwords, authentication state or sensitive customer records in `localStorage`.
- Prevent user enumeration and use generic login/recovery responses.
- Define retention and deletion behavior for personal information.

Replace the current static sign-in/sign-up success behavior with real backend responses and accessible error states.

## Phase 5: forms, quotes and email

All forms must use server-side validation, sanitization, spam protection and reliable transactional delivery.

Requirements:

- Store quote and trade requests in WordPress with least-privilege access.
- Send customer and staff notifications through authenticated SMTP or a transactional email provider.
- Include delivery logs or provider message IDs for troubleshooting.
- Provide clear success and failure states without exposing internal errors.
- Validate file type, size and storage permissions for colour-reference uploads.
- Record consent and link to published privacy terms.
- Escape output and sanitize all stored input.
- Add rate limiting and honeypot or equivalent spam controls.

Do not use `mailto:` as the final production submission mechanism.

## Phase 6: theme implementation

Reproduce the approved design without copying static pages wholesale into uneditable templates.

Requirements:

- Build reusable header, footer, navigation, hero, card, product, project, form and CTA components.
- Convert shared design values into `theme.json`, CSS custom properties or an equivalent token system.
- Preserve responsive behavior and keyboard navigation.
- Use semantic HTML and visible focus states.
- Meet WCAG 2.2 AA for the implemented scope.
- Use responsive WordPress images with correct dimensions, formats, lazy loading and alternative text.
- Keep essential navigation and content usable without client-side JavaScript.
- Avoid layout shifts and unnecessary third-party scripts.
- Load assets through WordPress enqueue APIs with cache-friendly versioning.
- Keep editor appearance reasonably aligned with the front end.

## Phase 7: production data and integrations

Replace all browser-only data behavior:

- `assets/js/shop/shop-data.js` product data becomes WordPress/WooCommerce content.
- `assets/js/shop/data-service.js` becomes server-side WordPress or WooCommerce APIs.
- Cart and checkout use server-validated prices and inventory.
- Quotes and applications are stored server-side.
- Account creation and login use WordPress/WooCommerce authentication.
- Orders, status transitions and notifications create an audit trail.
- Admin actions use WordPress roles, capabilities and nonces.

Never trust price, discount, role, inventory or order-total values submitted by the browser.

## Phase 8: staging and testing

Build and test on staging using a recent sanitized production copy where permitted.

Automate or document evidence for:

- PHP and JavaScript linting.
- WordPress coding standards for custom PHP.
- Unit and integration tests for critical business logic.
- End-to-end tests for navigation, search, quote, registration, login, recovery, cart and checkout.
- Role and capability tests for customer, approved trade user, editor and administrator.
- Responsive testing on representative mobile, tablet and desktop sizes.
- Keyboard-only and screen-reader smoke tests.
- Automated accessibility checks plus manual review.
- Broken-link and missing-asset crawl.
- Redirect-map verification.
- Metadata, canonical, robots and structured-data validation.
- Sitemap validation.
- Performance testing for key templates.
- Transactional email and webhook verification in sandbox environments.
- Backup restoration rehearsal.

Do not use real payments or notify real customers during staging tests.

## Release gates

All gates require recorded evidence in `docs/migration/release-checklist.md`:

- A fresh, restorable production backup exists.
- The staging site has stakeholder approval.
- Every important old URL is preserved or mapped to an equivalent destination.
- Redirects, canonicals, robots directives and sitemaps pass automated checks.
- No staging URL, `noindex` directive or test credential remains in production output.
- Forms, email, account creation, login and password reset work end to end.
- Payments and delivery work in provider production mode, or those features remain disabled and clearly described as enquiries.
- Analytics and consent configuration are verified without duplicate tags.
- Security, accessibility and performance checks have no unresolved release-blocking issue.
- Monitoring and rollback owners are named.
- The owner explicitly approves deployment.

## Deployment procedure

Codex must prepare the deployment but cannot infer approval for production changes.

The deployment plan must:

1. Schedule the release for a lower-traffic period.
2. Capture database, uploads, theme, plugin and server configuration backups.
3. Record the exact rollback command or hosting procedure.
4. Put code and configuration under version control where practical.
5. Deploy the approved build to staging and run the full release checklist again.
6. Obtain explicit production approval.
7. Deploy without changing the domain or URL structure unless the URL map requires it.
8. Enable approved redirects and remove staging-only indexing blocks.
9. Purge caches and verify the site as an anonymous user.
10. Re-crawl production and compare it with the approved URL inventory.
11. Submit or refresh sitemaps in Search Console.
12. Monitor errors, indexing, traffic, forms, orders, email and Core Web Vitals.

Keep redirects active for at least one year and preferably indefinitely when old URLs still receive traffic or backlinks.

## Post-launch monitoring

Check daily during the first week and regularly for at least the first month:

- Availability and server errors.
- WordPress and PHP error logs.
- Search Console indexing, crawl and structured-data reports.
- Organic landing-page traffic and conversions against the pre-launch baseline.
- `404` responses and incorrect redirects.
- Sitemap and canonical correctness.
- Form, email, registration, login, order and webhook failures.
- Page speed and Core Web Vitals.
- Security events and unexpected administrator changes.

Document incidents and fixes in `docs/migration/post-launch-log.md`.

## Required final deliverables

- Installable WordPress theme.
- Site-specific plugin for portable business content and behavior, if required.
- Version-controlled source and reproducible build instructions.
- Content migration scripts or documented import procedure.
- Completed URL inventory and redirect map.
- SEO metadata and structured-data parity report.
- Test evidence and release checklist.
- Backup, deployment and rollback runbooks.
- Administrator and editor documentation.
- List of licensed plugins, services and renewal owners.
- Post-launch monitoring plan.

## Definition of done

The project is complete only when:

- Approved pages visually match the redesign.
- Editors can manage the intended content in WordPress.
- Authentication, registration, trade applications, forms, quotes and any enabled commerce features work through the production backend.
- Existing high-value URLs and SEO signals are preserved or correctly redirected.
- Production contains no fabricated data, local-only authentication or browser-only order records.
- Security, accessibility, performance and SEO release gates pass with evidence.
- Backups and rollback have been tested.
- The production owner has approved the release.

## Official references

- [WordPress Theme Handbook](https://developer.wordpress.org/themes/)
- [WordPress guidance on themes and plugins](https://developer.wordpress.org/themes/getting-started/what-is-a-theme/)
- [WordPress custom post type guidance](https://developer.wordpress.org/plugins/post-types/registering-custom-post-types/)
- [WordPress REST API Handbook](https://developer.wordpress.org/rest-api/using-the-rest-api/)
- [Google site-move guidance](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes)
- [Google JavaScript SEO guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [Official OpenAI Codex prompting guidance](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide)

