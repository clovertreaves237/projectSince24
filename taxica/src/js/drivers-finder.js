// Drivers page: fill in portal details, filter by area and availability, sort by distance, show pins.
(function () {
  var T = window.Taxica;
  if (!T) return;
  var form = document.getElementById('finder-form');
  var count = document.getElementById('finder-count');
  var list = document.getElementById('finder-results');
  var items = Array.prototype.slice.call(list.querySelectorAll('[data-driver]'));
  var map = T.map.make(document.getElementById('finder-map'));
  var layer = map ? L.layerGroup().addTo(map) : null;
  var me = null, meMarker = null;

  function when() {
    if (!form.date.value && !form.time.value) return new Date();
    return new Date((form.date.value || new Date().toISOString().slice(0, 10)) + 'T' + (form.time.value || '12:00'));
  }

  function update() {
    var area = form.area.value.trim().toLowerCase(), at = when(), onlyAvail = form.available.checked;
    var rows = items.map(function (li) {
      var v = T.driver(li.dataset.driver);
      var av = T.availability(v, at, me);
      li.querySelector('[data-vehicle]').innerHTML = '<i class="fa fa-car" aria-hidden="true"></i> Vehicle: ' + T.esc(v.vehicle ? v.vehicle + (v.seats ? ' · ' + v.seats + ' seats' : '') : 'awaiting the driver\'s details');
      li.querySelector('[data-areas]').innerHTML = '<i class="fa fa-road" aria-hidden="true"></i> Areas: ' + T.esc(v.areas || 'awaiting the driver\'s details');
      var badge = li.querySelector('[data-avail]');
      badge.textContent = av.label;
      badge.className = 'avail-badge ' + (av.ok ? 'is-ok' : 'is-no');
      li.querySelector('[data-demo]').hidden = v.liveSource !== 'demo';
      var areaOk = !area || (v.areas || '').toLowerCase().indexOf(area) !== -1;
      li.hidden = !(areaOk && (!onlyAvail || av.ok));
      return { li: li, v: v, km: av.km };
    });
    if (me) rows.sort(function (a, b) { return (a.km == null ? 1e9 : a.km) - (b.km == null ? 1e9 : b.km); });
    rows.forEach(function (r) { list.appendChild(r.li); });

    var shown = rows.filter(function (r) { return !r.li.hidden; });
    count.textContent = shown.length + ' driver' + (shown.length === 1 ? '' : 's') + (area ? ' for "' + form.area.value.trim() + '"' : '') +
      (onlyAvail ? ' available' : '') + (form.date.value || form.time.value ? ' at the chosen time' : ' right now') + (me ? ', nearest first' : '') + '.';
    if (area && !shown.length) count.textContent += ' Areas appear once drivers fill in the Driver Portal.';

    if (!map) return;
    layer.clearLayers();
    var bounds = [];
    shown.forEach(function (r) {
      if (!r.v.position) return;
      L.marker([r.v.position.lat, r.v.position.lng], { icon: T.map.driverIcon(r.v, false), title: r.v.name })
        .bindTooltip(r.v.name + T.map.liveLabel(r.v)).addTo(layer);
      bounds.push([r.v.position.lat, r.v.position.lng]);
    });
    if (me) bounds.push([me.lat, me.lng]);
    if (bounds.length) map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
  }

  document.getElementById('f-near').addEventListener('click', function () {
    if (!navigator.geolocation) { count.textContent = 'Your browser cannot share your location.'; return; }
    count.textContent = 'Finding your location…';
    navigator.geolocation.getCurrentPosition(function (pos) {
      me = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      if (map) {
        if (meMarker) meMarker.setLatLng([me.lat, me.lng]);
        else meMarker = L.marker([me.lat, me.lng], { icon: T.map.pointIcon('pickup'), title: 'You' }).bindTooltip('You').addTo(map);
      }
      update();
    }, function () { count.textContent = 'Location not available.'; update(); }, { timeout: 10000 });
  });

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); update(); });
  update();
})();
