# Deploying AIDIFY to Netlify

AIDIFY lives in the `aidify/` folder of the
[`projectSince24`](https://github.com/clovertreaves237/projectSince24) repository, next to other projects.
It's plain HTML/CSS/JS, so Netlify only has to serve the folder: there's no build step.

All settings are in [`../netlify.toml`](../netlify.toml).

## One-time setup (Netlify dashboard)

1. Sign in at <https://app.netlify.com> (signing in with GitHub is easiest).
2. **Add new site → Import an existing project → GitHub**, and authorise Netlify if asked.
3. Pick the **`projectSince24`** repository.
4. Fill in the build settings:

   | Setting | Value |
   |---|---|
   | Branch to deploy | `main` |
   | **Base directory** | `aidify` |
   | Build command | *(leave empty)* |
   | Publish directory | `aidify` (Netlify shows it relative to the repo; `netlify.toml` sets `publish = "."` inside the base directory) |

5. Click **Deploy**. After about a minute the site is live at a `https://<random-name>.netlify.app` address.
6. Optional: **Site configuration → Change site name** (for example `aidify-shop`, giving `https://aidify-shop.netlify.app`),
   or add a custom domain under **Domain management**.

> The same repository can host several Netlify sites, one per project folder. Each site has its own
> base directory, and Netlify skips a deploy when nothing inside that folder changed.

## After setup

Every push to `main` that changes something in `aidify/` redeploys the site automatically.
Each deploy is listed under **Deploys**, and you can roll back to any earlier one with one click.

## What `netlify.toml` does

- Opens `/` on `landing_page.html`, and redirects the old names `/ABOUT.HTML` and `/mesage.html` to the new ones.
- Serves `404.html` for missing addresses (it uses a root `<base>`, so it stays styled at any depth).
- Adds basic security headers, keeps the seller pages out of search engines, and caches images for a week.

## Deploy from the command line (optional)

```bash
npm install -g netlify-cli
netlify login                      # opens the browser once
cd aidify
netlify deploy                     # draft preview URL
netlify deploy --prod              # publish
```

## Things to check after the first deploy

- [ ] `/` opens the landing page; **Shop now** opens the shop.
- [ ] Products appear (the demo catalogue is seeded on each visitor's first visit).
- [ ] `/some-missing-page` shows the styled 404 page.
- [ ] Links work; file names are case-sensitive on Netlify (`About.html`, not `about.html`).

## Remember

Data is stored in each visitor's own browser (`localStorage`). Everyone gets their own cart, orders and
seller store, and nothing is shared between visitors until a backend is added.
