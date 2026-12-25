# Hosting on Netlify

The site is plain HTML/CSS/JS, so Netlify only needs to *serve* the `weavonix-textile` folder: there is nothing to build. Settings are in [`netlify.toml`](../netlify.toml).

There are two ways. **Option A** is recommended: every `git push` updates the live site automatically.

---

## Option A: connect the GitHub repository (automatic updates)

1. Go to **https://app.netlify.com** and sign up or log in (choose **“Sign up with GitHub”**; it’s the easiest).
2. Click **Add new site → Import an existing project**.
3. Choose **GitHub**, authorise Netlify if asked, and pick the repository **`clovertreaves237/projectSince24`**.
   - If you don’t see it, click **“Configure the Netlify app on GitHub”** and give Netlify access to that repository.
4. On the **site settings** screen, enter exactly:

   | Setting | Value |
   |---|---|
   | Branch to deploy | `main` |
   | **Base directory** | `weavonix-textile` |
   | Build command | *(leave empty)* |
   | Publish directory | `weavonix-textile` (Netlify fills this in from the base directory; leave it) |

5. Click **Deploy**. After about a minute the site is live at a random address such as `https://jolly-otter-123abc.netlify.app`.
6. **Give it a nicer name:** *Site configuration → Change site name* → for example `weavonix-textile` → the address becomes `https://weavonix-textile.netlify.app` (if the name is free).

**From now on:** every push to `main` that changes something in `weavonix-textile/` redeploys the site automatically. Pushes that only change other projects (like `taxica/`) are skipped.

> **Taxica is a separate Netlify site.** To host it too, repeat these steps with base directory `taxica`. It has a build step (Eleventy); see `taxica/README.md`.

---

## Option B: drag and drop (no GitHub, manual updates)

1. Go to **https://app.netlify.com/drop** (log in).
2. Drag the **`weavonix-textile` folder** onto the page.
3. The site is live within seconds. To update it later, open the site in Netlify → **Deploys** → drag the folder again.

---

## Use your own domain (optional)

1. Buy a domain (e.g. from Namecheap, Google Domains’ successor Squarespace, or a Cameroonian registrar for `.cm`).
2. In Netlify: **Domain management → Add a domain** → type it → follow the DNS instructions (either point the domain’s nameservers to Netlify, or add the records Netlify shows).
3. HTTPS (the padlock) is switched on automatically and free.

---

## After the first deploy: check these

- [ ] Home page, menu (also on a phone), and a few category pages open.
- [ ] Add to cart → checkout → **the map shows Buea** → the delivery fee appears → “Send order on WhatsApp” opens WhatsApp with the order.
- [ ] “Use my location” asks for permission (it only works on `https://`, which Netlify provides).
- [ ] A wrong address, e.g. `/this/does-not-exist`, shows the styled **“We can’t find that page”** page.
- [ ] The Store Dashboard works. Remember that dashboard drafts live in **your** browser; to publish product changes, replace `js/products.js` in the repository and push (see `docs/OWNER-GUIDE.md`).

## What `netlify.toml` does

- Serves the folder as is (no build).
- Adds security headers (no framing, no MIME sniffing, a sensible referrer policy that keeps the OpenStreetMap tiles working, and geolocation allowed for this site only).
- Keeps `dashboard.html` out of search engines.
- Lets browsers cache photos for a week.
- `404.html` is used automatically for missing pages; it has `<base href="/">` so it keeps its styling at any address.

## Good to know

- **Free plan** limits (bandwidth, build minutes) are far above what this site needs.
- **Forms:** the contact and checkout forms send through WhatsApp or email, not Netlify Forms, so nothing needs to be enabled.
- **Page addresses are case-sensitive** on Netlify: `Products.html` works, `products.html` does not. All links in the site use the correct case.
