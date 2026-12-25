# Owner’s guide (no coding needed)

This guide covers the everyday changes: products, prices, photos and contact details.

---

## 1. Add or change products: the Store Dashboard

Open **`dashboard.html`** (the link is in the footer of every page: “Store dashboard”).

1. **Edit.** Fill in the form on the left to add a product, or press **Edit** next to an existing one.
   - **Category:** which category page it appears on (Bath, Bed, Surgical…).
   - **Type:** the filter button in the shop (for example *Towels*, *Robes*). A new type creates a new button automatically.
   - **Price in FCFA:** a whole number such as `12500`. Leave it empty to show “Price on request”.
   - **Photo:** pick a photo already on the site, or upload a new one (it is resized automatically).
   - **Details** (optional): lines such as *Size → 24″ × 50″* or *Case pack → 60*.
2. **Preview.** Your changes are saved as a **draft in this browser only**. Open the shop: you’ll see them, with a yellow bar at the top saying you are previewing unpublished changes. Other visitors do **not** see them yet.
3. **Export.** Press **Export products.js**, then **Download products.js**. If you uploaded new photos, download each one too.
4. **Publish.** In the website folder:
   - replace `js/products.js` with the file you downloaded;
   - put the downloaded photos in the `img` folder (keep the names exactly as shown);
   - upload the website folder to your host again.

   Everyone now sees the changes. Back in the dashboard you can press **Discard draft** (your browser then shows the published version, which is now the same).

**Good to know**
- Delete asks you to click twice, to avoid mistakes.
- **Discard draft** throws away all unpublished changes in this browser.
- The draft lives in this browser. Clearing your browser data deletes an unexported draft, so export when you finish.
- There is no login on the dashboard yet. That is safe: anyone who opens it can only change **their own** browser’s draft, never your live site.

---

## 2. Set prices quickly by hand (alternative)

Open `js/products.js` in a text editor (Notepad works) and change, for example:

```js
price: null,      // shows "Price on request"
price: 12500,     // shows "12 500 FCFA"
```

Write prices as plain numbers: no spaces, dots or “FCFA”. Save, then upload the file.

---

## 3. Delivery fees

At checkout the customer chooses a **pickup point** (your shop in Molyko, Buea, by default) and a **drop-off point**, by typing a place or tapping the map (centred on Molyko, Buea). The site estimates the road distance and shows the fee, which is added to the order total and the WhatsApp message (with a Google Maps link to the drop-off).

Current estimated fees (typical Cameroon prices, set Dec 2026):

| Zone (road distance from pickup) | Fee |
|---|---|
| Same neighbourhood (up to 3 km) | 500 FCFA |
| Within Buea (up to 8.5 km) | 1 000 FCFA |
| Fako: Limbe, Tiko, Mutengene… (up to 35 km) | 2 000 FCFA |
| Douala, Kumba & nearby towns (up to 120 km) | 3 000 FCFA |
| Other regions: Yaoundé, Bamenda… (up to 400 km) | 5 000 FCFA |
| Far regions: North, East… | 8 000 FCFA |

**To change fees:** open `js/delivery.js` and edit the `fee:` numbers (or the `upToKm:` limits). The checkout and the FAQ table both read from this file, so you only change it once.

**To add a place customers can type:** add a line to `places` in `js/delivery.js` with its name and map position (`lat`, `lng`). In Google Maps, right-click the spot to copy its numbers.

Fees are shown to customers as **estimates**; you confirm the final fee on WhatsApp. The map needs internet; without it, customers can still type a place.

---

## 4. Photos still missing

These show a yellow placeholder box until you add the photo. **Save the file with exactly this name in the `img` folder** and it appears by itself; no code changes needed.

| Save as | Where it appears |
|---|---|
| `img/bed.jpg` | Homepage “Bed” tile, Gallery, Sustainability page, Bed category page |
| `img/our-story.jpg` | About page, “Our Story” |

---

## 5. Contact details

The WhatsApp number and email appear in several places:

| What | File | What to search for |
|---|---|---|
| WhatsApp used by checkout and the contact form | `js/store.js` | `WHATSAPP_NUMBER` and `WHATSAPP_DISPLAY` |
| Email: real inbox and the address shown | `js/store.js` | `EMAIL` (where mail goes) and `EMAIL_DISPLAY` (shown on the site) |
| Address and opening hours | `about.html`, `contact.html`, `js/layout.js` (footer) | `Molyko` and `every day` |
| Footer (every page) | `js/layout.js` | `wa.me/` and `mailto:` |
| About page and Contact page | `about.html`, `contact.html` | `wa.me/` and `mailto:` |
| FAQ | `Resources.html` | `wa.me/` |

The WhatsApp number must be written **with the country code and digits only** in links: `237621386380` (+237, Cameroon).

**Email:** the site *shows* `weavonixtextile@gmail.com`, but every email link actually opens a message to `nestybrown80@gmail.com`. If a visitor **copies** the shown address by hand, their mail goes to `weavonixtextile@gmail.com`, so create that Gmail account (and forward it to your inbox) or change the shown address. In the HTML, each link looks like this:
`<a href="mailto:nestybrown80@gmail.com">weavonixtextile@gmail.com</a>`: the part in `href` is where mail goes; the text between the tags is what people see.

---

## 6. Still to be supplied (shown as yellow placeholders on the site)

- **Real prices.** The shop currently shows **sample prices** so it looks complete. Replace them (dashboard or `js/products.js`) before taking real orders.
- **Delivery fees are estimates** (see §3). **Payment is set to “Pending”** for now: there is no online payment; payment is arranged on WhatsApp, and every WhatsApp order says “Payment: Pending”.
- The “five reasons” customers choose Weavonix (Resources page)
- The 5 full blog articles (Blog page)
- Classic Cam wash towel weight (Classic Cam page and product details)
- The Par Level Calculator file (Classic Cam page)
- Whether the “40% off your first order” offer is real (hidden for now in `index.html`)
- The two photos above

---

## 7. Menu and footer

The menu and footer are written **once**, in `js/layout.js`, and appear on every page. Edit the text or links there.
