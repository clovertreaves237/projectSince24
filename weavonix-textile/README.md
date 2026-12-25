# Weavonix Textile — website

Online store for Weavonix Textile (household and institutional textiles: towels, bath linens, robes, rugs, bed linens and more).
Built with **plain HTML, CSS and JavaScript**, with no frameworks, no build step and no server.

- **Open it:** double-click `index.html`. Everything works straight from the folder (`file://`), offline included (fonts fall back to system fonts without internet).
- **Publish it:** host it on Netlify. Step-by-step instructions are in [`docs/DEPLOY-NETLIFY.md`](docs/DEPLOY-NETLIFY.md), and the settings are in `netlify.toml`. Any other static host works too (upload the folder).
- **Orders** are sent to the shop’s WhatsApp (+237 621 386 380) with the full order written out. There is no online payment.

## Documentation

| File | Who it is for |
|---|---|
| [`docs/OWNER-GUIDE.md`](docs/OWNER-GUIDE.md) | The shop owner: prices, adding products with the dashboard, photos, contact details. No coding needed. |
| [`docs/DEVELOPER.md`](docs/DEVELOPER.md) | Developers: how the site is built, what works, what does not, known limitations and how to extend it. |
| [`docs/DEPLOY-NETLIFY.md`](docs/DEPLOY-NETLIFY.md) | Putting the site online with Netlify, step by step. |
| [`CHANGELOG.md`](CHANGELOG.md) | What changed, and when. |

## Folder layout

```
index.html            Homepage
*.html                One file per page (21 pages, listed in docs/DEVELOPER.md)
style.css             All styles (design tokens at the top)
js/layout.js          Shared header, menu and footer: edit the menu HERE
js/store.js           Cart, wishlist, prices (FCFA), WhatsApp/email links, dashboard drafts
js/products.js        THE PRODUCT LIST and categories: prices live here
js/shop.js            Products page + category pages: search, filters, sorting, quick view
js/category.js        Category page (category.html?c=bed …)
js/cart.js            Cart page
js/wishlist.js        Wishlist page
js/checkout.js        Checkout → WhatsApp (with delivery map and fee estimate)
js/delivery.js        DELIVERY FEES, shop location and place list: edit fees here
js/contact.js         Contact form → WhatsApp or email
js/dashboard.js       Store Dashboard (add/edit products, export products.js)
js/auth.js            Login/Register pages (form checks only; accounts are not live yet)
img/                  Photos
docs/                 Documentation
```

## Quick facts

- **Currency:** FCFA. Products without a price show “Price on request”.
- **Prices are currently SAMPLE prices**, to be replaced with real ones before taking orders.
- **Cart and wishlist** are saved in the visitor’s browser (`localStorage`).
- **Accounts:** the Login and Register pages are designed but **not functional**, because they need a server. Ordering works without an account.
- **Store Dashboard** (`dashboard.html`, linked in the footer): add and edit products in the browser, then export a new `js/products.js` to publish.
