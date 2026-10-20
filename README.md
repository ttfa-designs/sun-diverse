# Sun Diverse Group — Website Redesign

Static, responsive multi-page HTML/CSS/JS website for Sun Diverse Group. The individual pages share the original maroon palette, typography and responsive navigation.

## Run
Open `index.html` in your browser, or serve the directory with `python3 -m http.server 8000` and visit `http://localhost:8000`.

## Pages
- `index.html` — Home
- `about.html` — About Sun Diverse Group
- `services.html` — Decorative coatings, waterproofing and damp proofing
- `products.html` — Product ranges and link to the online shop
- `projects.html` — Filterable coating and waterproofing project gallery
- `showroom.html` — Meadowdale showroom details
- `contact.html` — Contact information and quote enquiry form

## Navbar tools
- Product search filters the product cards on `products.html`.
- The cart icon is a visual placeholder and is not connected to a checkout.

## Deployment
Upload the HTML, CSS, JavaScript and image assets together to a static hosting root, or deploy the folder to Vercel as an Other/static project.

## Important before publishing
- Font Awesome icons load from cdnjs; the pages need internet access for those icons to render.
- The original Sun Diverse Group logo is used from `Logo.png`.
- Hero sections use the supplied `hero.png`. Other photos and product samples are saved locally in `assets/images/` from the original Sun Diverse Group website, including its project gallery. Original image URLs are recorded in `assets/images/sources.json`.
- The quote form prepares a `mailto:` enquiry; it does **not** send messages from the website or store form entries. Connect a backend/API or form service for live submissions.
- Product tiles link to the current Sun Diverse Group shop, not an integrated store checkout.
- Review all copy, phone details and addresses with the client before launch.
# sun-diverse
