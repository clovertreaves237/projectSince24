# Developer guide

How the Weavonix Textile site is built, what works, what does not, and how to extend it safely.

---

## 1. Ground rules (read first)

1. **No frameworks, no build step.** Plain HTML, CSS and ES5-style JavaScript (template literals are used in `layout.js`). Any modern browser.
2. **It must work from `file://`.** The owner opens pages by double-clicking. Browsers block `fetch()` and ES modules (`type="module"`) on `file://`, so:
   - data is loaded with plain `<script>` tags (`js/products.js` sets `window.WEAVONIX_PRODUCTS`);
   - shared HTML (header and footer) is injected from a JS string in `js/layout.js`, not fetched.
   **Do not introduce `fetch`, modules or JSON files** unless the site moves to a server and the owner agrees.
3. **Content rules from the owner:** keep the brand (“Weavonix”), content and images. **Never invent products, prices, contact details or claims.** Where something is missing, use a visible placeholder (`<span class="ph">[…]</span>` or an `<img data-placeholder="…">`) and list it in `docs/OWNER-GUIDE.md`.
4. **Every link must have a destination,** and every page should be reachable from at least one link (`404.html` is the only exception). See the link checks in §9.

---

## 2. Pages

| Page | Purpose | Page scripts (besides store.js + layout.js) |
|---|---|---|
| `index.html` | Homepage | none |
| `Products.html` | Shop: search, category dropdown, type filters, sort, quick view; list of all categories | `products.js`, `shop.js` |
| `category.html?c=<id>` | One page for every category (title, photo, products, empty state) | `products.js`, `category.js`, `shop.js` |
| `bath.html`, `towel.html` | Bath and towel information with product tiles linking to the shop | none |
| `capitolcollectiontowel.html` | Classic Cam product page (spec table with Add-to-cart buttons) | `products.js` |
| `gallery.html` | Fabric Gallery | none |
| `about.html` | About Us (story, mission, markets, contact) | none |
| `learnmore.html` | Sustainability / technology | none |
| `Markets.html`, `architects-designers.html` | Markets | none |
| `Resources.html` | How to purchase, FAQs, why us, sustainability, innovation | none |
| `blog.html` | Blog index (articles are placeholders) | none |
| `contact.html` | Contact details and form (WhatsApp or email) | `contact.js` |
| `cart.html`, `wishlist.html` | Ordering | `products.js` + `cart.js` / `wishlist.js` |
| `checkout.html` | Checkout with delivery map and fee | `products.js`, `delivery.js`, **Leaflet 1.9.4 (unpkg, with SRI)**, `checkout.js` |
| `dashboard.html` | Store Dashboard (`noindex`) | `products.js`, `dashboard.js` |
| `signin.html`, `signup.html` | Login / Register (**UI only**) | `layout.js` in `auth` mode, `auth.js` |
| `404.html` | Not-found page for hosts | none |

Every normal page has this skeleton:

```html
<body>
  <script src="js/store.js"></script>      <!-- cart/wishlist/prices; must come before layout.js -->
  <script src="js/layout.js"></script>     <!-- injects skip link + header + menu right here -->
  <main id="main"> … </main>
  <div data-layout="footer"></div>         <!-- replaced by the footer on DOMContentLoaded -->
  <script src="js/products.js"></script>   <!-- only on pages that need product data -->
  <script src="js/<page>.js"></script>
</body>
```

`layout.js` and `store.js` are **synchronous** and placed first, so the header renders before the content (no flash) and the cart count is correct. Page scripts go at the end of `<body>`.

---

## 3. JavaScript modules

| File | Responsibility | Global it exposes |
|---|---|---|
| `js/layout.js` | Header, mega menus, mobile menu button, footer, current-page highlight, missing-image placeholders, scroll-reveal animation. `data-layout="auth"` inserts only the logo. | none |
| `js/store.js` | Cart and wishlist (localStorage), product lookup, contact constants (`WHATSAPP_NUMBER`, `EMAIL` = real inbox, `EMAIL_DISPLAY` = address shown), dashboard draft, FCFA formatting, WhatsApp/email links, toasts, global `[data-add]` / `[data-wish]` click handling, header counts, draft banner | `window.Weavonix.store` |
| `js/products.js` | Data only: `WEAVONIX_PRODUCTS`, `WEAVONIX_TYPES`, `WEAVONIX_CATEGORIES` | those three |
| `js/shop.js` | Products page and category pages: filtering, sorting, URL state, quick view `<dialog>` | none |
| `js/category.js` | Reads `?c=`, fills the hero, sets `window.WEAVONIX_FIXED_CATEGORY` for `shop.js` (load it **before** `shop.js`) | `WEAVONIX_FIXED_CATEGORY` |
| `js/cart.js`, `js/wishlist.js` | Render the cart / wishlist and handle quantity and remove | none |
| `js/checkout.js` | Customer details, pickup/drop-off (typed place, map tap, draggable pins, geolocation), live delivery estimate, totals, validation, builds the WhatsApp message, opens `wa.me` | `Weavonix.checkoutMap()` (for tests) |
| `js/delivery.js` | **Data + helpers:** shop location, `roadFactor`, fee `zones`, named `places`; `findPlace(text)`, `estimate(from, to)`, `straightKm()`. Also fills any `<ul data-fee-table>` (the FAQ) from the zones | `WEAVONIX_DELIVERY`, `Weavonix.delivery` |
| `js/contact.js` | Validates the contact form, sends by WhatsApp or `mailto:` | none |
| `js/dashboard.js` | Product editor, photo upload and resize, draft saving, export of `products.js` and photos | `window.Weavonix.dashboard` (for tests) |
| `js/auth.js` | Password show/hide, validation, “accounts coming soon” message | none |

### Useful hooks (no extra JS needed)

- `<button data-add="product-id">` adds to the cart (with a toast). Add `data-qty-from="#selector"` to read a quantity input.
- `<button data-wish="product-id">` toggles the wishlist; `aria-pressed` is kept in sync.
- `<span data-cart-count>` / `<span data-wishlist-count>` show live counts (hidden when 0).
- `<img src="img/x.jpg" data-placeholder="Text">` shows a labelled placeholder box if the file is missing; it disappears as soon as the file exists.
- Event `document` → `weavonix:change` with `detail.what` = `cart` | `wishlist` | `products` | `sync`.

---

## 4. Data model (`js/products.js`)

```js
{
  id: 'classic-cam-hand',          // unique, lowercase-dashes; used in URLs and the cart
  category: 'bath',                // one of WEAVONIX_CATEGORIES[].id
  name: 'Classic Cam Hand Towel 16″ × 27″',
  type: 'Towels',                  // shop filter button
  image: 'img/campt.jpg',          // path (spaces allowed) or data: URL (dashboard draft only)
  price: 2000,                     // number in FCFA, or null = "Price on request"
  description: '…',                // optional
  details: { 'Size': '16″ × 27″' },// optional key/value list shown in quick view
  page: 'capitolcollectiontowel.html' // optional "See full product page" link
}
```

Categories: `{ id, name, blurb, image?, page? }`. Category pages are `category.html?c=<id>`; the menu links to them in `js/layout.js`.

**Renaming or removing a product id** breaks carts and wishlists that contain it. They are filtered out silently (`cart.items()` drops unknown ids), so it is safe but the customer loses the item.

---

## 5. Browser storage (localStorage)

| Key | Content | Written by |
|---|---|---|
| `weavonix-cart` | `[{ id, qty }]` | store.js |
| `weavonix-wishlist` | `["id", …]` | store.js |
| `weavonix-products-draft` | `{ savedAt, products: [...] }`. When present, **this browser** shows these products instead of `products.js` | dashboard.js via store.js |

All access is wrapped in try/catch. If storage is blocked (some private modes), cart and wishlist work for the current page only. The draft can hit the ~5 MB quota if many photos are uploaded; the dashboard shows an error and asks to export.

---

## 6. URL parameters

| URL | Effect |
|---|---|
| `Products.html?q=pool` | search |
| `Products.html?type=Robes` | type filter |
| `Products.html?category=bed` | category dropdown |
| `Products.html?sort=price-asc` | `featured` \| `price-asc` \| `price-desc` \| `name` |
| `Products.html?product=<id>` | opens that product’s quick view (used by tiles on bath/towel/gallery) |
| `category.html?c=<id>` | category page (unknown id shows a “not found” message) |
| `contact.html?subject=…` | pre-fills the subject (used by “Ask about…” and “Free quote” links) |

---

## 6b. Delivery fees and the map

- **Fee model** (`js/delivery.js`): `straight-line km × roadFactor (1.3)` ≈ road km, then the first zone with `km <= upToKm` gives the fee. Zones are 3 / 8.5 / 35 / 120 / 400 km / beyond, at 500 / 1 000 / 2 000 / 3 000 / 5 000 / 8 000 FCFA. These are **estimates** of typical Cameroon prices; they are labelled “estimate” to customers and confirmed on WhatsApp. Checked during development: Molyko to Douala ≈ 70 km, to Limbe ≈ 23 km, to Yaoundé ≈ 320 km.
- **Places**: typed text is matched against `places` (accent- and case-insensitive; exact match, then prefix, then contains). Coordinates are **approximate** (Buea neighbourhoods to within a few hundred metres; other towns at the town centre). Unknown text is allowed: the order is sent with “Delivery fee: please confirm”.
- **Map**: Leaflet 1.9.4 from unpkg with Subresource Integrity, OpenStreetMap tiles, centred on the shop (`shop.lat/lng`, Molyko) at zoom 14. A tap sets the selected point (drop-off by default; a chip switches to pickup), pins are draggable, and a tapped point is labelled “Map point near …” (nearest known place within 3 km). “Use my location” uses the browser’s geolocation.
- **This is the only third-party code on the site**, and only on `checkout.html`. If it fails to load (offline, blocked), the map is hidden, a note is shown and typed places still work.
- **Tile usage**: OpenStreetMap’s tile servers are for light use and require attribution (shown). For heavy traffic, switch the tile URL in `checkout.js` to a commercial provider. Pages opened from disk (`file://`) send no Referer; tiles loaded fine in testing, but OSM may restrict such requests in future. A hosted site has no such issue.
- **Privacy**: no address is sent anywhere except in the customer’s own WhatsApp message. Tile requests reveal only which map area is viewed.

---

## 7. CSS

- One file, `style.css`. **Design tokens** (colours, type scale, spacing, radius, shadows, the selvedge/twill patterns) are at the top in `:root`. Change those rather than hard-coding values.
- Mobile-first: base styles are for phones; `min-width` media queries at 560/640/768/900/960/1024px.
- Fonts: Young Serif (headings), Figtree (body), IBM Plex Mono (tags, prices), loaded from Google Fonts via `@import`, with system fallbacks offline.
- `[hidden]` is forced to `display:none !important`, so always use the `hidden` attribute to hide things.
- `prefers-reduced-motion` disables all animation.
- Signature element: the woven “selvedge” stripe (`--selvedge`) and diagonal “twill” (`--twill`). Use them sparingly.
- Watermarked AI photos (p2–p5, s, s1, s2) use `class="crop-wm"` (4:3 crop from the top) to hide the “Meta AI” mark.

---

## 8. What works / what does not

### Works
- All pages, menus and links; responsive from 320px phones to desktop; keyboard navigation and visible focus.
- Shop: search, category and type filters, price and name sorting, quick view, URL-shareable filters.
- Cart and wishlist saved per browser, synced across tabs; counts in the header.
- Checkout → WhatsApp with the full order; contact form → WhatsApp or email; validation with clear messages.
- Store Dashboard: add, edit, duplicate, delete, price, photo upload with resize, draft preview across the site, export of `products.js` and photos.
- Category pages for all 11 categories, with empty states that link to the contact form.
- Missing photos show labelled placeholders and appear automatically once saved.

### Does not work yet (needs a server or a decision)
| Area | Current state | What it would take |
|---|---|---|
| **Accounts (Login/Register)** | UI and validation only; nothing is sent or stored | A backend with auth (e.g. Firebase Auth or Supabase), password hashing and sessions. **Never store passwords in localStorage.** |
| **Dashboard publishing** | Changes stay in one browser until `products.js` is exported and uploaded manually | A small backend or headless CMS with an authenticated admin, then load products from it. This conflicts with the `file://` rule, so discuss it with the owner first. |
| **Dashboard login** | None (safe, because a draft only affects its own browser) | Required as soon as the dashboard writes to a server |
| **Online payment** | None. Payment is shown as **“Pending”** (checkout page, confirmation screen, FAQ, and a “Payment: Pending” line in every WhatsApp order); it is arranged on WhatsApp | Mobile Money (MTN/Orange) or a card provider; needs a server for webhooks |
| **Order history / stock** | None | Backend database |
| **Prices** | Sample prices (realistic, not confirmed) | Owner to replace with real prices |
| **Blog articles** | Titles and teasers only | Owner to supply text |
| **Search engines** | Basic titles only | Add meta descriptions, Open Graph tags, `sitemap.xml`, `robots.txt` once a domain exists |
| **French version** | English only | Likely useful for Cameroon; would need translated copy from the owner |

### Known issues / caveats
- **Prices are sample prices** (set at the owner’s request so the shop looks complete). They must be replaced with real prices before taking real orders.
- Many photos are stock or AI-generated; confirm licences before going live. `img/logo.png` is the brand logo with a **transparent background** (watermark removed); `img/logo-with-background.png` is the same logo on its original grey background. Neither is used on the pages yet (the site uses the text logo).
- The displayed email (`weavonixtextile@gmail.com`) differs from the real inbox (`nestybrown80@gmail.com`) at the owner’s request; mailto links go to the real inbox. Make sure the displayed address exists, or visitors who copy it will lose mail.
- Photos are not optimised: several are ~300–400 KB. Convert to WebP or resize before launch.
- `IMAGE_LIBRARY` in `dashboard.js` is a hand-kept list (a static site cannot list folders). Update it when photos are added.
- `404.html` has `<base href="/">` so it is styled at any wrong address on a host (e.g. `/a/b/c`). Opened from disk it looks unstyled, which is expected; it is only used by hosts.
- **Hosting:** Netlify, configured by `netlify.toml` (base directory `weavonix-textile`, no build, security headers). See `docs/DEPLOY-NETLIFY.md`. Keep `Referrer-Policy` at least `strict-origin-when-cross-origin`: OpenStreetMap tiles are refused without a Referer.
- Product images uploaded in the dashboard are stored as data URLs in the draft until exported.

---

## 9. Testing checklist

There is no test framework (no build step). Before each release:

1. **Links:** every `href`/`src` resolves, every `#anchor` exists, every `category.html?c=` id exists in `products.js`, every `Products.html?product=` id exists. A bash loop with `grep` was used during development; see CHANGELOG.
2. **Syntax:** `node --check js/*.js`.
3. **Manual flows** in a fresh browser profile:
   - add 2 products to the cart → change quantity → remove one → checkout with empty fields (errors) → valid details (WhatsApp opens with the right text);
   - wishlist heart → wishlist page → add to cart;
   - search “pool”, filter Robes, sort by price, open quick view, close with Esc and backdrop;
   - category page with products (`?c=bath`), without (`?c=surgical`), unknown (`?c=xyz`);
   - dashboard: add a product with a price → visible in the shop with the yellow banner → export → the downloaded file contains it → Discard draft → banner gone;
   - Login/Register: errors, show/hide password, “coming soon” message, no navigation;
   - checkout delivery: type “Limbe” (2 000 FCFA), an unknown place (warning, order still possible), tap the map in Buea (500–1 000 FCFA), switch the chip to pickup and tap elsewhere, drag a pin; the summary total and the WhatsApp text must match. Repeat offline: the map hides and typed places still work.
4. **Responsive:** 390px wide (phone) and 1366px (desktop). Open the mobile menu and close it with Esc.
5. **Reduced motion:** turn on the OS setting; nothing animates.

Headless Edge/Chrome was used for automated checks: `msedge --headless=new --dump-dom <page>` with a temporary injected test script, and `--screenshot` with 390px iframes (headless windows can’t go below ~500px wide).

---

## 10. How to…

- **Add a page:** copy a simple page (e.g. `blog.html`), keep the skeleton in §2, add a link to it (menu in `js/layout.js` or footer), run the link checks.
- **Add a menu item:** edit the `HEADER` (or `FOOTER`) string in `js/layout.js`.
- **Add a category:** append to `WEAVONIX_CATEGORIES` in `products.js`; it appears in the shop dropdown, the dashboard and at `category.html?c=<id>`. Add it to the menu and to the list in `category.html` and `Products.html`.
- **Change colours or fonts:** edit tokens in `:root` in `style.css`.
- **Change the WhatsApp number:** see `docs/OWNER-GUIDE.md` §5.
