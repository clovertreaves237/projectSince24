// Book A Ride: trip -> route -> driver -> confirm, with a Leaflet map.
// Riders set their own points (address search, map tap, or their location).
// Driver: nearest available is assigned, or the rider chooses. Payment is recorded as pending.
(function () {
  var T = window.Taxica;
  if (!T) return;
  var esc = T.esc;

  var form = document.getElementById('trip-form');
  var mapEl = document.getElementById('booking-map');
  var hint = document.getElementById('map-hint');
  var state = { pickup: null, dropoff: null, when: null, assign: 'nearest', driverId: null, assigned: null };
  var pinMode = null;

  // ---------- Map ----------
  var map = T.map.make(mapEl);
  var markers = { pickup: null, dropoff: null };
  var tripLine = null, driverLayer = null, simTimer = null;
  if (map) {
    driverLayer = L.layerGroup().addTo(map);
    map.on('click', function (e) {
      if (!pinMode) return;
      setPoint(pinMode, { lat: e.latlng.lat, lng: e.latlng.lng }, 'Pinned point (' + e.latlng.lat.toFixed(4) + ', ' + e.latlng.lng.toFixed(4) + ')');
      setPinMode(null);
    });
  }

  function setPoint(kind, pt, label) {
    var input = document.getElementById(kind);
    state[kind] = { lat: pt.lat, lng: pt.lng, name: label };
    input.value = label;
    document.getElementById(kind + '-lat').value = pt.lat;
    document.getElementById(kind + '-lng').value = pt.lng;
    document.getElementById(kind + '-results').hidden = true;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    if (!map) return;
    if (markers[kind]) markers[kind].setLatLng([pt.lat, pt.lng]);
    else {
      markers[kind] = L.marker([pt.lat, pt.lng], { icon: T.map.pointIcon(kind), draggable: true, title: kind === 'pickup' ? 'Pick-up' : 'Drop-off' }).addTo(map);
      markers[kind].on('dragend', function () {
        var ll = markers[kind].getLatLng();
        setPoint(kind, { lat: ll.lat, lng: ll.lng }, 'Pinned point (' + ll.lat.toFixed(4) + ', ' + ll.lng.toFixed(4) + ')');
      });
    }
    fitTrip();
  }
  function clearPoint(kind) {
    state[kind] = null;
    document.getElementById(kind + '-lat').value = '';
    document.getElementById(kind + '-lng').value = '';
    if (markers[kind]) { map.removeLayer(markers[kind]); markers[kind] = null; }
    fitTrip();
  }
  function fitTrip() {
    if (!map) return;
    var pts = ['pickup', 'dropoff'].filter(function (k) { return state[k]; }).map(function (k) { return [state[k].lat, state[k].lng]; });
    if (tripLine) { map.removeLayer(tripLine); tripLine = null; }
    if (pts.length === 2) {
      tripLine = L.polyline(pts, { color: '#000', weight: 3, dashArray: '6 6' }).addTo(map);
      map.fitBounds(pts, { padding: [40, 40], maxZoom: 15 });
    } else if (pts.length === 1) map.setView(pts[0], 14);
  }

  function setPinMode(kind) {
    pinMode = kind;
    document.querySelectorAll('[data-pin]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.pin === kind)); });
    if (mapEl) mapEl.classList.toggle('is-picking', !!kind);
    if (hint) hint.innerHTML = kind
      ? 'Now tap the map to set the <strong>' + (kind === 'pickup' ? 'pick-up (A)' : 'drop-off (B)') + '</strong> point.'
      : 'Tap <strong>Pick on map</strong>, then tap the map. Pins can be dragged.';
  }
  document.querySelectorAll('[data-pin]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!map) return;
      setPinMode(pinMode === btn.dataset.pin ? null : btn.dataset.pin);
      if (window.matchMedia('(max-width: 1023px)').matches) mapEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  // ---------- Address search ----------
  function runSearch(kind) {
    var input = document.getElementById(kind);
    var list = document.getElementById(kind + '-results');
    var q = input.value.trim();
    if (q.length < 3) { list.hidden = false; list.innerHTML = '<li class="search-msg">Type at least 3 letters.</li>'; return Promise.resolve(); }
    list.hidden = false;
    list.innerHTML = '<li class="search-msg">Searching…</li>';
    return T.searchAddress(q).then(function (rows) {
      if (!rows.length) { list.innerHTML = '<li class="search-msg">No places found in Cameroon. Try another spelling, or tap the map.</li>'; return; }
      list.innerHTML = rows.map(function (r, i) {
        return '<li><button type="button" data-i="' + i + '"><i class="fa fa-map-marker" aria-hidden="true"></i> ' + esc(r.name) + '</button></li>';
      }).join('');
      list.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () { var r = rows[Number(b.dataset.i)]; setPoint(kind, r, r.name.split(',').slice(0, 3).join(',')); });
      });
      if (rows.length === 1) list.querySelector('button').focus();
    }).catch(function () {
      list.innerHTML = '<li class="search-msg">Search is not available right now. Tap the map or use your location instead.</li>';
    });
  }
  document.querySelectorAll('[data-search]').forEach(function (b) {
    b.addEventListener('click', function () { runSearch(b.dataset.search); });
  });
  ['pickup', 'dropoff'].forEach(function (kind) {
    var input = document.getElementById(kind);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); runSearch(kind); } });
    input.addEventListener('input', function () { if (state[kind] && state[kind].name !== input.value) clearPoint(kind); });
  });

  // Values in the page address: exact points (?pickup_lat=&pickup_lng=) are used directly;
  // plain text from the Home page is searched automatically (one request each, 1 s apart).
  (function () {
    var chain = Promise.resolve();
    ['pickup', 'dropoff'].forEach(function (kind) {
      var input = document.getElementById(kind);
      var lat = parseFloat(document.getElementById(kind + '-lat').value), lng = parseFloat(document.getElementById(kind + '-lng').value);
      if (!isNaN(lat) && !isNaN(lng)) setPoint(kind, { lat: lat, lng: lng }, input.value.trim() || 'Pinned point');
      else if (input.value.trim().length >= 3) chain = chain.then(function () { return runSearch(kind); });
    });
  })();

  document.getElementById('use-location').addEventListener('click', function () {
    var status = form.querySelector('.form-status');
    if (!navigator.geolocation) { status.textContent = 'Your browser cannot share your location.'; status.className = 'form-status is-error'; return; }
    status.textContent = 'Finding your location…'; status.className = 'form-status';
    navigator.geolocation.getCurrentPosition(function (pos) {
      setPoint('pickup', { lat: pos.coords.latitude, lng: pos.coords.longitude }, 'My location');
      status.textContent = '';
    }, function () {
      status.textContent = 'Location not available. Search an address or tap the map instead.';
      status.className = 'form-status is-error';
    }, { enableHighAccuracy: true, timeout: 10000 });
  });

  document.getElementById('ride-now').addEventListener('click', function () {
    var d = new Date(Date.now() + 10 * 60000), pad = function (n) { return String(n).padStart(2, '0'); };
    form.date.value = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    form.time.value = pad(d.getHours()) + ':' + pad(d.getMinutes());
    form.date.dispatchEvent(new Event('change', { bubbles: true }));
    form.time.dispatchEvent(new Event('change', { bubbles: true }));
  });

  // ---------- Steps ----------
  function goStep(n) {
    document.querySelectorAll('.booking-step').forEach(function (s) { s.hidden = Number(s.dataset.step) !== n; });
    document.querySelectorAll('.stepper li').forEach(function (li) {
      var k = Number(li.dataset.stepLabel);
      li.classList.toggle('is-done', k < n);
      if (k === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    if (driverLayer) driverLayer.clearLayers();
    if (n === 2) renderRoute();
    if (n === 3) renderDrivers();
    if (n === 4) renderSummary();
    var title = document.querySelector('.booking-step[data-step="' + n + '"] .step-title');
    if (title) title.focus();
    if (map) setTimeout(function () { map.invalidateSize(); }, 50);
  }
  document.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { goStep(Number(b.dataset.go)); }); });

  form.addEventListener('validsubmit', function () {
    state.when = new Date(form.date.value + 'T' + form.time.value);
    state.driverId = null;
    goStep(2);
  });

  function fmtWhen(d) {
    return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) + ', ' +
      d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  }

  function renderRoute() {
    var km = T.distanceKm(state.pickup, state.dropoff);
    var matches = T.matchDrivers(state.pickup, state.when);
    var avail = matches.filter(function (m) { return m.availability.ok; });
    var html = '<ul class="route-facts">' +
      '<li><span class="trip-dot trip-dot-a">A</span> <strong>' + esc(state.pickup.name) + '</strong></li>' +
      '<li><span class="trip-dot trip-dot-b">B</span> <strong>' + esc(state.dropoff.name) + '</strong></li>' +
      '<li><i class="fa fa-arrows-h" aria-hidden="true"></i> About <strong>' + km.toFixed(1) + ' km</strong> in a straight line <small>(road distance and fare need the backend)</small></li>' +
      '<li><i class="fa fa-clock-o" aria-hidden="true"></i> ' + esc(fmtWhen(state.when)) + '</li></ul>';
    if (km < 0.2) html += '<p class="route-warning">Pick-up and drop-off are almost the same place. Please move one of them.</p>';
    html += avail.length
      ? '<p class="route-ok"><strong>' + avail.length + '</strong> driver' + (avail.length === 1 ? ' is' : 's are') + ' available for your time' +
        (T.data.demoMode ? ' <small>(demo: simulated availability)</small>' : '') + '.</p>'
      : '<p class="route-warning">No driver is available for this time and place yet. Try another time, or call ' + esc(document.querySelector('.sample-data-note a[href^="tel:"]').textContent) + '.</p>';
    document.getElementById('route-summary').innerHTML = html;
    document.getElementById('to-drivers').disabled = km < 0.2 || !avail.length;
    fitTrip();
  }
  document.getElementById('to-drivers').addEventListener('click', function () { goStep(3); });

  // Assign-nearest vs choose
  document.querySelectorAll('input[name="assign"]').forEach(function (r) {
    r.addEventListener('change', function () { state.assign = r.value; renderDrivers(); });
  });
  document.getElementById('only-available').addEventListener('change', renderDrivers);

  function renderDrivers() {
    var nearest = T.nearestAvailable(state.pickup, state.when);
    state.assigned = nearest ? nearest.driver.id : null;
    document.getElementById('nearest-text').textContent = nearest
      ? 'Right now that is ' + nearest.driver.name + (nearest.availability.km != null ? ' (' + nearest.availability.km.toFixed(1) + ' km away)' : '') + '. We re-check when you confirm.'
      : 'No driver available for your time.';
    var choose = state.assign === 'choose';
    document.getElementById('choose-panel').hidden = !choose;
    document.getElementById('driver-status').textContent = '';

    var list = document.getElementById('driver-results');
    var onlyAvail = document.getElementById('only-available').checked;
    var matches = T.matchDrivers(state.pickup, state.when);
    var shown = matches.filter(function (m) { return !onlyAvail || m.availability.ok; });
    if (state.driverId && !shown.some(function (m) { return m.driver.id === state.driverId && m.availability.ok; })) state.driverId = null;

    list.innerHTML = shown.length ? shown.map(function (m) {
      var v = m.driver, ok = m.availability.ok, sel = state.driverId === v.id;
      return '<li class="driver-result' + (ok ? '' : ' is-unavailable') + (sel ? ' is-selected' : '') + '"><label>' +
        '<input type="radio" name="driver" value="' + v.id + '"' + (ok ? '' : ' disabled') + (sel ? ' checked' : '') + '>' +
        '<img src="' + v.photo + '" alt="" class="driver-result-img">' +
        '<span class="driver-result-body"><strong>' + esc(v.name) + '</strong> <small>' + esc(v.title) + '</small><br>' +
        '<span class="driver-result-meta"><i class="fa fa-car" aria-hidden="true"></i> ' + esc(v.vehicle || 'Vehicle details not provided yet') + (v.seats ? ' · ' + v.seats + ' seats' : '') + '</span><br>' +
        '<span class="avail-badge ' + (ok ? 'is-ok' : 'is-no') + '">' + esc(m.availability.label) + '</span>' +
        (v.liveSource === 'demo' ? ' <span class="demo-tag">demo</span>' : '') +
        '</span></label></li>';
    }).join('') : '<li class="driver-empty">No driver is available for your time. Untick the box to see everyone, or change the time.</li>';
    list.querySelectorAll('input[name="driver"]').forEach(function (r) {
      r.addEventListener('change', function () { state.driverId = r.value; renderDrivers(); });
    });

    var highlight = choose ? state.driverId : state.assigned;
    drawDrivers(matches.filter(function (m) { return m.driver.position && (!onlyAvail || m.availability.ok || !choose); }).map(function (m) { return m.driver; }), highlight);
  }

  function drawDrivers(list, highlightId) {
    if (!map) return;
    driverLayer.clearLayers();
    var bounds = [];
    list.forEach(function (v) {
      if (!v.position) return;
      var sel = v.id === highlightId;
      L.marker([v.position.lat, v.position.lng], { icon: T.map.driverIcon(v, sel), title: v.name, zIndexOffset: sel ? 1000 : 0 })
        .bindTooltip(v.name + T.map.liveLabel(v)).addTo(driverLayer);
      bounds.push([v.position.lat, v.position.lng]);
    });
    ['pickup', 'dropoff'].forEach(function (k) { if (state[k]) bounds.push([state[k].lat, state[k].lng]); });
    if (bounds.length) map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
  }

  function chosenDriver() {
    if (state.assign === 'choose') return state.driverId ? T.driver(state.driverId) : null;
    var n = T.nearestAvailable(state.pickup, state.when);      // re-check at this moment
    return n ? n.driver : null;
  }

  document.getElementById('to-confirm').addEventListener('click', function () {
    var st = document.getElementById('driver-status');
    var d = chosenDriver();
    if (!d) {
      st.textContent = state.assign === 'choose' ? 'Please choose a driver.' : 'No driver is available for your time.';
      st.className = 'form-status is-error';
      return;
    }
    state.final = d.id;
    goStep(4);
  });

  function renderSummary() {
    var v = T.driver(state.final);
    var pkg = form.package.options[form.package.selectedIndex].text;
    var rows = [
      ['Pick-up', state.pickup.name], ['Drop-off', state.dropoff.name], ['When', fmtWhen(state.when)],
      ['Package', pkg], ['Passengers', form.passengers.value],
      ['Driver', v.name + ' (' + (state.assign === 'nearest' ? 'nearest available, assigned' : 'your choice') + ')'],
      ['Vehicle', v.vehicle || 'Not provided yet']
    ];
    document.getElementById('booking-summary').innerHTML = rows.map(function (r) {
      return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
    }).join('');
    document.getElementById('confirm-nav').hidden = false;
    document.getElementById('booking-done').hidden = true;
    drawDrivers([v], v.id);
  }

  document.getElementById('confirm-booking').addEventListener('click', function () {
    var pay = document.getElementById('payment-method');
    var err = document.getElementById('payment-method-error');
    if (!pay.value) { err.textContent = 'Please choose a payment method.'; pay.setAttribute('aria-invalid', 'true'); pay.focus(); return; }
    err.textContent = ''; pay.setAttribute('aria-invalid', 'false');
    var v = T.driver(state.final);
    var res = T.bookings.save({
      pickup: state.pickup, dropoff: state.dropoff, when: state.when.toISOString(),
      package: form.package.value, passengers: Number(form.passengers.value),
      driverId: v.id, driverName: v.name, vehicle: v.vehicle, assignMode: state.assign,
      paymentMethod: pay.value
    });
    document.getElementById('booking-ref').textContent = res.booking.id;
    document.getElementById('confirm-nav').hidden = true;
    var done = document.getElementById('booking-done');
    done.hidden = false;
    if (!res.saved) done.insertAdjacentHTML('beforeend', '<p class="route-warning">Your browser blocked saving, so this booking will not appear in My Booking.</p>');
    document.querySelectorAll('.stepper li').forEach(function (li) { li.classList.add('is-done'); });
    var h = done.querySelector('h3'); h.setAttribute('tabindex', '-1'); h.focus();
    if (v.liveSource === 'demo' && v.position) simulateApproach(v);
  });

  // DEMO ONLY: moves the driver pin toward the pick-up in a straight line.
  function simulateApproach(v) {
    if (!map) return;
    driverLayer.clearLayers();
    var start = v.position, end = state.pickup, i = 0, steps = 40;
    var m = L.marker([start.lat, start.lng], { icon: T.map.driverIcon(v, true), zIndexOffset: 1000 })
      .bindTooltip('Simulated: ' + v.name + ' heading to pick-up', { permanent: true, direction: 'top', offset: [0, -20] }).addTo(driverLayer);
    map.fitBounds([[start.lat, start.lng], [end.lat, end.lng]], { padding: [50, 50], maxZoom: 15 });
    clearInterval(simTimer);
    simTimer = setInterval(function () {
      i++;
      var t = i / steps;
      m.setLatLng([start.lat + (end.lat - start.lat) * t, start.lng + (end.lng - start.lng) * t]);
      if (i >= steps) { clearInterval(simTimer); m.setTooltipContent('Simulated: ' + v.name + ' has arrived'); }
    }, 750);
  }

  setPinMode(null);
})();
