# Taxica: online cab booking website

Taxica is a cab booking website for the Mile 17 / Buea area of Cameroon. Riders can book a taxi from their phone, set their own pick-up and drop-off points on a live map, and either get the nearest available driver or choose one themselves. Drivers have a portal where they must complete their profile before they can receive bookings.

> **Status:** front end complete. There is no backend yet, so bookings and driver details are saved only in the browser they were entered in. Payments stay **pending**. Driver availability is **simulated (demo mode)** until drivers go online through the portal. See [`docs/backend-requirements.md`](docs/backend-requirements.md).

## Features
- **Book A Ride** in 4 steps: trip, route, driver, confirm.
  - Pick-up and drop-off by address search (OpenStreetMap), map tap, or GPS.
  - Assigns the nearest available driver, or lets the rider choose one.
  - The payment method is recorded with status **pending**.
- **Live map**: Leaflet + OpenStreetMap, showing pins, the trip line and driver positions.
- **Drivers**: filter by area and availability, sort by nearest, one profile page per driver.
- **Driver Portal**: 19 required items (personal details, licence, vehicle, photos, areas, hours, declaration). A driver can't go online or be booked until the profile is complete.
- **Account pages**: My Profile, My Booking, Cancel Booking (two-tap confirm), Payment History.
- **Forms with validation**: registration (customer and driver), login, contact, profile, password, newsletter, blog comment.
- **Mobile first**: phone menu, layouts that adapt from 390 px to desktop, accessible labels, error messages and keyboard focus.

## Tech
- Static site built with [Eleventy](https://www.11ty.dev/) 3.1.8 (Nunjucks templates): one shared header, footer and layout.
- Plain HTML, CSS and JavaScript. No framework.
- [Leaflet](https://leafletjs.com/) 1.9.4 with OpenStreetMap tiles; Font Awesome 4.7 icons.

## Run it
```bash
cd taxica
npm install
npm start        # preview with live reload at http://localhost:8080/HomePage.html
npm run build    # plain HTML in _site/ (open the files or upload the folder to any host)
```

## Host it on Netlify
1. In Netlify: **Add new site → Import an existing project → GitHub →** `projectSince24`.
2. Set **Base directory** to `taxica`. The rest comes from [`netlify.toml`](netlify.toml): build `npm run build`, publish `_site`, Node 22, and only rebuild when `taxica/` changes.
3. Deploy. The bare address opens the home page (`/` redirects to `HomePage.html`), and missing pages show a styled `404.html`.

## Folder guide
| Path | What it is |
|---|---|
| `src/*.html` | Pages (content only) |
| `src/_includes/` | Shared layout, header, footer, account sidebar |
| `src/_data/site.js` | Name, phone, address, e-mail, currency (FCFA), `demoMode` switch |
| `src/_data/drivers.js` | The drivers (real names and photos; demo-only live values) |
| `src/_data/sampleBookings.js` | Example bookings and payments (labelled sample) |
| `src/js/` | `taxica.js` (shared logic), `booking.js`, `driver-portal.js`, `drivers-finder.js`, `forms.js`, `nav.js` |
| `src/*.css` | `style.css` (original design), `layout.css` (mobile-first layout), `booking.css`, `forms.css`, `pages.css` |
| `src/img/placeholders/` | Marked placeholder images for files that were missing |
| `docs/backend-requirements.md` | What a backend must do for real bookings, live tracking and payments |
| `trash/`, `_backup_before_phase1/`, `_backup_before_phase2/` | Earlier drafts and the pre-rework versions of the pages |

## Before launch
- Set `demoMode: false` in `src/_data/site.js`.
- Confirm the FCFA rates (amounts marked “[rate to be set]”).
- Build the backend: accounts, bookings, driver verification, live tracking, payments.
- Switch to a production map-tile and geocoding provider.
