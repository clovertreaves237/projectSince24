# projectSince24

A collection of projects. Each project lives in its own folder with its own README; this page gives a short rundown of each one.

## Projects

| Project | Folder | Type | Status |
|---|---|---|---|
| Taxica | [`taxica/`](taxica/) | Cab booking website | Front end complete; backend not started |
| Weavonix Textile | [`weavonix-textile/`](weavonix-textile/) | Online textile store | Working site; real prices and some content still to come |

---

### Taxica: online cab booking website
**Folder:** [`taxica/`](taxica/) · **Tech:** Eleventy 3, HTML/CSS/JavaScript, Leaflet + OpenStreetMap

A mobile-first taxi booking site for the Mile 17 / Buea area of Cameroon:
- Riders set pick-up and drop-off points on a live map (address search, map tap or GPS).
- The system assigns the nearest available driver, or the rider chooses one.
- Bookings are confirmed with payment recorded as pending.
- Drivers must complete a Driver Portal profile (licence, vehicle, photos, areas, hours) before they can go online.
- Also includes the driver finder and profiles, account pages (bookings, cancellations, payment history) and validated forms throughout.

No backend yet: data is saved in the browser and driver availability runs in demo mode. [`taxica/docs/backend-requirements.md`](taxica/docs/backend-requirements.md) lists what the backend must do.

To run it: `cd taxica && npm install && npm start`. To put it online, use Netlify with base directory `taxica` (settings in [`taxica/netlify.toml`](taxica/netlify.toml)). Full details are in [`taxica/README.md`](taxica/README.md).

---

### Weavonix Textile: online textile store
**Folder:** [`weavonix-textile/`](weavonix-textile/) · **Tech:** plain HTML/CSS/JavaScript (no frameworks, no build step), Leaflet + OpenStreetMap on checkout

An online store for Weavonix Textile (Molyko, Buea, South West Region, Cameroon), selling towels, bath linens, robes, rugs and other household and institutional textiles. Prices are in FCFA, and orders are sent to the shop on WhatsApp:
- Shop with search, category and type filters, price sorting and quick view; cart and wishlist saved in the browser.
- Checkout with a delivery map centred on Buea: the fee is estimated from the pickup and drop-off points, then the full order (items, delivery, total, “Payment: Pending”) opens in WhatsApp.
- Category pages, a contact form (WhatsApp or email), blog, FAQ, About and Fabric Gallery pages.
- A Store Dashboard to add and edit products and prices in the browser, then export them to publish.
- Mobile-first, accessible design that works when opened straight from the folder.

Not done yet: real accounts (Login/Register are design only), online payment, real prices (the shop shows sample prices) and a few texts and photos.

To run it: open `weavonix-textile/index.html` in a browser. To put it online, use Netlify with base directory `weavonix-textile` (no build command); steps are in [`weavonix-textile/docs/DEPLOY-NETLIFY.md`](weavonix-textile/docs/DEPLOY-NETLIFY.md). Full details are in [`weavonix-textile/README.md`](weavonix-textile/README.md), with an [owner’s guide](weavonix-textile/docs/OWNER-GUIDE.md) and a [developer guide](weavonix-textile/docs/DEVELOPER.md).

---

<!-- Add the next project above this line: a row in the table, then a section like the one above. -->
