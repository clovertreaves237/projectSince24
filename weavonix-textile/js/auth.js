/* =========================================================
   Weavonix Textile — Login / Register pages

   Accounts need a server (to store users and passwords safely),
   which this static site does not have yet. So this script only:
   - shows/hides the password,
   - checks the fields and explains mistakes,
   - tells the visitor accounts are coming soon.
   NOTHING is sent or stored. See docs/DEVELOPER.md, "Accounts".
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Show / hide password ---------- */
  document.querySelectorAll('.password__toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var input = document.getElementById(btn.getAttribute('aria-controls'));
      var show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
      btn.setAttribute('aria-pressed', String(show));
      input.focus();
    });
  });

  var form = document.getElementById('auth-form');
  if (!form) return;
  var isRegister = form.getAttribute('data-auth') === 'register';

  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var rules = {
    'login-email':    function (v) { return EMAIL.test(v.trim()) || 'Enter a valid email address, like name@example.com.'; },
    'login-password': function (v) { return v.length > 0 || 'Enter your password.'; },
    'first-name':     function (v) { return v.trim().length >= 2 || 'Enter your first name.'; },
    'last-name':      function (v) { return v.trim().length >= 2 || 'Enter your last name.'; },
    'email':          function (v) { return EMAIL.test(v.trim()) || 'Enter a valid email address, like name@example.com.'; },
    'password':       function (v) { return v.length >= 8 || 'Use at least 8 characters.'; }
  };

  function check(input) {
    var rule = rules[input.id];
    if (!rule) return true;
    var result = rule(input.value);
    var err = document.getElementById(input.id + '-error');
    if (result === true) { input.removeAttribute('aria-invalid'); if (err) err.textContent = ''; return true; }
    input.setAttribute('aria-invalid', 'true');
    if (err) err.textContent = result;
    return false;
  }

  form.addEventListener('blur', function (e) { if (rules[e.target.id] && e.target.value) check(e.target); }, true);
  form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid')) check(e.target); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var first = null;
    Object.keys(rules).forEach(function (id) {
      var input = document.getElementById(id);
      if (input && !check(input) && !first) first = input;
    });
    var status = document.getElementById('auth-status');
    if (first) {
      status.className = 'form-status auth__status is-error';
      status.textContent = 'Please fix the highlighted fields.';
      first.focus();
      return;
    }
    status.className = 'form-status auth__status is-info';
    status.innerHTML = (isRegister
      ? 'Thanks! Accounts aren’t available yet, so no account was created and nothing was saved. '
      : 'Accounts aren’t available yet, so you haven’t been logged in. ') +
      'You can still <a href="Products.html">shop</a> and order on WhatsApp without an account.';
  });
})();
