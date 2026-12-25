/* =========================================================
   Weavonix Textile — Contact form: checks the fields, then
   sends the message by WhatsApp or by email (your choice).
   Contact.html?subject=Bed  pre-fills the subject.
   ========================================================= */
(function () {
  'use strict';

  var S = window.Weavonix.store;
  var form = document.getElementById('contact-form');
  if (!form) return;

  var subject = document.getElementById('ct-subject');
  var fromUrl = new URLSearchParams(location.search).get('subject');
  if (fromUrl) subject.value = fromUrl.slice(0, 120);

  var rules = {
    'ct-name':    function (v) { return v.trim().length >= 2 || 'Enter your name.'; },
    'ct-contact': function (v) {
      v = v.trim();
      var isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      var isPhone = v.replace(/[^\d]/g, '').length >= 8 && /^[\d\s+().-]+$/.test(v);
      return isEmail || isPhone || 'Enter an email address or a phone number with at least 8 digits.';
    },
    'ct-message': function (v) { return v.trim().length >= 10 || 'Write a message of at least 10 characters.'; }
  };

  function check(input) {
    var rule = rules[input.id];
    if (!rule) return true;
    var result = rule(input.value);
    var error = document.getElementById(input.id + '-error');
    if (result === true) { input.removeAttribute('aria-invalid'); error.textContent = ''; return true; }
    input.setAttribute('aria-invalid', 'true');
    error.textContent = result;
    return false;
  }

  form.addEventListener('blur', function (e) { if (rules[e.target.id] && e.target.value) check(e.target); }, true);
  form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid')) check(e.target); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var channel = (e.submitter && e.submitter.value) || 'whatsapp';
    var firstBad = null;
    Object.keys(rules).forEach(function (id) {
      var input = document.getElementById(id);
      if (!check(input) && !firstBad) firstBad = input;
    });
    var status = document.getElementById('contact-status');
    if (firstBad) { status.textContent = 'Please fix the highlighted fields.'; firstBad.focus(); return; }

    var name = document.getElementById('ct-name').value.trim();
    var contact = document.getElementById('ct-contact').value.trim();
    var subj = subject.value.trim() || 'Website enquiry';
    var msg = document.getElementById('ct-message').value.trim();
    var body = msg + '\n\n— ' + name + '\n' + contact;

    if (channel === 'email') {
      location.href = S.emailLink(subj, body);
      status.textContent = 'Your email app should now open with your message. If it doesn’t, write to ' + S.EMAIL_DISPLAY + '.';
    } else {
      window.open(S.whatsappLink('Hello Weavonix Textile,\nSubject: ' + subj + '\n\n' + body), '_blank', 'noopener');
      status.textContent = 'WhatsApp opened in a new tab with your message. Press send there to deliver it.';
    }
  });
})();
