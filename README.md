# Sun Diverse Group — Website Redesign

Static, responsive multi-page HTML/CSS/JS website for Sun Diverse Group. The individual pages share the original maroon palette, typography and responsive navigation.

## Run
Open `index.html` in your browser, or serve the directory with `python3 -m http.server 8000` and visit `http://localhost:8000`.

## Pages
- `index.html` — Home
- `about.html` — About Sun Diverse Group
- `services.html` — Decorative coatings, waterproofing and damp proofing
- `products.html` — Existing product range overview
- `shop.html` — Searchable, filterable B2B/B2C coating catalogue
- `product.html?product=…` — Configurable product detail experience
- `quote.html` — Multi-product quotation request builder
- `checkout.html` — Multi-step order request flow
- `admin.html` — Local-first commerce administration panel
- `projects.html` — Filterable coating and waterproofing project gallery
- `showroom.html` — Meadowdale showroom details
- `contact.html` — Contact information and quote enquiry form

## Navbar tools
- Product search and combined filters update the catalogue on `shop.html`.
- The cart persists locally and connects product detail pages to checkout.
- Product/pricing data and quote rules are maintained in `shop-data.js`.

## Local admin panel

Serve the site and open `admin.html`.

- Email: `admin@sundiverse.co.za`
- Password: `admin123`

Products, orders, quote requests, customers, analytics, settings, CSV exports
and JSON backup/restore work locally. Data is stored in `localStorage`. Product
edits are reflected in the shop, completed checkout requests create orders, and
quote-form submissions enter the admin quote pipeline.

### Production migration

Persistence and local authentication are isolated in `data-service.js`. The
admin and storefront consume `window.SunDiverseData`; replace that adapter with
an API-backed implementation exposing the same methods. The UI does not need to
be rebuilt.

Before production launch:

1. Replace local authentication with server-side sessions and role checks.
2. Implement the `SunDiverseData` contract against the production database/API.
3. Validate all writes and prices on the server; never trust browser values.
4. Connect image uploads to object storage and store returned asset URLs.
5. Connect payments, fulfilment, email and audit logging.
6. Move administrator credentials into the production identity provider.

## Deployment
Upload the HTML, CSS, JavaScript and image assets together to a static hosting root, or deploy the folder to Vercel as an Other/static project.

## AI assistant
The floating message button opens the assistant on every page. Replies use Cloudflare Workers AI through the Vercel serverless function in `api/chat.js`; API credentials stay on the server. The integration follows [Cloudflare's REST API guide](https://developers.cloudflare.com/workers-ai/get-started/rest-api/).

Add `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` to the Vercel project's environment variables, then redeploy. Create the token from Cloudflare's Workers AI “Use REST API” screen. `.env.example` lists the required variables. Do not put credentials in frontend JavaScript.

Use `vercel dev` to test the chat locally with these variables in `.env.local`. A plain static server previews the site and chat panel, but cannot run the AI endpoint. Without credentials, the assistant displays a contact fallback. Configure request rate limits in your hosting provider before opening the endpoint to public traffic.

## Important before publishing
- Font Awesome icons load from cdnjs; the pages need internet access for those icons to render.
- The original Sun Diverse Group logo is used from `Logo.png`.
- Hero sections use the supplied `hero.png`. Other photos and product samples are saved locally in `assets/images/` from the original Sun Diverse Group website, including its project gallery. Original image URLs are recorded in `assets/images/sources.json`.
- The quote form stores requests only in local browser storage. Connect the data adapter to a backend/API for live submissions.
- Confirm retail pricing before launch.
- Quote creation and checkout feed the local admin panel but do not transmit data or process payments.
- Review all copy, phone details and addresses with the client before launch.
# sun-diverse
