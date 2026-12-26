# Testing & QA

There is no automated test suite in the repository yet. Use this checklist before every merge.
Start each run with cleared site storage, so the demo catalogue is seeded.

## 1. Smoke test — links & loading
- [ ] `index.html` redirects to `landing_page.html`.
- [ ] Every navbar and footer link opens an existing page (no 404s in DevTools → Network).
- [ ] No red errors in DevTools → Console on any page.
- [ ] The logo and favicon show on every page.

## 2. Buyer journey
- [ ] Home shows Featured, New Arrivals and Recommended products.
- [ ] Navbar search on Home opens `Product.html` with results and a "N results for …" status; **Clear search** works.
- [ ] A product card opens details; **Add to cart** shows a toast and increments the 🛒 badge.
- [ ] Like (♥) and wishlist toggle, and the ♥ badge updates.
- [ ] Categories: the chips filter; `Categories.html#category=fashion` shows Clothing; an unknown category shows an empty state.
- [ ] Cart: + / − / Remove / Clear work, and the totals are correct.
- [ ] Checkout: the required-field validation works; placing an order clears the cart and saves the order.
- [ ] The order appears in the profile and the seller dashboard (the buyer's name, not `[object Object]`).

## 3. Seller journey
- [ ] Setup store → dashboard.
- [ ] Create product → Publish → it appears on Home, Product and Categories.
- [ ] Edit product → changes are visible to buyers.
- [ ] A message sent from the product dialog appears in the dashboard inbox.

## 4. Accessibility
- [ ] Keyboard only: <kbd>Tab</kbd> shows the skip link first; every control is reachable, with a visible focus ring.
- [ ] <kbd>Enter</kbd> / <kbd>Space</kbd> opens product cards; <kbd>Escape</kbd> closes panels, modals and dialogs.
- [ ] Each panel setting works and persists to the next page: font size, dyslexia font, high contrast, dark mode, link highlight, grid columns, large cursors, reduce motion, TTS play/pause/stop, Reset.
- [ ] 200 % browser zoom: content reflows, nothing is cut off.
- [ ] 320 px wide viewport: no horizontal scrolling.
- [ ] Screen reader (NVDA, VoiceOver or Narrator): toasts are announced; icon buttons have names.
- [ ] OS "reduce motion" on: no reveal or ticker animations.
- [ ] Language EN ⇄ FR switches the nav text and persists across pages.

## 5. Responsive
Check at 1366, 1024, 768, 390 and 320 px widths: the navbar collapses to the hamburger, grids reflow, and footer columns stack.

## Automated checks (recommended)
```bash
# Lighthouse (performance, a11y, best practices, SEO)
npx lighthouse http://localhost:5501/Home_page.html --view

# axe-core accessibility scan
npx @axe-core/cli http://localhost:5501/Product.html
```
The goal is Lighthouse Accessibility ≥ 95 on every page.
