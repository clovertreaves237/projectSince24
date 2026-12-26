# Data Model (`localStorage`)

All data is stored as JSON strings in the browser's `localStorage`. Clearing the site's storage resets the app.

## Commerce keys

| Key | Type | Written by | Read by |
|---|---|---|---|
| `aidify.products` | `Product[]` | seller dashboard, `shared/seed.js` | every shopping page |
| `aidify.cart` | `CartItem[]` | Home, Product, seller dashboard, `AIDIFY_CART` | Cart, Checkout, navbar badge, profile |
| `aidify.wishlist` | `string[]` (product ids) | Home, Product, Wishlist | Wishlist, navbar badge, profile |
| `aidify.likes` | `string[]` (product ids) | Product | Home (Featured) |
| `aidify.orders` | `Order[]` | Checkout, seller dashboard | seller dashboard, profile, Product news ticker |
| `aidify.messages` | `Message[]` | Product ("message the seller"), seller dashboard | seller dashboard inbox |
| `aidify.store` | `Store \| null` | setup store | seller dashboard, landing ("Open your store") |
| `aidify.sellerSettings` | `object` | seller dashboard | seller dashboard (export) |
| `aidify.livechat.<id>` | `ChatMessage[]` | Messages | Messages |
| `aidify.chatRole` | `"buyer" \| "seller"` | Messages | Messages |

## Navigation / UI state

| Key | Purpose |
|---|---|
| `aidify.searchQuery` | Query typed in the navbar on another page, used once by `Product.html` |
| `aidify.lastSelectedProduct` | Product id to open automatically on `Product.html` (used once) |
| `aidify.language` | `"EN"` or `"FR"` (the legacy key `aidify_language` is migrated automatically) |
| `aidify.demoSeeded` | `"1"` once the demo catalogue has been seeded or skipped |
| `aidify_user_preferences` | Home-page personalisation (browsing history, recent cart and wishlist ids) |
| `shopmate:user:v4` | User profile state (profile, preferences, wallet, rewards, …) |

## Accessibility settings (un-prefixed, shared by all pages)

`fontSize` (`sm|base|lg|xl`), `highContrast`, `darkMode`, `dyslexiaFont`, `linkHighlight`,
`largeCursors`, `reduceMotion` (booleans as `"true"/"false"`), `gridColumns` (`1–4|auto`),
`ttsScope` (`main|page|selection`), `ttsAutoRead` (boolean).

## Object shapes

### Product
```js
{
  id: "lq3x9a",              // string; demo items use "demo-1" … "demo-18"
  title: "Ergonomic Wireless Mouse",
  price: 34.99,
  priceCompare: 44.99,       // optional "was" price
  category: "Electronics",
  brand: "AIDIFY Select", condition: "new", sku: "AID-1004",
  stock: 34, trackInv: true,
  tags: ["electronics", "accessible"],
  weight: 0.2, length: 0, width: 0, height: 0,
  images: ["data:image/…"],  // data-URLs (uploads) or URLs
  description: "…",
  specs: [{ key: "Battery", value: "18 months" }],
  seoTitle: "", seoDesc: "",
  rating: 4.5,               // optional (demo data)
  demo: true,                // optional, demo catalogue only
  status: "published",       // "published" | "draft" — only published items are shown to buyers
  createdAt: 1767225600000
}
```

### CartItem
```js
{ id: "demo-3", qty: 2, price: 24.5, title: "Large-Button Smartphone Stand" }
```
The Cart page looks up the image and the latest title from `aidify.products`.

### Order
Two shapes exist, and the seller dashboard supports both:
```js
// From Checkout.html
{
  id: "ORD-8J89MM", createdAt: 1767225600000, status: "open",
  buyer: { fullName, email, phone, address, city, state, postal, country },
  items: [{ id, title, price, qty }],
  subtotal, shipping, total,
  paymentMethod: "card" | "mobile" | "cod",
  deliveryMethod: "standard" | "express" | …
}
// From the seller dashboard's "buy" simulation
{ id, buyer: "Guest", productId, productTitle, total, status: "open", time }
```

### Message (seller inbox)
```js
{ id, productId, from: "Buyer name", body: "Is this available in blue?", time }
```

### Store
```js
{ companyName, countryCode, phone, types: ["fashion", …], storeDesc, image /* data-URL | null */ }
```

## Limits & caveats

- `localStorage` holds roughly 5–10 MB per site. Large uploaded images (stored as data-URLs) fill it up fast.
- Data is per-browser and per-device; nothing is synced.
- All values are user-editable in DevTools; never treat them as trusted if a backend is added later.
