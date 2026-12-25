/* =========================================================
   Weavonix Textile — DELIVERY FEES (edit fees here)

   How the fee is worked out
   1. The customer chooses a pickup point (the shop by default) and a
      drop-off point, by typing a place from the list or tapping the map.
   2. The straight-line distance between the two points is multiplied by
      ROAD_FACTOR (roads are never straight) to estimate the road distance.
   3. The first zone whose "upToKm" is not exceeded gives the fee.

   The fees below are ESTIMATES of typical Cameroon prices (moto delivery
   inside Buea; courier / travel-agency parcel prices between towns),
   set in December 2026. Change them freely: whole numbers in FCFA.

   Place coordinates are approximate (to within a few hundred metres for
   Buea neighbourhoods, town centre for other towns). For an exact point
   the customer can tap the map.
   ========================================================= */

window.WEAVONIX_DELIVERY = {
  /* Where orders leave from (default pickup point) */
  shop: { name: 'Weavonix Textile shop – Molyko, Buea', lat: 4.1546, lng: 9.2910 },

  /* Straight-line km × ROAD_FACTOR ≈ road km */
  roadFactor: 1.3,

  /* Fee zones, from nearest to farthest (road km) */
  zones: [
    { upToKm: 3,        name: 'Same neighbourhood',              fee: 500,   time: 'Same day' },
    { upToKm: 8.5,      name: 'Within Buea',                     fee: 1000,  time: 'Same day' },
    { upToKm: 35,       name: 'Fako (Limbe, Tiko, Mutengene…)',  fee: 2000,  time: '1 day' },
    { upToKm: 120,      name: 'Douala, Kumba & nearby towns',    fee: 3000,  time: '1–2 days' },
    { upToKm: 400,      name: 'Other regions (Yaoundé, Bamenda…)', fee: 5000, time: '2–3 days' },
    { upToKm: Infinity, name: 'Far regions (North, East…)',      fee: 8000,  time: '3–5 days' }
  ],

  /* Places customers can type (they appear as suggestions) */
  places: [
    /* Buea neighbourhoods */
    { name: 'Molyko, Buea',            lat: 4.1546, lng: 9.2910 },
    { name: 'Bomaka, Buea',            lat: 4.1515, lng: 9.2970 },
    { name: 'Check Point, Buea',       lat: 4.1565, lng: 9.2760 },
    { name: 'Bonduma, Buea',           lat: 4.1615, lng: 9.2845 },
    { name: 'Bulu, Buea',              lat: 4.1585, lng: 9.2660 },
    { name: 'Sandpit, Buea',           lat: 4.1460, lng: 9.2715 },
    { name: 'Small Soppo, Buea',       lat: 4.1535, lng: 9.2595 },
    { name: 'Great Soppo, Buea',       lat: 4.1650, lng: 9.2550 },
    { name: 'Federal Quarters, Buea',  lat: 4.1505, lng: 9.2460 },
    { name: 'Clerks Quarters, Buea',   lat: 4.1600, lng: 9.2470 },
    { name: 'Buea Town',               lat: 4.1530, lng: 9.2410 },
    { name: 'Bokwango, Buea',          lat: 4.1735, lng: 9.2385 },
    { name: 'Tole, Buea',              lat: 4.1290, lng: 9.2460 },
    { name: 'Mile 17, Buea',           lat: 4.1490, lng: 9.3010 },
    { name: 'Mile 16 (Bolifamba), Buea', lat: 4.1430, lng: 9.3080 },
    { name: 'Mile 15, Buea',           lat: 4.1390, lng: 9.3160 },
    { name: 'Mile 14 (Dirty South), Buea', lat: 4.1335, lng: 9.3245 },
    { name: 'Muea, Buea',              lat: 4.1160, lng: 9.3140 },
    /* Fako division */
    { name: 'Mutengene',               lat: 4.0920, lng: 9.3080 },
    { name: 'Tiko',                    lat: 4.0750, lng: 9.3600 },
    { name: 'Limbe',                   lat: 4.0186, lng: 9.2043 },
    { name: 'Ekona',                   lat: 4.2240, lng: 9.3260 },
    { name: 'Muyuka',                  lat: 4.2890, lng: 9.4100 },
    { name: 'Idenau',                  lat: 4.2410, lng: 9.0090 },
    /* Main towns */
    { name: 'Douala',                  lat: 4.0511, lng: 9.7679 },
    { name: 'Kumba',                   lat: 4.6363, lng: 9.4469 },
    { name: 'Edéa',                    lat: 3.8000, lng: 10.1333 },
    { name: 'Nkongsamba',              lat: 4.9547, lng: 9.9404 },
    { name: 'Kribi',                   lat: 2.9375, lng: 9.9077 },
    { name: 'Mamfe',                   lat: 5.7667, lng: 9.2833 },
    { name: 'Dschang',                 lat: 5.4500, lng: 10.0667 },
    { name: 'Bafoussam',               lat: 5.4778, lng: 10.4176 },
    { name: 'Bamenda',                 lat: 5.9631, lng: 10.1591 },
    { name: 'Yaoundé',                 lat: 3.8480, lng: 11.5021 },
    { name: 'Ebolowa',                 lat: 2.9000, lng: 11.1500 },
    { name: 'Bertoua',                 lat: 4.5833, lng: 13.6833 },
    { name: 'Ngaoundéré',              lat: 7.3167, lng: 13.5833 },
    { name: 'Garoua',                  lat: 9.3000, lng: 13.4000 },
    { name: 'Maroua',                  lat: 10.5956, lng: 14.3247 }
  ]
};

/* ---------- Calculation helpers (no need to edit) ---------- */
(function () {
  'use strict';
  var D = window.WEAVONIX_DELIVERY;

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, ' ').trim();
  }

  /* Find a place by what the customer typed ("molyko", "Limbe", "yaounde"…) */
  function findPlace(text) {
    var q = norm(text);
    if (!q) return null;
    if (q === norm(D.shop.name) || q === 'shop') return { name: D.shop.name, lat: D.shop.lat, lng: D.shop.lng };
    var exact = D.places.find(function (p) { return norm(p.name) === q; });
    if (exact) return exact;
    // first word match: "molyko" -> "Molyko, Buea"
    var starts = D.places.find(function (p) { return norm(p.name).indexOf(q) === 0; });
    if (starts) return starts;
    return D.places.find(function (p) { return norm(p.name).indexOf(q) !== -1; }) || null;
  }

  /* Great-circle distance in km */
  function straightKm(a, b) {
    var R = 6371, toRad = Math.PI / 180;
    var dLat = (b.lat - a.lat) * toRad, dLng = (b.lng - a.lng) * toRad;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(a.lat * toRad) * Math.cos(b.lat * toRad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  /* Estimate: { km, zone, fee, time } */
  function estimate(from, to) {
    if (!from || !to) return null;
    var km = straightKm(from, to) * D.roadFactor;
    var zone = D.zones.find(function (z) { return km <= z.upToKm; }) || D.zones[D.zones.length - 1];
    return { km: km, zone: zone.name, fee: zone.fee, time: zone.time };
  }

  /* Any <ul data-fee-table> (e.g. the FAQ) is filled from the zones above,
     so fees only ever need changing in this file. */
  document.addEventListener('DOMContentLoaded', function () {
    var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA'; };
    document.querySelectorAll('[data-fee-table]').forEach(function (ul) {
      ul.innerHTML = D.zones.map(function (z) {
        var name = String(z.name).replace(/&/g, '&amp;').replace(/</g, '&lt;');
        return '<li><span>' + name + '</span><span>' + fmt(z.fee) + '</span></li>';
      }).join('');
    });
  });

  window.Weavonix = window.Weavonix || {};
  window.Weavonix.delivery = { config: D, findPlace: findPlace, estimate: estimate, straightKm: straightKm };
})();
