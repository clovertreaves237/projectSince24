# Taxica: what the backend must do

> **Owner decisions (2026-12-25):** name **Taxica**; currency **FCFA**; e-mail shown as taxica@gmail.com, linking to nestbrown4@gmail.com;
> drivers are **real people** and **must** complete their details in the Driver Portal before they can be booked;
> **riders choose their own pick-up/drop-off points** (no fixed stops); the **system assigns the nearest available driver, and riders may choose instead**;
> **payments stay pending** (no payment is taken yet). Customer registration has password fields and a Mobile Money option.

Status at the end of Phase 3 (2026-12-25): the website is a static front end. Everything that looks
"live" runs in the browser on **sample data**. This document lists what a backend has to provide
before bookings and tracking can be real.

---

## 1. What is simulated today (and the file that must be replaced)

| Feature | Today (sample) | Where |
|---|---|---|
| Driver list (real names/photos) | Built into `js/sample-data.js` | `src/_data/drivers.js` |
| Driver details (licence, vehicle, areas, hours) | Driver Portal, saved in `localStorage` on that device | `src/driver-portal.html`, `src/js/driver-portal.js` |
| Driver live status / position | Portal "Go online" on that device; otherwise **demo** values while `site.demoMode` is true | `src/_data/site.js` (`demoMode`), `src/_data/drivers.js` (`demo`) |
| Address search | OpenStreetMap Nominatim public server, called only on "Search" | `src/js/taxica.js` → `searchAddress` |
| Nearest-driver assignment and availability | Runs in the browser | `src/js/taxica.js` → `matchDrivers`, `nearestAvailable`, `availability` |
| Saving / listing / cancelling bookings (payment recorded as **pending**) | `localStorage` on the rider's own device | `src/js/taxica.js` → `bookings.*`, `src/js/account-bookings.js` |
| Driver moving to the pick-up after confirming | Straight-line animation | `src/js/booking.js` → `simulateApproach` |
| Distance | Straight line between the two points | `src/js/taxica.js` → `distanceKm` |
| Example bookings and payments on account pages | Fixed list | `src/_data/sampleBookings.js` |
| Login, registration, profile, password, contact, newsletter, blog comments | Validated in the browser, then nothing is sent | `src/js/forms.js` + each form |

The front end is ready for this swap: each item above maps to one or two API calls (section 4).

---

## 2. Data the backend must store

- **Users**: customers, drivers, admins. Fields: name, phone, e-mail, password (hashed), role, created date. Customer extras: date of birth, gender, occupation, preferred payment option (Debit Card, Credit Card, Mobile Money).
- **Driver profile**: licence number, licence document and expiry, vehicle (model, plate, seats, photo), verification status (pending / approved / suspended), bio, photo.
- **Driver portal submissions** (all required): full name, phone, e-mail, date of birth (18+), gender, profile photo, licence number, licence expiry, licence photo, vehicle make/model, plate, colour, seats, vehicle photo, areas/routes driven, working days, start/end time, declaration. Photos must be **uploaded to secure storage** (today only the file name is kept). Status: draft → submitted → verified / rejected.
- **Trip points**: riders set any point (address search, map tap, GPS); store coordinates plus the label.
- **Working hours**: days and times per driver (from the portal), plus days off.
- **Live driver state**: online / available / busy / offline, last position, last update time.
- **Bookings**: rider, driver, pick-up and drop-off (coordinates and label), scheduled time, package, passengers, status history, fare, payment status, cancellation reason.
- **Payments**: amount, currency, method, provider reference, status, receipts, refunds.
- **Ratings / feedback**: rider ↔ driver, linked to a completed booking (the footer's "Ratings/Feedback" box can then show real reviews).
- **Contact messages, newsletter sign-ups, blog comments** (with moderation).

---

## 3. Rules the backend must enforce (not the browser)

Browser validation only helps the user. The server must re-check everything.

1. **Booking lifecycle**: `requested → accepted → driver_on_the_way → arrived → in_progress → completed`, with `canceled_by_rider`, `canceled_by_driver`, `no_show`, `expired` (nobody accepted). Record who changed the status and when.
2. **Driver acceptance**: send the request to matching drivers (or the one the rider chose). If nobody accepts within N seconds, offer the next driver or tell the rider.
3. **No double booking**: a driver can't hold two overlapping trips. Use a database transaction or lock when accepting.
4. **Matching and availability** (replaces `matchDrivers`): only **verified** drivers with a complete portal profile; for rides within 30 minutes the driver must be online and within a set distance of the pick-up (15 km in the demo), ordered by distance or, better, road ETA; for later rides, working at that time. **Default: assign the nearest available driver; the rider may instead pick one.** Re-check at confirmation time.
5. **Fares**: in **FCFA**, calculated on the server from the owner's rates (several amounts on the rates pages are still "[rate to be set]"). The front end must never send a price.
6. **Cancellation**: who can cancel, until when, and any fee. The owner decides the policy.
7. **Payments**: for now every booking is saved with payment status **pending** and a chosen method (Mobile Money, Debit Card, Credit Card). When payments are switched on: create the payment on the server and confirm it through the provider's webhook. Never trust "paid" sent from the browser.
8. **Rate limits** on login, registration, booking and contact, to stop abuse.

---

## 4. API the front end needs (suggested)

| Method & path | Replaces in the front end |
|---|---|
| `POST /auth/register` (customer / driver), `POST /auth/login`, `POST /auth/logout`, `POST /auth/password` | customerForm, Drivers_Registration_form, loginform, myprofile |
| `GET /me`, `PATCH /me` | myprofile "Profile Infos" |
| `GET /geocode?q=` (server-side proxy to a geocoder) | `searchAddress` |
| `GET/PUT /driver/profile`, `POST /driver/documents`, `POST /driver/online` `{lat,lng}`, `POST /driver/offline` | Driver Portal |
| `GET /admin/drivers?status=submitted`, `POST /admin/drivers/:id/verify` | (admin, not built) |
| `GET /drivers?near=lat,lng&at=&area=` | `matchDrivers` / drivers finder |
| `POST /bookings/assign` `{pickup, at}` → nearest available driver | "Assign the nearest" option |
| `GET /drivers/:id` | driver profile pages |
| `POST /quotes` `{pickup, dropoff, at, package, passengers}` → distance, ETA, fare | route step (real road distance) |
| `POST /bookings` → booking id + status | "Confirm" in step 4 |
| `GET /bookings?mine` / `GET /bookings/:id` | My Booking |
| `POST /bookings/:id/cancel` | Cancel Booking |
| `GET /payments?mine` | Payment History |
| `POST /payments` + provider webhook `POST /payments/webhook` | payment step (not built yet) |
| `POST /contact`, `POST /newsletter`, `POST /blog/:id/comments` | the other forms |
| WebSocket `/live` | live tracking (section 5) |

---

## 5. Live tracking: what is needed

1. **A driver app** (a phone app, or a driver web page kept open) that sends GPS every 3–5 seconds during a trip and every 15–30 seconds while available. A website can't track a driver whose phone screen is off, so a real driver app is strongly recommended.
2. **The server** keeps the latest position per driver in fast storage (e.g. Redis with geo commands, or PostGIS). It marks a driver "stale" when there's no update for about 60 seconds.
3. **Push to riders** over WebSocket (or Server-Sent Events) on a per-booking channel. The rider gets the driver's position, ETA and status changes. The map code in `booking.js` already draws a moving driver pin; it only needs real positions instead of `simulateApproach`.
4. **Nearest-driver search** for "ride now": a geo query around the pick-up point.
5. **Privacy**: a rider sees the driver's location only during their own active booking. Driver location history is kept only as long as needed. Riders' exact addresses aren't exposed to other users. Check Cameroon's personal data protection rules before launch.
6. **Map services for production**:
   - **Tiles**: the free OpenStreetMap tile servers aren't meant for a production app. Use a tile provider (e.g. MapTiler, Stadia, Thunderforest) or host your own.
   - **Routing** (road distance, ETA, road path): a routing service such as OSRM, GraphHopper or Mapbox Directions.
   - **Geocoding** (riders type any address): the public Nominatim server is used now, only on Search, which its policy allows for light use. For launch, proxy it through the backend or use a paid/self-hosted geocoder. Cameroonian street-address coverage is limited, so "pick on map" and "use my location" stay important.

---

## 6. Notifications

SMS is usually the most reliable channel for riders and drivers in Cameroon, with push notifications (if there's an app) and e-mail as extras. The messages to send:
- booking received
- driver assigned
- driver arriving
- trip completed
- receipt
- cancellation

---

## 7. Security basics

- HTTPS everywhere; passwords hashed with Argon2 or bcrypt; secure, HTTP-only session cookies (or short-lived tokens).
- Roles: customer, driver, admin. Drivers only see their own trips; admins approve drivers.
- Server-side validation of every field (the same rules as `forms.js`, and stricter).
- Driver verification before a driver can receive bookings: licence, vehicle papers, photo.
- Logging and audit trail for booking and payment changes.

---

## 8. Admin tools needed

- Approve, suspend and edit drivers, and check their documents.
- Manage service areas and FCFA rates; review driver portal submissions.
- See bookings in real time and step in (reassign, cancel, refund).
- Moderate blog comments and reviews; read contact messages.

---

## 9. Still open for the owner

1. The actual FCFA rates and how fares are calculated (per km, fixed by area, minimum fare?).
2. Payment providers to integrate when payments go live (which mobile money services, cards, cash?).
3. Cancellation and no-show policy.
4. Anything to add to the driver portal requirements (e.g. insurance, criminal record, vehicle inspection).
5. Maximum pick-up distance for "nearest driver" (15 km in the demo).
6. Hosting budget (server, database, map tiles, routing, geocoding, SMS).
7. When to turn off demo mode (`demoMode: false` in `src/_data/site.js`).
