# Sun Diverse WordPress audit

Read-only review on 7 December 2026. The signed-in production dashboard, plugin list, public HTTP responses, and public search results supplied the evidence below. See the [verified sample](url-inventory.csv), [production sitemap baseline](production-sitemap-baseline.json), and [client-facing staging pilot](client-facing-pilot.md). Search Console performance data is pending.

## Confirmed in WordPress

- The dashboard reports WordPress 6.8.13 with OceanWP 4.2.9 and Elementor and Elementor Pro 4.4.2. It lists 2,282 pages and one post. The page count alone does not establish how many URLs are published, indexable or receiving traffic.
- WooCommerce 10.7.0 and Bob Go appear in the admin. WooCommerce is already part of the live operation. Preserve its existing product, order and customer records on the staging clone and reconcile the Atlas catalogue before importing anything.
- Google for WooCommerce flags a dependency on WooCommerce 10.8 or later. The dashboard also flags Meta for WooCommerce 3.6.3 as untested with the installed WooCommerce version and shows a pending Cart Abandonment Recovery database update. Check the theme and plugin dependency chain on staging before running updates.
- Rank Math, Site Kit, PixelYourSite, FluentCRM and Wordfence appear in the dashboard. Rank Math lists five redirects. PixelYourSite flags a missing GA4 purchase event, so checkout analytics need a dedicated staging check alongside payment confirmation. FluentCRM shows an expired email marketing add-on licence. Check transactional mail separately.
- Site Health reports a critical issue. Read the specific diagnostic before release. The plugin list shows Bob Pay 2.1.131 and Bob Go 4.0.58 active, with 23 active plugins out of 25. Plugin activation does not verify that a gateway or shipping method is enabled or works at checkout. No backup, staging facility, or restore test was verified.

## Public URLs and catalogue

- The existing shop, product permalinks, location pages, buying guides, and media need to be included in the migration. Recent crawl samples show the homepage linking to location, pricing and colour pages.
- A public WooCommerce listing shows SDG Gamazine Cherry Red at R550 and describes a 25 kg pack. The repository seed catalogue lists Enduraplast Cherry Red at R899 in 20 L. Confirm the SKU relationship and actual selling price before mapping or importing those products.
- The Rank Math sitemap index and all 15 child sitemaps responded. The snapshot records 2,319 distinct URLs. Obtain the Rank Math redirect inventory and compare these URLs with Search Console before proposing consolidation of any location pages.

## Next step

Use WordPress Admin for a full local database and files backup and a private staging clone. Confirm approval before installing a backup and staging plugin on production. Isolate outbound customer email, production payments, and analytics in the clone. Test restoration before changing the theme, updating WooCommerce, or running database migrations.

On staging, confirm active gateways separately from Bob Go shipping, reconcile the catalogue, and test one Bob Pay sandbox order through checkout, verified payment, stock reduction, staff fulfilment and email. Confirm any production changes with the owner after the staging results are recorded.

Public source samples: [Homepage](https://sundiversegroup.co.za/), [WooCommerce catalogue](https://sundiversegroup.co.za/shop/), [Johannesburg location page](https://sundiversegroup.co.za/gamazine-factory-in-johannesburg/), [colour guide](https://sundiversegroup.co.za/gamazine-paint-colours-south-africa/).
