// AIDIFY shared UI helpers, loaded on every page.
// - Non-blocking toast notifications (window.AIDIFY_UI.toast) that also replace window.alert,
//   so status messages ("Added to cart") no longer freeze the page.
// - Skip-to-content link, favicon, active navigation link, back-to-top button.
(function(global){
  'use strict';
  if (global.AIDIFY_UI) return;

  // ---- Toasts ----
  function region(){
    var r = document.getElementById('aidify-toasts');
    if (!r){
      r = document.createElement('div');
      r.id = 'aidify-toasts';
      r.className = 'aidify-toasts';
      r.setAttribute('role', 'status');
      r.setAttribute('aria-live', 'polite');
      (document.body || document.documentElement).appendChild(r);
    }
    return r;
  }
  function guessType(msg){
    var m = String(msg).toLowerCase();
    if (/(could not|cannot|can't|error|fail|invalid|please|empty|not found|required)/.test(m)) return 'warn';
    if (/(added|saved|success|placed|published|sent|updated|thank|reset|removed)/.test(m)) return 'success';
    return 'info';
  }
  var ICONS = { success: '✓', warn: '!', info: 'i' };
  function toast(message, type, ms){
    type = type || guessType(message);
    var el = document.createElement('div');
    el.className = 'aidify-toast aidify-toast--' + type;
    var icon = document.createElement('span'); icon.className = 'aidify-toast__icon'; icon.setAttribute('aria-hidden', 'true'); icon.textContent = ICONS[type] || 'i';
    var text = document.createElement('span'); text.className = 'aidify-toast__text'; text.textContent = String(message);
    var close = document.createElement('button'); close.className = 'aidify-toast__close'; close.type = 'button'; close.setAttribute('aria-label', 'Dismiss notification'); close.textContent = '×';
    el.appendChild(icon); el.appendChild(text); el.appendChild(close);
    region().appendChild(el);
    requestAnimationFrame(function(){ el.classList.add('is-in'); });
    function dismiss(){ el.classList.remove('is-in'); setTimeout(function(){ el.remove(); }, 250); }
    close.addEventListener('click', dismiss);
    setTimeout(dismiss, ms || 3200);
    return el;
  }
  // Replace blocking alerts with toasts (confirm() is left untouched on purpose).
  global.alert = function(msg){ if (document.body) toast(msg); else document.addEventListener('DOMContentLoaded', function(){ toast(msg); }); };

  // ---- Page chrome ----
  function addFavicon(){
    if (document.querySelector('link[rel~="icon"]')) return;
    var l = document.createElement('link'); l.rel = 'icon'; l.type = 'image/png'; l.href = 'logo.png';
    document.head.appendChild(l);
  }
  function addSkipLink(){
    if (document.querySelector('.skip-link')) return;
    var target = document.querySelector('main, [role="main"], #app, #main');
    if (!target) return;
    if (!target.id) target.id = 'main-content';
    var a = document.createElement('a'); a.className = 'skip-link'; a.href = '#' + target.id; a.textContent = 'Skip to main content';
    document.body.insertBefore(a, document.body.firstChild);
  }
  function markActiveLinks(){
    var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('.nav-menu a, .nav-link').forEach(function(a){
      var href = (a.getAttribute('href') || '').split('#')[0].toLowerCase();
      if (href && href === page){ a.classList.add('is-active'); a.setAttribute('aria-current', 'page'); }
    });
  }
  function addBackToTop(){
    if (document.querySelector('.back-to-top')) return;
    var b = document.createElement('button');
    b.className = 'back-to-top'; b.type = 'button'; b.setAttribute('aria-label', 'Back to top'); b.innerHTML = '&#8593;';
    b.addEventListener('click', function(){ window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.body.appendChild(b);
    var onScroll = function(){ b.classList.toggle('is-visible', window.scrollY > 600); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  function init(){ addFavicon(); addSkipLink(); markActiveLinks(); addBackToTop(); setTimeout(markActiveLinks, 300); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  global.AIDIFY_UI = { toast: toast };
})(window);
