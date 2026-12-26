# Changelog

All notable changes to this project are documented here.

## [1.2.0] — 2026-12-26

### Added
- Netlify hosting: `netlify.toml` (base directory `aidify`, no build, security headers, redirects for
  old file names), a styled `404.html`, and a step-by-step guide in `docs/DEPLOY-NETLIFY.md`.
- The project now lives in the `aidify/` folder of the `projectSince24` repository.

## [1.1.0] — 2026-12-26

### Fixed
- **Broken links & missing files**
  - Added the missing `shared/cart.js` (it was referenced by the landing page and the seller dashboard but didn't exist).
  - Fixed `/newarrival.html` (didn't exist) and root-absolute `/ContactPage.html` links.
  - Fixed the landing page's "Start Shopping" link (`Landingpg/landing_page.html` → `Home_page.html`).
  - Replaced the missing `accessible product.webp`, `logo-removebg-preview (1).png` and `assets/default-avatar.png` (now `assets/default-avatar.svg`, with migration of saved profiles).
- **Navigation**: the landing page's category tiles, "Start shopping" and "Open store" only showed a toast; they now navigate. Search on the Home page did nothing; it now opens results.
- **Product page**: "Buy now" now goes to checkout; removed about 470 lines of commented-out dead code; replaced the placeholder demo heading and page title.
- **Seller dashboard**: recent orders showed `[object Object]` as the buyer; `LS.settings` was undefined.
- **Language**: unified the duplicate keys `aidify_language` / `aidify.language`; the language menu now works on every page with the navbar.
- **Home page**: the duplicate hamburger button, the hero not being contained, raw `$24.5` prices, unescaped product text (XSS risk), and badges not updating.
- **Layout**: horizontal scrolling on mobile (Checkout, About, Profile, Landing) caused by off-canvas panels and the hero image.
- **Content hidden by animations**: reveal-on-scroll no longer hides content already on screen and is disabled under reduced motion.
- The landing page loaded `userprofile.css` by mistake, which broke its header.

### Added
- `shared/theme.css` — a unified design system and global accessibility styles for every page.
- `shared/ui.js` — non-blocking toasts (replacing `alert()`), skip link, favicon, active nav state, back-to-top.
- `shared/seed.js` — a demo catalogue of 18 products in 7 categories, so the store is never empty.
- `shared/footer.js` — one consistent footer with only working links (replacing 6 different footers with dead `#` links).
- Categories: filter chips, aliases (`fashion` → Clothing, `home` → Home & Living), and empty states.
- Product search: a result count with **Clear search**, announced to screen readers.
- Keyboard support for product cards; `Escape` closes the Home modal; focus returns after closing.
- Sale badges, star ratings and formatted prices on Home cards.
- A rebuilt landing header with **Shop now** and **Sell on AIDIFY** calls to action.
- `index.html` is now a real entry point (redirects to the landing page).
- Documentation: `about_project.md`, `README.md`, `docs/*`, `CONTRIBUTING.md`, this changelog.

### Changed
- Renamed files to web-safe, consistent names: `ABOUT.HTML` → `About.html`, `mesage.html` → `Messages.html`,
  `P&AEF_copy.png` → `logo.png`, `P&AEF.png` → `logo-large.png`, `buyer brwsing a stre.webp` → `buyer-browsing-store.webp`.
- Removed unused or duplicate files: `landing_page.CSS`, `logo-removebg-preview.png` (identical to `P&AEF.png`), `logo-placeholder.txt`.
- Featured products fall back to the top-rated items (instead of duplicating New Arrivals).

## [1.0.0]
- Initial team prototype.
