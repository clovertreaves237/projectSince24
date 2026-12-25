// Mobile menu + tap-to-open dropdowns. On wide screens the dropdowns still open on hover (CSS).
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('main-menu');
  if (!toggle || !menu) return;

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('nav-open', open);
    var icon = toggle.querySelector('.fa');
    if (icon) icon.className = open ? 'fa fa-times' : 'fa fa-bars';
  }

  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });

  // Each dropdown button opens/closes its own submenu (closes its siblings).
  menu.querySelectorAll('.dropdown-toggle').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var item = btn.parentElement;
      var open = !item.classList.contains('open');
      Array.prototype.forEach.call(item.parentElement.children, function (sib) {
        if (sib !== item && sib.classList.contains('open')) {
          sib.classList.remove('open');
          var b = sib.querySelector(':scope > .dropdown-toggle');
          if (b) b.setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  function closeAll() {
    menu.querySelectorAll('.has-dropdown.open').forEach(function (item) {
      item.classList.remove('open');
      var b = item.querySelector(':scope > .dropdown-toggle');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }

  // Click outside or Escape closes everything.
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.navbar')) { closeAll(); setMenu(false); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeAll(); setMenu(false); toggle.focus(); }
  });
})();
