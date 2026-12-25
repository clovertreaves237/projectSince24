// Driver Portal: drivers must fill in every required detail before they can be booked.
// Demo sign-in (choose your name). Saved on this device only until a backend exists.
(function () {
  var T = window.Taxica;
  if (!T) return;
  var select = document.getElementById('portal-driver');
  var body = document.getElementById('portal-body');
  var form = document.getElementById('portal-form');
  var status = form.querySelector('.form-status');
  var current = null;          // driver id
  var picked = null;           // position tapped on the map
  var FILES = ['photo', 'licencePhoto', 'vehiclePhoto'];

  // ---- map for "go online" ----
  var map = T.map.make(document.getElementById('portal-map'));
  var meMarker = null;
  if (map) map.on('click', function (e) { picked = { lat: e.latlng.lat, lng: e.latlng.lng }; showMe(picked); });
  function showMe(pos) {
    if (!map || !pos) return;
    var v = T.driver(current);
    if (meMarker) meMarker.setLatLng([pos.lat, pos.lng]);
    else meMarker = L.marker([pos.lat, pos.lng], { icon: T.map.driverIcon(v, true) }).addTo(map);
    map.setView([pos.lat, pos.lng], 14);
  }

  // ---- read / write the form ----
  function collect() {
    var old = T.profiles.get(current) || {};
    var p = {};
    ['fullName', 'phone', 'email', 'dob', 'licenceNumber', 'licenceExpiry', 'vehicleModel', 'plate', 'colour', 'seats', 'areas', 'hoursStart', 'hoursEnd']
      .forEach(function (k) { p[k] = form.elements[k].value.trim(); });
    var g = form.querySelector('input[name="gender"]:checked'); p.gender = g ? g.value : '';
    p.days = Array.prototype.map.call(form.querySelectorAll('input[name="days"]:checked'), function (c) { return Number(c.value); });
    p.declaration = form.elements.declaration.checked;
    FILES.forEach(function (k) {
      var f = form.elements[k].files[0];
      p[k] = f ? f.name : (old[k] || '');      // file name only: nothing is uploaded yet
    });
    p.online = old.online || false;
    p.position = old.position || null;
    return p;
  }

  function fill(p) {
    form.reset();
    p = p || {};
    ['fullName', 'phone', 'email', 'dob', 'licenceNumber', 'licenceExpiry', 'vehicleModel', 'plate', 'colour', 'seats', 'areas', 'hoursStart', 'hoursEnd']
      .forEach(function (k) { if (p[k] !== undefined) form.elements[k].value = p[k]; });
    form.querySelectorAll('input[name="gender"]').forEach(function (r) { r.checked = r.value === p.gender; });
    form.querySelectorAll('input[name="days"]').forEach(function (c) { c.checked = (p.days || []).indexOf(Number(c.value)) !== -1; });
    form.elements.declaration.checked = !!p.declaration;
    FILES.forEach(function (k) {
      var input = form.elements[k];
      var note = form.querySelector('[data-file-note="' + k + '"]');
      if (p[k]) { input.dataset.hasFile = '1'; note.textContent = 'Saved on this device: ' + p[k] + ' (choose a new file to replace it).'; }
      else { delete input.dataset.hasFile; note.textContent = ''; }
    });
    form.querySelectorAll('.field-error').forEach(function (e) { e.textContent = ''; });
    form.querySelectorAll('[aria-invalid]').forEach(function (e) { e.removeAttribute('aria-invalid'); });
    status.textContent = ''; status.className = 'form-status';
  }

  function refresh() {
    var p = collect();
    var missing = T.profiles.missing(p);
    var pct = Math.round(100 * (T.REQUIRED.length - missing.length) / T.REQUIRED.length);
    document.getElementById('progress-bar').style.width = pct + '%';
    var saved = T.profiles.get(current);
    var savedComplete = saved && T.profiles.missing(saved).length === 0 && saved.verification === 'pending';
    var text = document.getElementById('progress-text');
    var box = document.getElementById('portal-status');
    box.classList.toggle('is-complete', !!savedComplete);
    text.innerHTML = savedComplete
      ? '<strong>Profile submitted (' + pct + '% complete).</strong> Waiting for Taxica to verify your documents.'
      : '<strong>Profile ' + pct + '% complete.</strong> ' + missing.length + ' required item' + (missing.length === 1 ? '' : 's') + ' left. You cannot receive bookings yet.';

    // Go online only with a submitted, complete profile
    var on = document.getElementById('go-online'), off = document.getElementById('go-offline');
    on.disabled = !savedComplete;
    off.disabled = !(saved && saved.online);
    document.getElementById('online-text').textContent = !savedComplete
      ? 'Complete and submit your profile first.'
      : saved.online ? 'You are ONLINE. Riders near you can be matched with you (on this device, as a demo).' : 'You are offline. Go online to receive bookings.';
  }

  select.addEventListener('change', function () {
    current = select.value || null;
    body.hidden = !current;
    if (!current) return;
    fill(T.profiles.get(current));
    picked = null;
    var saved = T.profiles.get(current);
    if (map) {
      if (meMarker) { map.removeLayer(meMarker); meMarker = null; }
      setTimeout(function () { map.invalidateSize(); if (saved && saved.position) showMe(saved.position); }, 50);
    }
    refresh();
  });
  form.addEventListener('input', refresh);
  form.addEventListener('change', refresh);

  document.getElementById('save-draft').addEventListener('click', function () {
    var p = collect();
    p.verification = 'draft';
    p.online = false;
    T.profiles.save(current, p);
    status.textContent = 'Draft saved on this device. Remember: you cannot receive bookings until the profile is complete and submitted.';
    status.className = 'form-status is-success';
    refresh();
  });

  form.addEventListener('validsubmit', function () {
    var p = collect();
    p.verification = 'pending';
    p.submittedAt = new Date().toISOString();
    T.profiles.save(current, p);
    fill(p);
    status.textContent = 'Profile submitted. Taxica must verify your documents (needs the backend). You can now go online.';
    status.className = 'form-status is-success';
    refresh();
  });

  function setOnline(on, pos) {
    var p = T.profiles.get(current);
    p.online = on;
    if (pos) p.position = pos;
    T.profiles.save(current, p);
    if (pos) showMe(pos);
    refresh();
  }
  document.getElementById('go-online').addEventListener('click', function () {
    var text = document.getElementById('online-text');
    if (picked) { setOnline(true, picked); return; }
    if (!navigator.geolocation) { text.textContent = 'Your browser cannot share your location. Tap the map to set your position, then press Go online.'; return; }
    text.textContent = 'Finding your location…';
    navigator.geolocation.getCurrentPosition(function (pos) {
      setOnline(true, { lat: pos.coords.latitude, lng: pos.coords.longitude });
    }, function () {
      text.textContent = 'Location not available. Tap the map to set your position, then press Go online.';
    }, { enableHighAccuracy: true, timeout: 10000 });
  });
  document.getElementById('go-offline').addEventListener('click', function () { setOnline(false); });

  if (new URLSearchParams(location.search).get('registered')) document.getElementById('registered-note').hidden = false;

  // ?driver=<id> pre-selects (used after registration)
  var pre = new URLSearchParams(location.search).get('driver');
  if (pre && select.querySelector('option[value="' + pre + '"]')) { select.value = pre; select.dispatchEvent(new Event('change')); }
})();
