# Pages & User Flows

## Page catalogue

| File | Audience | Description | Shared navbar | Shared footer |
|---|---|---|:-:|:-:|
| `index.html` | all | Redirects to `landing_page.html` (GitHub Pages entry point) | – | – |
| `landing_page.html` | visitors | Marketing page: hero, stats, how it works, categories, testimonials, sign-up | own header | ✔ |
| `Home_page.html` | buyers | Personalised home: Featured, New Arrivals, Recommended, quick links | ✔ (enhanced) | ✔ |
| `Product.html` | buyers | Full catalogue, search, pagination, detail dialog, message the seller | ✔ (enhanced) | ✔ |
| `Categories.html` | buyers | Products grouped by category, filter chips, `#category=` deep links | ✔ | ✔ |
| `Wishlist.html` | buyers | Saved products | ✔ | ✔ |
| `Cart.html` | buyers | Quantities, remove, clear, summary | ✔ | ✔ |
| `Checkout.html` | buyers | Shipping and payment form → order | ✔ | ✔ |
| `userprofile.html` | buyers | Profile, orders (`#orders`), settings (`#settings`), become a seller | own top bar | – |
| `ContactPage.html` | all | Contact form and support details | ✔ | ✔ |
| `Messages.html` | all | Support / buyer–seller live chat (simulated) | – | – |
| `About.html` | all | Company story, values, team, testimonials | ✔ | ✔ |
| `setupstore.html` | sellers | Create a store | ✔ | – |
| `sellersStore.html` | sellers | Seller dashboard (hash routes below) | own top bar | – |

### Seller dashboard routes (`sellersStore.html#/…`)
`#/dashboard` · `#/products` · `#/create-product` · `#/edit-product/<id>` · `#/product/<id>` · `#/orders` · `#/inbox`

## Navigation map

```
index.html ──► landing_page.html
                 ├─ Shop now / Start Shopping ─► Home_page.html
                 ├─ Category tiles ───────────► Categories.html#category=<name>
                 └─ Sell on AIDIFY / Open Your Store ─► setupstore.html (or sellersStore.html if a store exists)

Top navbar (every shopping page)
  Logo/Home ─► Home_page.html      Products ─► Product.html     Categories ─► Categories.html
  About ─► About.html              🎧 ─► ContactPage.html        👤 ─► userprofile.html
  ♥ ─► Wishlist.html               🛒 ─► Cart.html               Search ─► Product.html (with query)
```

## Key user flows

### 1. Buy a product
1. Landing → **Shop now** → Home.
2. Search in the navbar *or* open a product card → detail modal or dialog.
3. **Add to cart** (a toast confirms it and the badge updates) → 🛒 **Cart** → **Checkout**.
4. Fill in the shipping details → **Place order** → the order is saved to `aidify.orders`, the cart is cleared, and a confirmation is shown.
5. The order appears in the profile (`userprofile.html#orders`) and the seller dashboard.

### 2. Open a store and sell
1. Landing → **Sell on AIDIFY** → `setupstore.html` → fill in the form → **Create store**.
2. Seller dashboard → **Create product** → **Publish**.
3. The product appears immediately on Home, Product and Categories.

### 3. Personalise accessibility
1. Click **Accessibility** in the top bar → choose settings.
2. The settings apply instantly and stay on across pages and visits. Use **Reset** to restore the defaults.

### 4. Get help
- 🎧 → Contact page (form) or **Start chat** → `Messages.html`.
- A product dialog → **Message the seller** → the seller's dashboard inbox.
