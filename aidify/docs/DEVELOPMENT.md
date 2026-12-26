# Development Guide

## Prerequisites
- A modern browser (Chrome, Edge, Firefox or Safari).
- Any static file server: VS Code **Live Server**, `npx http-server`, or `python -m http.server`.
- Optional: Git and a GitHub account.

## Run locally
```bash
# from the project folder
npx http-server . -p 5501 -c-1     # or: python -m http.server 5501
# open http://localhost:5501
```
With VS Code, install the *Live Server* extension, right-click `index.html` and choose **Open with Live Server**
(port 5501 is set in `.vscode/settings.json`).

### Reset demo data
DevTools → Application → Local Storage → `http://localhost:5501` → *Clear*. Reload, and the demo catalogue is seeded again.

## Conventions

### Files
- One `Page.html` + `page.js` + `page.css` per page; shared code goes in `shared/`.
- **Filenames are case-sensitive on the web** (GitHub Pages runs on Linux). Link with the exact case:
  `About.html`, `Product.html`, `Home_page.html`, `Messages.html`.
- Avoid spaces and `&` in filenames; use `kebab-case` for new assets (e.g. `buyer-browsing-store.webp`).

### Adding a new page
```html
<head>
  …page CSS…
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <link rel="stylesheet" href="shared/theme.css">   <!-- always last -->
  <script src="shared/ui.js"></script>
  <script src="shared/seed.js"></script>
</head>
<body>
  <main class="page-wrap"> … </main>
  <script src="your-page.js"></script>
  <script src="accessibility-manager.js"></script>
  <script src="i18n.js"></script>
  <script src="shared/navbar.js"></script>
  <script src="shared/cart.js"></script>
  <script src="shared/footer.js"></script>
</body>
```
Then add a link to the navbar (`shared/navbar.js`) or the footer (`shared/footer.js`) if needed, plus EN and FR strings in `i18n.js`.

### JavaScript
- Plain ES2017+, with no globals beyond the `window.AIDIFY_*` namespaces.
- Wrap each page script in an IIFE or keep its functions prefixed.
- Read storage defensively: `try { JSON.parse(localStorage.getItem(k)) } catch { … }`.
- **Escape** user-provided text before `innerHTML` (each page script has an `escapeHTML` / `esc` helper).
- Use `AIDIFY_CART` for cart changes and `AIDIFY_UI.toast()` for feedback.

### CSS
- Use the tokens from `shared/theme.css` (`--primary`, `--surface`, `--text`, `--muted`, `--border`, `--radius`, `--shadow`).
- Mobile first. There must be no horizontal scroll at 320 px.
- Don't use `!important` in page CSS unless you're overriding legacy inline styles.

### i18n
Add the key to both `EN` and `FR` in `i18n.js`, then mark the element `data-i18n="section.key"`.

## Deploy
AIDIFY lives in the `aidify/` folder of the `projectSince24` repository and is hosted on **Netlify**
(base directory `aidify`, no build command). Step-by-step instructions are in [DEPLOY-NETLIFY.md](DEPLOY-NETLIFY.md).

Any other static host works too (Vercel, GitHub Pages): serve the `aidify/` folder as-is.

## Useful snippets
```js
AIDIFY_CART.add({ id: 'demo-1', title: 'Headphones', price: 129.99 });
AIDIFY_UI.toast('Saved!', 'success');
AIDIFY_I18N.setLang('FR');
AIDIFY_ACCESSIBILITY.updateSetting('darkMode', true);
localStorage.removeItem('aidify.demoSeeded'); localStorage.removeItem('aidify.products'); // re-seed on reload
```
