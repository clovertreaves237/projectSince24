// Form validation for every <form data-validate>.
// Uses the browser's built-in rules (required, type=email, minlength, min/max) plus these data attributes:
//   data-label="..."           name used in messages (default: the field's <label>)
//   data-phone                 Cameroon number: optional +237, then 9 digits starting with 6 or 2
//   data-match="#otherId"      must equal another field (confirm password)
//   data-differs="#otherId"    must differ from another field (drop-off vs pick-up)
//   data-min-age="18"          date of birth at least N years ago
//   data-not-future            date not after today
//   data-not-past              date not before today (also sets min=today)
//   data-after-now-with="#dateId"  time must be later than now when that date is today
//   data-group-required        (checkbox inside [data-group]) at least one box in that group must be ticked
//   data-max-mb="5"            (file) maximum size; accept="image/*" also checks it is an image
//   data-after="#startId"      (time) must be later than another time field
//   data-coords="#latId"       a hidden latitude field must be filled (place chosen / pinned on the map)
//   (form) data-custom-submit  when valid, fire a "validsubmit" event and let the page script continue
// Form attributes:
//   data-success-message="..." shown in .form-status after a valid submit (the form is then reset)
//   data-success-url="..."     go to this page after a valid submit
//   data-native-submit         let the browser submit normally once valid (e.g. GET to another page)
(function () {
  var PHONE = /^(\+?237)?[26]\d{8}$/;

  function today() {
    var d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }

  function labelOf(field) {
    if (field.dataset.label) return field.dataset.label;
    var group = field.closest('[data-group]');
    if (group && group.dataset.group) return group.dataset.group;
    var l = field.id && document.querySelector('label[for="' + field.id + '"]');
    return l ? l.textContent.replace(/[:*]/g, '').trim() : (field.name || 'This field');
  }

  function errorSlot(field) {
    var anchor = field.closest('[data-group]') || field;
    var grouped = field.type === 'radio' || (field.type === 'checkbox' && field.closest('[data-group]'));
    var id = (grouped ? field.name : field.id || field.name).replace(/[^\w-]/g, '') + '-error';
    var el = document.getElementById(id);
    if (!el) {
      el = document.createElement('p');
      el.className = 'field-error';
      el.id = id;
      el.setAttribute('aria-live', 'polite');
      anchor.insertAdjacentElement('afterend', el);
    }
    return el;
  }

  function message(field) {
    var v = (field.value || '').trim();
    var label = labelOf(field);
    var form = field.form;

    if (field.type === 'radio') {
      var group = 'input[type="radio"][name="' + field.name + '"]';
      var picked = form.querySelector(group + ':checked');
      var groupRequired = !!form.querySelector(group + '[required]'); // one required radio = whole group required
      return groupRequired && !picked ? 'Please choose ' + label.toLowerCase() + '.' : '';
    }
    if (field.type === 'checkbox') {
      var cgroup = 'input[type="checkbox"][name="' + field.name + '"]';
      if (form.querySelector(cgroup + '[data-group-required]')) {        // tick at least one in the group
        return form.querySelector(cgroup + ':checked') ? '' : 'Please choose at least one of: ' + label.toLowerCase() + '.';
      }
      return field.required && !field.checked ? label + ' must be ticked.' : '';
    }
    if (field.type === 'file') {
      if (field.required && !field.files.length && !field.dataset.hasFile) return label + ' is required.';
      var file = field.files[0];
      if (file && field.accept && field.accept.indexOf('image') !== -1 && file.type.indexOf('image/') !== 0) return label + ' must be a photo (image file).';
      if (file && field.dataset.maxMb && file.size > Number(field.dataset.maxMb) * 1048576) return label + ' must be smaller than ' + field.dataset.maxMb + ' MB.';
      return '';
    }
    if (field.required && !v) return label + ' is required.';
    if (!v) return '';

    if (field.dataset.coords) {          // a place must be chosen from the list or pinned on the map
      var lat = form.querySelector(field.dataset.coords);
      if (lat && !lat.value) return 'Choose ' + label.toLowerCase() + ' from the list, or tap the map.';
    }
    if (field.type === 'email' && field.validity.typeMismatch) return 'Enter a valid e-mail address, like name@example.com.';
    if (field.hasAttribute('data-phone') && !PHONE.test(v.replace(/[\s.-]/g, ''))) return 'Enter a Cameroon phone number, e.g. +237 6XX XXX XXX.';
    if (field.minLength > 0 && v.length < field.minLength) return label + ' must be at least ' + field.minLength + ' characters.';
    if (field.type === 'number') {
      var n = Number(v);
      if (Number.isNaN(n)) return label + ' must be a number.';
      if (field.min !== '' && n < Number(field.min)) return label + ' must be at least ' + field.min + '.';
      if (field.max !== '' && n > Number(field.max)) return label + ' must be at most ' + field.max + '.';
    }
    if (field.dataset.match) {
      var other = form.querySelector(field.dataset.match);
      if (other && other.value !== field.value) return 'The passwords do not match.';
    }
    if (field.dataset.differs) {
      var o = form.querySelector(field.dataset.differs);
      if (o && o.value.trim().toLowerCase() === v.toLowerCase()) return label + ' must be different from ' + labelOf(o).toLowerCase() + '.';
    }
    if (field.type === 'date') {
      if (field.hasAttribute('data-not-future') && v > today()) return label + ' cannot be in the future.';
      if (field.hasAttribute('data-not-past') && v < today()) return label + ' cannot be in the past.';
      if (field.dataset.minAge) {
        var limit = new Date();
        limit.setFullYear(limit.getFullYear() - Number(field.dataset.minAge));
        if (new Date(v) > limit) return 'You must be at least ' + field.dataset.minAge + ' years old.';
      }
    }
    if (field.type === 'time' && field.dataset.after) {
      var start = form.querySelector(field.dataset.after);
      if (start && start.value && v <= start.value) return label + ' must be later than ' + labelOf(start).toLowerCase() + '.';
    }
    if (field.type === 'time' && field.dataset.afterNowWith) {
      var dateField = form.querySelector(field.dataset.afterNowWith);
      if (dateField && dateField.value === today()) {
        var now = new Date();
        var hhmm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
        if (v <= hhmm) return 'Choose a time later than now.';
      }
    }
    return '';
  }

  function check(field) {
    var msg = message(field);
    var targets = (field.type === 'radio' || (field.type === 'checkbox' && field.closest('[data-group]')))
      ? field.form.querySelectorAll('input[type="' + field.type + '"][name="' + field.name + '"]')
      : [field];
    var slot = errorSlot(field);
    slot.textContent = msg;
    Array.prototype.forEach.call(targets, function (t) {
      t.setAttribute('aria-invalid', msg ? 'true' : 'false');
      var ids = (t.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
      if (ids.indexOf(slot.id) === -1) ids.push(slot.id);
      t.setAttribute('aria-describedby', ids.join(' '));
    });
    return !msg;
  }

  function fieldsOf(form) {
    return Array.prototype.filter.call(form.elements, function (el) {
      return el.name && !el.disabled && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && el.type !== 'hidden';
    });
  }

  document.querySelectorAll('form[data-validate]').forEach(function (form) {
    form.setAttribute('novalidate', '');
    form.querySelectorAll('input[type="date"][data-not-past]').forEach(function (d) { d.min = today(); });
    form.querySelectorAll('input[type="date"][data-not-future]').forEach(function (d) { d.max = today(); });

    var tried = false;
    form.addEventListener('submit', function (e) {
      tried = true;
      var first = null;
      fieldsOf(form).forEach(function (f) { if (!check(f) && !first) first = f; });
      var status = form.querySelector('.form-status');
      if (first) {
        e.preventDefault();
        if (status) { status.textContent = 'Please fix the highlighted fields.'; status.className = 'form-status is-error'; }
        first.focus();
        return;
      }
      if (form.hasAttribute('data-native-submit')) return;
      e.preventDefault();
      if (form.hasAttribute('data-custom-submit')) {   // page script takes over (booking flow)
        if (status) { status.textContent = ''; status.className = 'form-status'; }
        form.dispatchEvent(new CustomEvent('validsubmit'));
        return;
      }
      if (form.dataset.successUrl) { window.location.href = form.dataset.successUrl; return; }
      if (status) {
        status.textContent = form.dataset.successMessage || 'Thank you.';
        status.className = 'form-status is-success';
      }
      form.reset();
      tried = false;
      fieldsOf(form).forEach(function (f) { f.removeAttribute('aria-invalid'); });
      form.querySelectorAll('.field-error').forEach(function (p) { p.textContent = ''; });
    });

    // After the first attempt, re-check fields as the user fixes them.
    form.addEventListener('input', function (e) { if (tried && e.target.name) check(e.target); });
    form.addEventListener('change', function (e) { if (tried && e.target.name) check(e.target); });
  });

  // Search box that filters table rows: <input data-table-filter="#tableId">
  document.querySelectorAll('input[data-table-filter]').forEach(function (input) {
    var table = document.querySelector(input.dataset.tableFilter);
    if (!table) return;
    var empty = table.parentElement.querySelector('.table-empty');
    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase();
      var shown = 0;
      table.querySelectorAll('tbody tr').forEach(function (row) {
        var match = !q || row.textContent.toLowerCase().indexOf(q) !== -1;
        row.hidden = !match;
        if (match) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
    });
  });

  // Pre-fill a form from the page address (?pickup=...&package=...), e.g. Home -> Book A Ride.
  document.querySelectorAll('form[data-prefill]').forEach(function (form) {
    var params = new URLSearchParams(window.location.search);
    params.forEach(function (value, key) {
      var el = form.elements[key];
      if (el && 'value' in el) el.value = value;
    });
  });
})();
