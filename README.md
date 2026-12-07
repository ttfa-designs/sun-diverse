# Sun Diverse Group — Website Redesign

Static, responsive multi-page HTML/CSS/JS website for Sun Diverse Group. The individual pages share the original maroon palette, typography and responsive navigation.

For the production WordPress migration and the prompt to give Codex, read [`CODEX_GO_LIVE_README.md`](CODEX_GO_LIVE_README.md).

## Run

The shop now needs the Node server for MongoDB data and Bob Pay checkout. Static-only hosting and opening `index.html` directly will not process payments.

1. Install dependencies with `npm install`.
2. Set `MONGODB_URI` and the Bob Pay settings in the local `.env`, then start the server:

   ```sh
   npm start
   ```

3. Visit `http://localhost:3000`.

The first start seeds the existing five products only when the MongoDB `products` collection is empty. Run `npm run seed` to perform the same safe seed explicitly.

### Bob Pay configuration

Start with the Bob Pay sandbox. The server requires:

- `BOBPAY_API_KEY` from a Bob Pay API integration.
- `BOBPAY_ACCOUNT_CODE` and `BOBPAY_PASSPHRASE` to verify webhook signatures.
- `PUBLIC_URL`, a public HTTPS origin that Bob Pay can reach for notifications.
- `BOBPAY_API_URL=https://api.sandbox.bobpay.co.za` while testing.

The key and passphrase belong only in the server environment, never in browser code or version control. Before switching to production, perform a complete sandbox payment and confirm the order changes to `paid` and inventory decreases exactly once.

Payment flow:

1. The browser submits product IDs, options, quantities, customer details and delivery address.
2. The server reloads prices and stock from MongoDB, creates an unpaid order and requests a one-time Bob Pay link.
3. Bob Pay sends its webhook to `/api/payments/bobpay/webhook`.
4. The server verifies source IP, signature, Bob Pay validation response and amount, then updates the order and stock transactionally.

Delivery charges are currently excluded from online payment because no delivery-pricing rules have been supplied.

### Customer accounts

`signup.html` creates customer accounts in MongoDB and signs customers in. `login.html` checks the password on the server, restores the current session on reload, and lets customers sign out. Checkout fills the signed-in customer's name, email and phone. A guest can enter their contact details or sign in and return to the same cart. The order stores a link to the signed-in account and a snapshot of the contact and delivery details entered for that order. Passwords are salted and hashed with scrypt. The browser uses an HTTP-only cookie and MongoDB stores expiring session records. Run deployed instances over HTTPS with `NODE_ENV=production`.

Registration creates customer access. Admin access and trade applications are separate. The password-help link directs customers to support. Email verification and automated password reset require a transactional email integration.

### MongoDB collections and images

Commerce data is stored in `products`, `orders`, `quotes` and `webhook_receipts`. The seed command imports catalogue images into MongoDB GridFS and replaces stored local paths with `/api/images/:id` URLs.

Use **Upload product image** in the admin product editor. The server turns JPEG, PNG, WebP, and GIF files up to 8 MB into WebP images, strips metadata, and fits each frame within 1920 × 1920 pixels. Existing MongoDB products get the new image as their primary storefront photo. New catalogue image imports use the same compression. The upload API also accepts an `ADMIN_API_TOKEN` for scripted uploads.

## Pages
- `index.html` — Home
- `about.html` — About Sun Diverse Group
- `services.html` — Decorative coatings, waterproofing and damp proofing
- `products.html` — Existing product range overview
- `shop.html` — Searchable, filterable B2B/B2C coating catalogue
- `product.html?product=…` — Configurable product detail experience
- `quote.html` — Multi-product quotation request builder
- `checkout.html` — Multi-step order request flow
- `login.html` — Unified account sign-in
- `signup.html` — Customer account registration
- `admin.html` — Local-first commerce administration panel
- `projects.html` — Filterable coating and waterproofing project gallery
- `showroom.html` — Meadowdale showroom details
- `contact.html` — Contact information and quote enquiry form

## Navbar tools
- Product search and combined filters update the catalogue on `shop.html`.
- The cart persists locally and connects product detail pages to checkout.
- `assets/js/site.js` contains shared page behavior, with account scripts in `assets/js/account/`, storefront scripts and the seed catalogue in `assets/js/shop/`, and admin scripts in `assets/js/admin/`.
- Server routes and database code live in `server/`. Automated checks live in `test/`.

## Admin panel

Start the Node server and open `admin.html`. Administrator accounts and sessions are stored in MongoDB, separately from customer accounts. To create an admin account, pass the email address to `node server/seed-admin.js` and provide the password through standard input. The seed command preserves existing accounts.

The admin workspace reads products, inventory, orders, quotes, customer activity and settings from the same MongoDB database as the storefront. Use the refresh button to load new activity. Product edits, fulfilment status, quote status and settings are saved through administrator-only routes. The JSON export is read-only. Old browser-local records are not imported, and export does not include account credentials. Cancelling an order does not issue a refund or restock inventory.

### Production migration

The storefront retains a browser-local cart and fallback catalogue for static previews. For live operation the Node server and MongoDB provide the catalogue and order processing.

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
