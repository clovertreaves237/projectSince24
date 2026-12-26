# Architecture

AIDIFY is a **static, multi-page web app**. Each page is a standalone HTML document that loads a small
set of shared scripts and styles. There is no server-side code: state is kept in `localStorage`, so every
page reads and writes the same keys (see [DATA_MODEL.md](DATA_MODEL.md)).

```
┌──────────────────────────── Browser ─────────────────────────────┐
│                                                                   │
│  Page (e.g. Product.html)                                         │
│   ├─ page CSS (product.css …)       ┐                              │
│   ├─ shared/theme.css   (last)      ┘  look & feel                │
│   ├─ shared/ui.js, shared/seed.js      (in <head>)                │
│   ├─ page script (product.js …)        page behaviour             │
│   ├─ accessibility-manager.js          a11y settings → <body> classes
│   ├─ i18n.js                           EN/FR text                 │
│   ├─ shared/navbar.js                  top bar + a11y panel       │
│   ├─ shared/cart.js                    cart API + badge sync      │
│   └─ shared/footer.js                  footer                     │
│                    │  read / write                                 │
│                    ▼                                               │
│               localStorage  (aidify.* keys)                        │
└───────────────────────────────────────────────────────────────────┘
```

## Load order (and why it matters)

| Order | File | Why |
|---|---|---|
| `<head>` | page CSS, then **`shared/theme.css`** | The theme loads last so its tokens and polish win over older page CSS. |
| `<head>` | **`shared/ui.js`** | Replaces `window.alert` with non-blocking toasts *before* page scripts run. |
| `<head>` | **`shared/seed.js`** | Adds the demo catalogue synchronously, *before* page scripts read `aidify.products`. |
| end of `<body>` | page script(s) | Usually start on `DOMContentLoaded`. |
| end of `<body>` | `accessibility-manager.js` | Exposes `window.AIDIFY_ACCESSIBILITY` and applies saved settings. |
| end of `<body>` | `i18n.js` **before** `shared/navbar.js` | The navbar's language menu relies on `window.AIDIFY_I18N`. |
| end of `<body>` | `shared/cart.js`, `shared/footer.js` | Badge sync and footer injection. |

## Shared modules

### `shared/theme.css`
- Design tokens (`--primary`, `--surface`, `--text`, `--radius`, `--shadow` …).
- Polish for shared components: navbar, product cards, chips, empty states, toasts, back-to-top, footer.
- **Global accessibility styles** for every `<body>` class set by the accessibility manager:
  `dark-mode`, `high-contrast`, `dyslexia-mode`, `link-highlight`, `large-cursors`, `reduce-motion`.
- Off-canvas panels slide with `transform` and are `visibility:hidden` when closed, so they can't widen
  the page or be tabbed into.
- `overflow-x: clip` on `html`/`body` prevents sideways scrolling without breaking `position: sticky`.

### `shared/navbar.js`
- **Injects** the navbar and accessibility panel on pages that don't have one.
- **Enhances** pages that ship their own navbar markup (Home, Product): adds the About link, removes the
  duplicate hamburger, anchors the language menu, hides zero badges, and wires search on Home.
- Binds the accessibility panel controls to `window.AIDIFY_ACCESSIBILITY.updateSetting()`.

### `accessibility-manager.js`
- Reads and writes settings (`fontSize`, `darkMode`, …), applies them as `<body>` classes and CSS variables, and provides text-to-speech (`tts.speak / pauseResume / stop`).

### `i18n.js`
- Dictionary for EN and FR. Any element with `data-i18n="key"` is translated. `setLang('FR')` saves the choice to `aidify.language` and fires the `aidify:lang` event.

### `shared/cart.js` → `window.AIDIFY_CART`
`get() · add(product, qty) · setQty(id, qty) · remove(id) · clear() · count() · subtotal() · sync()`.
It fires `aidify:cart` on change and keeps `#cartBadge` / `[data-cart-count]` in sync.

### `shared/ui.js` → `window.AIDIFY_UI`
`toast(message, type?, ms?)`, plus an automatic skip link, favicon, active-nav highlighting and a back-to-top button.

### `shared/seed.js`
If `aidify.products` is empty and the seed hasn't run before (`aidify.demoSeeded`), it writes
18 published demo products (with inline SVG art) in 7 categories. Sellers' products are never touched.

### `shared/footer.js`
Injects one consistent footer, with only working links, on the shopper-facing pages.

## Page scripts

| Script | Page | Responsibility |
|---|---|---|
| `landing_page.js` | landing | Countdown, stats animation, reveal-on-scroll, newsletter and pre-signup (simulated), language, category tiles |
| `Home_page.js` | home | Featured / New / Recommended grids, product modal, hero carousel |
| `product.js` | Product | Ranked search, pagination, detail dialog, likes, wishlist, related items, message seller, news ticker |
| `categories.js` | Categories | Grouping, filter chips, hash deep links (`#category=…`), aliases, empty states |
| `wishlist.js` | Wishlist | Render saved items |
| inline scripts | Cart / Checkout | Cart editing; checkout form → order |
| `userprofile.js` | profile | Profile state (`shopmate:user:v4`), orders, wishlist, settings drawer |
| `setupstore.js` | setup store | Store-creation form → `aidify.store` |
| `sellersStore.js` | seller dashboard | Hash-routed SPA: dashboard, products CRUD, orders, inbox, charts |

## Events

| Event (on `document`) | Fired by | Used for |
|---|---|---|
| `aidify:cart` | `shared/cart.js` | Reacting to cart changes |
| `aidify:wishlist` | Home page / pages that change the wishlist | Navbar wishlist badge |
| `aidify:lang` | `i18n.js` | Re-rendering translated text |
| `storage` (on `window`) | the browser | Keeping badges in sync across tabs |

## Design decisions

- **No build step.** Anyone can open the project and edit it, and it deploys to any static host.
- **`localStorage` as the database.** Good enough for a prototype; a backend is on the roadmap.
- **Toasts instead of `alert()`.** They don't block, they're announced to screen readers (`aria-live`), and they don't freeze automated tests.
- **Progressive reveal animations** only for content below the fold, and never when reduced motion is requested.
