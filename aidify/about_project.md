# About the Project — AIDIFY

> **AIDIFY** — *Personalized & Accessible E-commerce Platform*
> A marketplace where buyers and sellers of **all abilities** can connect, shop and run a business without barriers.

---

## 1. What problem does AIDIFY solve?

Most online stores are built for a "default" user: someone with perfect sight, fine motor control, a mouse,
and the patience for cluttered pages. For millions of people — those with low vision, colour blindness,
dyslexia, motor impairments, vestibular disorders, or simply older users — everyday online shopping is
frustrating or impossible. Sellers with disabilities face the same barriers when they try to open a store.

AIDIFY's answer is to make **accessibility and personalisation the core of the product**, not an afterthought:

- Every page carries the same **Accessibility panel**, and each setting applies across the whole site and is remembered between visits.
- The interface adapts to the person (text size, contrast, dark mode, dyslexia-friendly type, motion, layout density, read-aloud).
- Selling is just as accessible as buying: anyone can set up a store and publish products in a few guided steps.

## 2. Who is it for?

| Audience | What they get |
|---|---|
| **Buyers with disabilities** | Large text, high contrast, dark mode, dyslexia font, link highlighting, big cursors, reduced motion, text-to-speech, keyboard-friendly navigation, a single-column layout option. |
| **All buyers** | A clean, fast store with search, categories, wishlist, cart, checkout, order history and support chat. |
| **Sellers / entrepreneurs** | A store-setup wizard and a seller dashboard to create and edit products, track orders, read messages and see simple stats. |
| **Elderly & non-technical users** | Simple language, big tap targets, predictable navigation, toast confirmations instead of blocking pop-ups. |

## 3. Key features

**Shopping**
- Landing page that explains the marketplace, with shortcuts into shopping and selling.
- Personalised home page: Featured (top-rated or liked), New Arrivals and Recommended products.
- Product catalogue with ranked search, pagination, a product detail dialog, related items, likes and wishlist.
- Categories page with filter chips and deep links (for example `Categories.html#category=Electronics`).
- Cart with quantity controls, then checkout, which records an order.
- User profile with orders, wishlist, preferences, wallet/rewards placeholders and settings.
- Contact page and a support-chat (Messages) page.
- English / French interface language (`i18n.js`).

**Selling**
- `setupstore.html` — create a store (name, logo, details).
- `sellersStore.html` — a single-page seller dashboard: create, edit and publish products, view orders and inbox, and see charts.
- Products published by sellers appear on the shopping pages straight away.

**Accessibility (available on every page)**
- Font size (4 steps), dyslexia-friendly font, text-to-speech (read main content, the whole page or a selection; optional auto-read).
- High contrast, dark mode, link highlighting.
- Grid layout (1–4 columns), large cursors, reduce motion (it also follows the operating-system preference).
- Skip-to-content link, visible keyboard focus rings, ARIA labels, live-region toasts and `Escape` to close dialogs.

## 4. How it is built (in one paragraph)

AIDIFY is a **front-end-only prototype** written in plain **HTML, CSS and JavaScript**, with no framework and no build step.
All data (products, cart, wishlist, orders, messages, profile, settings) is kept in the browser's
**`localStorage`**. That lets the whole marketplace run from static files, so it can be hosted anywhere
(GitHub Pages, Netlify, or any static server) or opened with VS Code Live Server. Shared behaviour lives
in `shared/` (navbar, footer, theme, cart API, toasts, demo-data seeder) and `accessibility-manager.js`.
See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for details.

## 5. Current status and limits

AIDIFY is a **working prototype / demo**, not a production store:

- There is **no backend**: data lives only in the current browser and is not shared between users or devices.
- **No real payments** are made; checkout just records an order locally.
- There are **no real accounts or authentication**; the profile is a local guest profile.
- The newsletter and pre-signup forms on the landing page simulate a network call.
- On first visit, a **demo catalogue** (18 products in 7 categories) is added so the store isn't empty.
  Sellers' own products are never overwritten.

## 6. Roadmap ideas

1. Backend API and database (products, users, orders), with authentication.
2. Real payment provider integration (test mode first).
3. Image uploads to cloud storage instead of data-URLs in `localStorage`.
4. Automated accessibility testing (axe-core / Lighthouse CI) and end-to-end tests.
5. More languages, currency conversion and region-specific shipping.
6. Seller analytics built from real data instead of illustrative trends.

## 7. Team & repository

- Originally developed as `AIDIFY_TEAM_REPO`; now lives in the `aidify/` folder of
  [`projectSince24`](https://github.com/clovertreaves237/projectSince24).
- Hosting: Netlify (see [`docs/DEPLOY-NETLIFY.md`](docs/DEPLOY-NETLIFY.md)).
- Documentation index: [`README.md`](README.md) and the [`docs/`](docs) folder.
