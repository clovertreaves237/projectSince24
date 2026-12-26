# AIDIFY — Personalized & Accessible E-commerce

AIDIFY is an inclusive marketplace prototype where buyers and sellers of all abilities can shop and sell
without barriers. It is built with plain HTML, CSS and JavaScript (no framework, no build step), and all
data is stored in the browser's `localStorage`.

➡️ **New here? Start with [about_project.md](about_project.md).**

---

## Quick start

This project lives in the `aidify/` folder of the `projectSince24` repository. From that folder,
you only need a static web server. Choose one:

| Option | Command / action |
|---|---|
| VS Code **Live Server** | Right-click `index.html` → *Open with Live Server* (port 5501 is configured in `.vscode/settings.json`). |
| Node.js | `npx http-server . -p 5501 -c-1` then open <http://localhost:5501> |
| Python 3 | `python -m http.server 5501` then open <http://localhost:5501> |

`index.html` redirects to the landing page. Opening the files straight from disk (`file://`) mostly works,
but a local server is recommended so that `localStorage` behaves the same across pages.

> On the first visit, a demo catalogue is added automatically so the store isn't empty.
> To start completely fresh, clear the site's storage in your browser's DevTools (Application → Local Storage).

## Pages

| Page | Purpose |
|---|---|
| `landing_page.html` | Marketing / entry page (how it works, categories, testimonials) |
| `Home_page.html` | Personalised shopping home |
| `Product.html` | Full catalogue, search and product details |
| `Categories.html` | Products grouped by category, with filter chips |
| `Wishlist.html`, `Cart.html`, `Checkout.html` | Saving, buying and ordering |
| `userprofile.html` | Profile, orders, preferences |
| `ContactPage.html`, `Messages.html` | Support |
| `About.html` | About the company |
| `setupstore.html`, `sellersStore.html` | Seller onboarding and dashboard |

The full map and user flows are in [docs/PAGES.md](docs/PAGES.md).

## Project structure

```
├── index.html               # entry → landing_page.html
├── 404.html                 # styled "page not found"
├── netlify.toml             # Netlify hosting settings
├── *.html / *.css / *.js    # one set per page
├── accessibility-manager.js # applies & persists accessibility settings
├── i18n.js                  # EN / FR translations
├── shared/
│   ├── theme.css            # design tokens + global accessibility styles (loaded last)
│   ├── navbar.js            # shared top navigation + accessibility panel
│   ├── footer.js            # shared footer
│   ├── cart.js              # window.AIDIFY_CART API
│   ├── ui.js                # toasts, skip link, favicon, back-to-top
│   └── seed.js              # one-time demo catalogue
├── assets/                  # default avatar
├── docs/                    # project documentation
└── about_project.md         # what this solution is about
```

## Documentation

| Doc | What's inside |
|---|---|
| [about_project.md](about_project.md) | Vision, audience, features, status |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How the code is organised and how pages talk to each other |
| [docs/DATA_MODEL.md](docs/DATA_MODEL.md) | Every `localStorage` key and object shape |
| [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md) | Accessibility features, standards and how to extend them |
| [docs/PAGES.md](docs/PAGES.md) | Page catalogue, navigation map and user flows |
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) | Local setup and coding conventions |
| [docs/DEPLOY-NETLIFY.md](docs/DEPLOY-NETLIFY.md) | Hosting on Netlify (base directory `aidify`) |
| [docs/TESTING.md](docs/TESTING.md) | Manual QA checklist and accessibility testing |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Branching, commits and pull requests |
| [CHANGELOG.md](CHANGELOG.md) | Notable changes |

## Status

This is a prototype: there's no backend, no real payments and no authentication. See the
roadmap in [about_project.md](about_project.md#6-roadmap-ideas).
