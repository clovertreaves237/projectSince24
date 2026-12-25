# Changelog

The original 2024 site (HTML + CSS only) is kept as a backup on the owner’s computer (not in this repository).

## 2026-12-25: Netlify hosting
- Added `netlify.toml` (base directory `weavonix-textile`, no build, security headers, `noindex` on the dashboard, image caching).
- Added `docs/DEPLOY-NETLIFY.md` with step-by-step instructions (connect GitHub, or drag and drop).
- `404.html` now uses `<base href="/">` so it stays styled at any wrong address.

## 2026-12-25: Delivery fees with map
- New `js/delivery.js`: shop location (Molyko, Buea), 39 named places (Buea neighbourhoods, Fako, main towns), editable fee zones (500 to 8 000 FCFA, estimates of typical Cameroon prices).
- Checkout: pickup point (defaults to the shop) and drop-off point, typed or tapped on a map centred on Molyko, Buea (Leaflet + OpenStreetMap); draggable pins; “use my location”; live fee estimate; delivery and total in the summary and in the WhatsApp message (with a Google Maps link to the drop-off). The “City” field was replaced by the drop-off point.
- FAQ: delivery fee table, generated from `js/delivery.js`.
- Fixed while testing: fee table number formatting.

## 2026-12-25: Our Story and payment status
- About page: “Founded on November 28, 2024 by Clovert Reaves”.
- Payment set to **Pending**: shown on the checkout page, the order confirmation screen and in the FAQ, and every WhatsApp order now ends with “Payment: Pending”. Online payment is not available yet.
- Delivery details remain a placeholder.

## 2026-12-25: Contact details and logo
- The site shows the email as **weavonixtextile@gmail.com**; the links still deliver to nestybrown80@gmail.com (`EMAIL_DISPLAY` / `EMAIL` in `js/store.js`).
- Address **Molyko, Buea, South West Region, Cameroon** and **Open every day** added to the About and Contact pages and the footer.
- `img/logo.png` now has a transparent background (the original grey-background version is kept as `img/logo-with-background.png`).
- Login and Register pages: the logo no longer sits in a black box.
- Fixed: the footer copyright line was squeezed into the left column (since Phase 3); it now spans the full width.

## 2026-12-25: Sample prices
- All 19 products now have realistic **sample** prices in FCFA, set at the owner’s request (to be replaced with real prices before taking orders).
- WhatsApp country code +237 confirmed by the owner; “assumed” notes removed.

## 2026-12-25: Dashboard, category pages, modern auth, docs
- **Store Dashboard** (`dashboard.html`, `js/dashboard.js`): add, edit, duplicate and delete products; prices in FCFA; pick or upload photos (auto-resized); changes saved as a browser draft and previewed across the site (yellow banner); export of a new `js/products.js` plus photos to publish.
- **Category pages** (`category.html?c=<id>`, `js/category.js`) for all 11 categories; menu, homepage tiles, gallery and Products page now link to them. Categories without products show an “Ask about…” link to the contact form.
- Products page: category dropdown; type filters are built from the products that exist.
- Products gained a `category` field; `WEAVONIX_CATEGORIES` added to `js/products.js`.
- **Login / Register redesigned:** split photo layout, show/hide password, inline validation, “accounts coming soon” notice. Still no real login (needs a server).
- `[hidden]` now always hides (CSS fix); numbered steps no longer show double numbers.
- Documentation: `README.md`, `docs/OWNER-GUIDE.md`, `docs/DEVELOPER.md`, this changelog.

## Phase 4: Shop features
- Products loaded from `js/products.js` (19 products from existing site content, prices `null`).
- Products page: search, type filters, price and name sorting, quick view dialog.
- Cart and wishlist saved in the browser; header counts; toasts.
- Checkout sends the order to WhatsApp (+237 621 386 380); contact form via WhatsApp or email, with validation.
- New pages: cart, wishlist, checkout, contact, blog, 404. Markets and Resources rebuilt so every link has content.
- Product tiles on Bath, Towels and Gallery pages open the product in the shop; Classic Cam table has Add-to-cart buttons.

## Phase 3: Modern design
- Design tokens (colour, type, spacing); Young Serif, Figtree and IBM Plex Mono.
- Signature woven “selvedge” stripe and twill frame; new hero; card styles; hover and scroll animations (respecting reduced motion).
- WhatsApp and email added (footer, About).

## Phase 2: Shared layout
- Header, menu and footer moved into `js/layout.js` (works from `file://`, no `fetch`).
- Real mobile menu button; current-page highlight; automatic footer year; self-filling photo placeholders.
- Logo watermark removed from `img/logo.png`; `img/bed.jpg` removed (awaiting a new photo).

## Phase 1: Clean-up
- `index.html` chosen as the single homepage; `Home.html`, `homepage.html` and `styles.css` removed; `architecture&Designer.html` renamed to `architects-designers.html`.
- Dead links, typos and wrong labels fixed; mobile-first responsive CSS.
- Text and trademarks copied from Standard Textile removed or rewritten; unconfirmed claims removed.
- New About and Fabric Gallery pages; placeholders for missing content.
