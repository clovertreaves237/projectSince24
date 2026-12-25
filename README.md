# projectSince24

A collection of projects. Each project lives in its own folder with its own README; this page gives a short rundown of each one.

## Projects

| Project | Folder | Type | Status |
|---|---|---|---|
| Taxica | [`taxica/`](taxica/) | Cab booking website | Front end complete; backend not started |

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

To run it: `cd taxica && npm install && npm start`. Full details are in [`taxica/README.md`](taxica/README.md).

---

<!-- Add the next project above this line: a row in the table, then a section like the one above. -->
