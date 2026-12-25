// Shared booking logic for Taxica (Book A Ride, Drivers, driver pages, Driver Portal, account pages).
//
// Data sources, in order of priority:
//   1. Driver Portal details saved on this device (stand-in for the backend's driver records)
//   2. DEMO values from src/_data/drivers.js, only while site.demoMode is true
// When a backend exists, replace profiles/bookings storage and live status with API calls.
(function () {
  var DATA = window.TAXICA_DATA || { demoMode: false, drivers: [] };
  var LIVE_WINDOW_MIN = 30;   // rides starting within 30 min need a driver who is available now...
  var MAX_PICKUP_KM = 15;     // ...and within this distance of the pick-up point
  var DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var KEYS = { bookings: 'taxica.bookings', profiles: 'taxica.driverProfiles' };

  // ---------- storage (this browser only) ----------
  function read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; } }
  function write(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; } }

  // ---------- geometry ----------
  function toRad(d) { return d * Math.PI / 180; }
  function distanceKm(a, b) {           // straight line; road distance needs a routing service
    var R = 6371, dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  // ---------- drivers ----------
  // REQUIRED portal fields: a driver can receive bookings only when all are filled in.
  var REQUIRED = ['fullName', 'phone', 'email', 'dob', 'gender', 'photo', 'licenceNumber', 'licenceExpiry', 'licencePhoto',
                  'vehicleModel', 'plate', 'colour', 'seats', 'vehiclePhoto', 'areas', 'days', 'hoursStart', 'hoursEnd', 'declaration'];

  function profiles() { return read(KEYS.profiles, {}); }
  function profileOf(id) { return profiles()[id] || null; }
  function saveProfile(id, p) { var all = profiles(); all[id] = p; return write(KEYS.profiles, all); }
  function missingFields(p) {
    if (!p) return REQUIRED.slice();
    return REQUIRED.filter(function (k) { var v = p[k]; return v === undefined || v === null || v === '' || v === false || (Array.isArray(v) && !v.length); });
  }

  // One merged view of a driver: real details + portal details + (demo) live state.
  function view(d) {
    var p = profileOf(d.id);
    var complete = !!p && missingFields(p).length === 0;
    var live = null, source = 'none';
    if (p && complete && p.online && p.position) { live = { status: 'available', position: p.position }; source = 'portal'; }
    else if (p && p.online === false && complete) { live = { status: 'offline', position: p.position || null }; source = 'portal'; }
    else if (DATA.demoMode && d.demo) { live = { status: d.demo.status, position: d.demo.position }; source = 'demo'; }
    var schedule = (p && p.days && p.days.length && p.hoursStart) ? { days: p.days.map(Number), start: p.hoursStart, end: p.hoursEnd, source: 'portal' }
      : (DATA.demoMode && d.demo ? { days: d.demo.days, start: d.demo.hours.start, end: d.demo.hours.end, source: 'demo' } : null);
    return {
      id: d.id, name: d.name, title: d.title, photo: d.photo, experience: d.experience || null,
      profile: p, complete: complete, missing: missingFields(p),
      verification: p ? (p.verification || 'pending') : 'not-started',
      vehicle: p && p.vehicleModel ? p.vehicleModel + (p.colour ? ' (' + p.colour + ')' : '') : null,
      seats: p && p.seats ? Number(p.seats) : null,
      areas: p && p.areas ? p.areas : null,
      status: live ? live.status : 'offline', position: live ? live.position : null, liveSource: source,
      schedule: schedule,
      // Without demo mode, only drivers with a complete portal profile can be booked.
      bookable: DATA.demoMode || complete
    };
  }
  function drivers() { return DATA.drivers.map(view); }
  function driver(id) { var d = DATA.drivers.find(function (x) { return x.id === id; }); return d ? view(d) : null; }

  function scheduleText(s) {
    if (!s) return 'Not provided yet';
    var days = s.days.length === 7 ? 'Every day' : s.days.map(function (n) { return DAY_NAMES[n]; }).join(', ');
    return days + ', ' + s.start + '–' + s.end;
  }

  // Can this driver take a ride at `when`, picking up at `pickup` (optional)?
  function availability(v, when, pickup) {
    if (!v.bookable) return { ok: false, label: 'Profile incomplete' };
    var mins = (when - new Date()) / 60000;
    var km = pickup && v.position ? distanceKm(pickup, v.position) : null;
    if (mins <= LIVE_WINDOW_MIN) {
      if (v.status !== 'available') return { ok: false, label: v.status === 'busy' ? 'Busy on another trip' : 'Offline right now', km: km };
      if (km !== null && km > MAX_PICKUP_KM) return { ok: false, label: 'Too far from your pick-up (' + km.toFixed(1) + ' km)', km: km };
      return { ok: true, label: 'Available now' + (km !== null ? ' · ' + km.toFixed(1) + ' km away' : ''), km: km };
    }
    var s = v.schedule;
    if (!s) return { ok: false, label: 'Working hours not provided yet', km: km };
    var hhmm = String(when.getHours()).padStart(2, '0') + ':' + String(when.getMinutes()).padStart(2, '0');
    var works = s.days.indexOf(when.getDay()) !== -1 && hhmm >= s.start && hhmm <= s.end;
    return works ? { ok: true, label: 'Works at that time', km: km } : { ok: false, label: 'Not working then (' + scheduleText(s) + ')', km: km };
  }

  // All drivers for a trip: available first, then nearest to the pick-up.
  function matchDrivers(pickup, when) {
    return drivers().map(function (v) { return { driver: v, availability: availability(v, when, pickup) }; })
      .sort(function (a, b) {
        if (a.availability.ok !== b.availability.ok) return a.availability.ok ? -1 : 1;
        var ka = a.availability.km, kb = b.availability.km;
        if (ka !== null && ka !== undefined && kb !== null && kb !== undefined) return ka - kb;
        return a.driver.name.localeCompare(b.driver.name);
      });
  }
  function nearestAvailable(pickup, when) {
    var m = matchDrivers(pickup, when).filter(function (x) { return x.availability.ok; });
    return m.length ? m[0] : null;
  }

  // ---------- address search (OpenStreetMap Nominatim) ----------
  // Usage policy: max 1 request/second, no search-as-you-type. Only called when the user presses Search.
  // Production: use your own geocoder or a paid provider (see docs/backend-requirements.md).
  var lastSearch = 0;
  function searchAddress(q) {
    var wait = Math.max(0, 1100 - (Date.now() - lastSearch));
    return new Promise(function (r) { setTimeout(r, wait); }).then(function () {
      lastSearch = Date.now();
      var url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=cm&limit=5&q=' + encodeURIComponent(q);
      return fetch(url, { headers: { 'Accept-Language': 'en' } });
    }).then(function (res) {
      if (!res.ok) throw new Error('search failed');
      return res.json();
    }).then(function (rows) {
      return rows.map(function (r) { return { name: r.display_name, lat: Number(r.lat), lng: Number(r.lon) }; });
    });
  }

  // ---------- bookings (this browser only) ----------
  function listBookings() { return read(KEYS.bookings, []); }
  function saveBooking(b) {
    var list = listBookings();
    b.id = 'SAMPLE-' + Math.random().toString(36).slice(2, 7).toUpperCase();
    b.status = 'upcoming';
    b.payment = { method: b.paymentMethod, status: 'pending' };   // owner: payments stay pending for now
    delete b.paymentMethod;
    b.createdAt = new Date().toISOString();
    list.unshift(b);
    return { booking: b, saved: write(KEYS.bookings, list) };
  }
  function cancelBooking(id) {
    var list = listBookings();
    list.forEach(function (b) { if (b.id === id) b.status = 'canceled'; });
    return write(KEYS.bookings, list);
  }

  // ---------- map helpers (Leaflet + OpenStreetMap tiles) ----------
  function makeMap(el, center) {
    if (!window.L || !el) {
      if (el) el.innerHTML = '<p class="map-fallback">The map could not load (no internet connection, or the map library was blocked). You can still search an address or use your location.</p>';
      return null;
    }
    var map = L.map(el, { scrollWheelZoom: false }).setView(center || [4.12, 9.28], 11);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    return map;
  }
  function driverIcon(v, selected) {
    return L.divIcon({
      className: 'driver-pin' + (selected ? ' is-selected' : '') + ' status-' + v.status,
      html: '<img src="' + v.photo + '" alt=""><span class="sr-only">' + v.name + '</span>',
      iconSize: [40, 40], iconAnchor: [20, 20]
    });
  }
  function pointIcon(kind) {
    return L.divIcon({ className: 'trip-pin trip-pin-' + kind, html: kind === 'pickup' ? 'A' : 'B', iconSize: [30, 30], iconAnchor: [15, 30] });
  }
  function liveLabel(v) { return v.liveSource === 'demo' ? ' (demo position)' : v.liveSource === 'portal' ? ' (shared from the Driver Portal)' : ''; }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  window.Taxica = {
    data: DATA, LIVE_WINDOW_MIN: LIVE_WINDOW_MIN, MAX_PICKUP_KM: MAX_PICKUP_KM, REQUIRED: REQUIRED,
    distanceKm: distanceKm, drivers: drivers, driver: driver, availability: availability,
    matchDrivers: matchDrivers, nearestAvailable: nearestAvailable, scheduleText: scheduleText,
    profiles: { get: profileOf, save: saveProfile, missing: missingFields },
    searchAddress: searchAddress,
    bookings: { list: listBookings, save: saveBooking, cancel: cancelBooking },
    map: { make: makeMap, driverIcon: driverIcon, pointIcon: pointIcon, liveLabel: liveLabel },
    esc: esc
  };
})();
