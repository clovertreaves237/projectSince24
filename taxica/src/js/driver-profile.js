// Driver profile page: show portal details, live status and position.
(function () {
  var T = window.Taxica;
  var box = document.querySelector('.driver-profile[data-driver]');
  if (!T || !box) return;
  var v = T.driver(box.dataset.driver);
  if (!v) return;
  var set = function (sel, text) { var el = box.querySelector(sel); if (el) el.textContent = text; };
  if (v.vehicle) set('[data-vehicle]', v.vehicle + (v.seats ? ' · ' + v.seats + ' seats' : ''));
  if (v.areas) set('[data-areas]', v.areas);
  if (v.schedule) set('[data-hours]', T.scheduleText(v.schedule) + (v.schedule.source === 'demo' ? ' (demo)' : ''));
  var state = box.querySelector('[data-profile-state]');
  state.textContent = v.complete
    ? 'Profile complete · ' + (v.verification === 'pending' ? 'waiting for Taxica verification' : v.verification)
    : 'Profile incomplete: the driver must fill in the Driver Portal (' + v.missing.length + ' required items missing).';
  state.className = 'profile-state ' + (v.complete ? 'is-ok' : 'is-no');
  var av = T.availability(v, new Date());
  var badge = box.querySelector('[data-avail]');
  badge.textContent = av.label;
  badge.className = 'avail-badge ' + (av.ok ? 'is-ok' : 'is-no');
  box.querySelector('[data-demo]').hidden = v.liveSource !== 'demo';

  var map = T.map.make(document.getElementById('driver-map'));
  if (!map || !v.position) return;
  L.marker([v.position.lat, v.position.lng], { icon: T.map.driverIcon(v, true), title: v.name }).bindTooltip(v.name + T.map.liveLabel(v)).addTo(map);
  map.setView([v.position.lat, v.position.lng], 13);
  document.querySelector('[data-map-hint]').textContent = 'Pin: ' + v.name + T.map.liveLabel(v) + '.';
})();
