/* =========================================================
   Weavonix Textile — Checkout

   1. Customer details + pickup / drop-off points (typed from the
      place list, or tapped on the map, or "use my location").
   2. The delivery fee is estimated from the distance (js/delivery.js)
      and added to the order total.
   3. On submit the form is checked, then WhatsApp opens with the
      whole order written out (items, delivery, total, Payment: Pending).

   The map uses Leaflet + OpenStreetMap tiles (internet needed).
   Without internet the map is hidden and typed places still work.
   ========================================================= */
(function () {
  'use strict';

  var S = window.Weavonix.store;
  var DL = window.Weavonix.delivery;
  var esc = S.escapeHtml;
  var form = document.getElementById('checkout-form');
  var summary = document.getElementById('checkout-summary');
  var done = document.getElementById('checkout-done');
  var layout = document.getElementById('checkout-layout');
  var emptyBox = document.getElementById('checkout-empty');
  if (!form) return;

  var $ = function (id) { return document.getElementById(id); };
  var pickupInput = $('co-pickup');
  var dropoffInput = $('co-dropoff');

  /* ---------- Delivery state ---------- */
  var shop = DL.config.shop;
  var points = {
    pickup: { name: shop.name, lat: shop.lat, lng: shop.lng },
    dropoff: null
  };
  var quote = null;   // { km, zone, fee, time } or null

  // Place suggestions for both inputs
  $('co-places').innerHTML = [shop.name].concat(DL.config.places.map(function (p) { return p.name; }))
    .map(function (n) { return '<option value="' + esc(n) + '">'; }).join('');
  pickupInput.value = shop.name;

  function pointLabel(p) {
    return p.name || (p.lat.toFixed(5) + ', ' + p.lng.toFixed(5));
  }

  function recalc() {
    quote = (points.pickup && points.dropoff) ? DL.estimate(points.pickup, points.dropoff) : null;
    var box = $('co-estimate');
    if (quote) {
      box.className = 'co-estimate is-ready';
      box.innerHTML =
        '<div><span class="co-estimate__label">Estimated delivery fee</span>' +
        '<strong class="co-estimate__fee">' + S.formatPrice(quote.fee) + '</strong></div>' +
        '<ul class="co-estimate__facts">' +
          '<li>' + esc(quote.zone) + '</li>' +
          '<li>About ' + (quote.km < 10 ? quote.km.toFixed(1) : Math.round(quote.km)) + ' km by road</li>' +
          '<li>Usually ' + esc(quote.time.toLowerCase()) + '</li>' +
        '</ul>';
    } else if (dropoffInput.value.trim() && !points.dropoff) {
      box.className = 'co-estimate is-warning';
      box.innerHTML = 'We couldn’t find “' + esc(dropoffInput.value.trim()) + '”. Choose a place from the list or tap the map. ' +
        'Otherwise we’ll confirm the delivery fee on WhatsApp.';
    } else {
      box.className = 'co-estimate';
      box.innerHTML = 'Enter a drop-off point to see the delivery fee.';
    }
    renderSummary();
    updateMap();
  }

  /* ---------- Typed places ---------- */
  function fromInput(which) {
    var input = which === 'pickup' ? pickupInput : dropoffInput;
    var text = input.value.trim();
    if (!text) { points[which] = which === 'pickup' ? { name: shop.name, lat: shop.lat, lng: shop.lng } : null; if (which === 'pickup') input.value = shop.name; recalc(); return; }
    // Keep a map-picked point if the text was not changed
    if (points[which] && pointLabel(points[which]) === text) return recalc();
    var found = DL.findPlace(text);
    points[which] = found ? { name: found.name, lat: found.lat, lng: found.lng } : null;
    if (found) input.value = found.name;
    if (which === 'dropoff' && found) setError(dropoffInput, '');
    recalc();
  }
  pickupInput.addEventListener('change', function () { fromInput('pickup'); });
  dropoffInput.addEventListener('change', function () { fromInput('dropoff'); });
  dropoffInput.addEventListener('input', function () {
    // update as soon as the text exactly matches a suggestion
    var found = DL.findPlace(dropoffInput.value);
    if (found && found.name === dropoffInput.value.trim()) fromInput('dropoff');
  });

  /* ---------- Map (Leaflet) ---------- */
  var map = null, markers = {}, line = null, target = 'dropoff';
  var mapEl = $('co-map');

  function initMap() {
    if (!window.L || !mapEl) {
      if (mapEl) mapEl.hidden = true;
      $('co-map-note').hidden = false;
      document.querySelector('.co-map-tools .chips').hidden = true;
      return;
    }
    // Centred exactly on the shop in Molyko, Buea
    map = L.map(mapEl, { scrollWheelZoom: false }).setView([shop.lat, shop.lng], 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    L.marker([shop.lat, shop.lng], { title: shop.name, icon: pin('shop') }).addTo(map).bindTooltip('Weavonix Textile shop');

    map.on('click', function (e) {
      setPoint(target, { lat: e.latlng.lat, lng: e.latlng.lng, name: nearestName(e.latlng) });
    });
    updateMap();
  }

  function pin(kind) {
    return L.divIcon({ className: 'co-pin co-pin--' + kind, html: '<span></span>', iconSize: [26, 26], iconAnchor: [13, 26] });
  }

  // Label a tapped point with the nearest known place, e.g. "Map point near Bonduma, Buea"
  function nearestName(latlng) {
    var best = null, bestKm = Infinity;
    DL.config.places.forEach(function (p) {
      var km = DL.straightKm({ lat: latlng.lat, lng: latlng.lng }, p);
      if (km < bestKm) { bestKm = km; best = p; }
    });
    return best && bestKm < 3 ? 'Map point near ' + best.name : null;
  }

  function setPoint(which, p) {
    points[which] = p;
    (which === 'pickup' ? pickupInput : dropoffInput).value = pointLabel(p);
    if (which === 'dropoff') setError(dropoffInput, '');
    recalc();
  }

  function updateMap() {
    if (!map) return;
    ['pickup', 'dropoff'].forEach(function (which) {
      var p = points[which];
      if (markers[which]) { map.removeLayer(markers[which]); markers[which] = null; }
      if (!p) return;
      var isShop = which === 'pickup' && p.lat === shop.lat && p.lng === shop.lng;
      if (isShop) return;   // the shop marker is already shown
      markers[which] = L.marker([p.lat, p.lng], { draggable: true, title: which, icon: pin(which) }).addTo(map)
        .bindTooltip(which === 'pickup' ? 'Pickup' : 'Drop-off');
      markers[which].on('dragend', function (e) {
        var ll = e.target.getLatLng();
        setPoint(which, { lat: ll.lat, lng: ll.lng, name: nearestName(ll) });
      });
    });
    if (line) { map.removeLayer(line); line = null; }
    if (points.pickup && points.dropoff) {
      line = L.polyline([[points.pickup.lat, points.pickup.lng], [points.dropoff.lat, points.dropoff.lng]],
        { color: '#3f7a0c', weight: 3, dashArray: '6 6' }).addTo(map);
      map.fitBounds(line.getBounds(), { padding: [40, 40], maxZoom: 15 });
    }
  }

  document.querySelectorAll('[data-map-target]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      target = btn.getAttribute('data-map-target');
      document.querySelectorAll('[data-map-target]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
    });
  });

  $('co-locate').addEventListener('click', function () {
    var btn = this;
    if (!navigator.geolocation) { S.toast('Your browser cannot share your location. Type a place instead.'); return; }
    btn.disabled = true;
    btn.textContent = 'Finding your location…';
    navigator.geolocation.getCurrentPosition(function (pos) {
      btn.disabled = false;
      btn.textContent = 'Use my location as drop-off';
      var ll = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setPoint('dropoff', { lat: ll.lat, lng: ll.lng, name: nearestName(ll) || 'My location' });
    }, function () {
      btn.disabled = false;
      btn.textContent = 'Use my location as drop-off';
      S.toast('Location not available. Type a place or tap the map instead.');
    }, { enableHighAccuracy: true, timeout: 10000 });
  });

  /* ---------- Order summary ---------- */
  function renderSummary() {
    var items = S.cart.items();
    var hasItems = items.length > 0;
    if (!done.hidden) return;          // keep the "order ready" message on screen
    layout.hidden = !hasItems;
    emptyBox.hidden = hasItems;
    if (!hasItems) return;
    if (map) setTimeout(function () { map.invalidateSize(); }, 0);

    var t = S.cart.totals();
    var total = t.subtotal + (quote ? quote.fee : 0);
    summary.innerHTML =
      '<h2>Your order</h2>' +
      '<ul class="summary__items">' + items.map(function (i) {
        var p = S.findProduct(i.id);
        return '<li><span>' + i.qty + ' × ' + esc(p.name) + '</span><span>' +
          (S.hasPrice(p) ? S.formatPrice(p.price * i.qty) : 'On request') + '</span></li>';
      }).join('') + '</ul>' +
      '<p class="summary__row"><span>Subtotal</span><span>' + (t.subtotal ? S.formatPrice(t.subtotal) : '—') + '</span></p>' +
      '<p class="summary__row"><span>Delivery' + (quote ? ' <small>(estimate)</small>' : '') + '</span><span>' +
        (quote ? S.formatPrice(quote.fee) : 'Enter drop-off') + '</span></p>' +
      '<p class="summary__row summary__total"><span>Total</span><span>' + (total ? S.formatPrice(total) : '—') + '</span></p>' +
      (t.unpriced ? '<p class="summary__note">Items priced on request will be confirmed with you on WhatsApp.</p>' : '') +
      '<p class="summary__note">Payment: <strong>Pending</strong>, arranged on WhatsApp.</p>' +
      '<a class="link-arrow" href="cart.html">Edit cart</a>';
  }

  /* ---------- Validation ---------- */
  var rules = {
    'co-name':    function (v) { return v.trim().length >= 2 || 'Enter your full name.'; },
    'co-phone':   function (v) { return v.replace(/[^\d]/g, '').length >= 8 || 'Enter a phone number with at least 8 digits.'; },
    'co-dropoff': function (v) { return v.trim().length >= 2 || 'Enter where we should deliver: choose a place or tap the map.'; },
    'co-address': function (v) { return v.trim().length >= 5 || 'Enter an exact address or landmark.'; }
  };

  function setError(input, text) {
    var error = $(input.id + '-error');
    if (!error) return;
    if (text) { input.setAttribute('aria-invalid', 'true'); error.textContent = text; }
    else { input.removeAttribute('aria-invalid'); error.textContent = ''; }
  }

  function check(input) {
    var rule = rules[input.id];
    if (!rule) return true;
    var result = rule(input.value);
    setError(input, result === true ? '' : result);
    return result === true;
  }

  form.addEventListener('blur', function (e) { if (rules[e.target.id] && e.target.value) check(e.target); }, true);
  form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid')) check(e.target); });

  /* ---------- The WhatsApp message ---------- */
  function message() {
    var v = function (id) { return $(id).value.trim(); };
    var t = S.cart.totals();
    var lines = ['Hello Weavonix Textile, I would like to order:', ''];
    S.cart.items().forEach(function (i) {
      var p = S.findProduct(i.id);
      lines.push('• ' + i.qty + ' × ' + p.name + ' — ' + (S.hasPrice(p) ? S.formatPrice(p.price * i.qty) : 'price on request'));
    });
    lines.push('');
    if (t.subtotal) lines.push('Subtotal: ' + S.formatPrice(t.subtotal) + (t.unpriced ? ' (plus items priced on request)' : ''));
    if (quote) {
      lines.push('Delivery (estimate): ' + S.formatPrice(quote.fee) + ' — ' + quote.zone + ', about ' + Math.round(quote.km) + ' km');
      lines.push('Total: ' + S.formatPrice(t.subtotal + quote.fee));
    } else {
      lines.push('Delivery fee: please confirm');
    }
    lines.push('');
    lines.push('Name: ' + v('co-name'));
    lines.push('Phone: ' + v('co-phone'));
    lines.push('Pickup: ' + (points.pickup ? pointLabel(points.pickup) : v('co-pickup')));
    lines.push('Drop-off: ' + (points.dropoff ? pointLabel(points.dropoff) : v('co-dropoff')));
    if (points.dropoff) lines.push('Drop-off map: https://www.google.com/maps?q=' + points.dropoff.lat.toFixed(5) + ',' + points.dropoff.lng.toFixed(5));
    lines.push('Address / landmark: ' + v('co-address'));
    if (v('co-notes')) lines.push('Notes: ' + v('co-notes'));
    lines.push('');
    lines.push('Payment: Pending');
    return lines.join('\n');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(rules).forEach(function (id) { var input = $(id); if (!check(input) && !firstBad) firstBad = input; });
    if (firstBad) {
      $('checkout-errors').textContent = 'Please fix the highlighted fields.';
      firstBad.focus();
      return;
    }
    $('checkout-errors').textContent = '';

    var link = S.whatsappLink(message());
    window.open(link, '_blank', 'noopener');

    $('checkout-again').href = link;
    layout.hidden = true;
    done.hidden = false;
    done.querySelector('h2').focus();
  });

  $('checkout-clear').addEventListener('click', function () {
    S.cart.clear();
    this.disabled = true;
    this.textContent = 'Cart cleared';
  });

  document.addEventListener('weavonix:change', renderSummary);
  renderSummary();
  initMap();
  recalc();

  // For automated checks: lets a test tap the map
  window.Weavonix.checkoutMap = function () { return map; };
})();
