/* =========================================================
   Weavonix Textile — cart & wishlist (saved in this browser)

   Loaded on every page, before js/layout.js. Provides
   window.Weavonix.store, used by the shop, cart, wishlist,
   checkout and contact pages.

   Any button with  data-add="product-id"   adds that product to the cart.
   Any button with  data-wish="product-id"  saves/unsaves it.
   Any element with data-cart-count / data-wishlist-count shows the count.
   ========================================================= */
(function () {
  'use strict';

  var WHATSAPP_NUMBER = '237621386380';          // +237 621 386 380 (Cameroon, confirmed by the owner)
  var EMAIL = 'nestybrown80@gmail.com';          // where emails are actually delivered
  var EMAIL_DISPLAY = 'weavonixtextile@gmail.com'; // the address shown on the site
  var KEYS = { cart: 'weavonix-cart', wishlist: 'weavonix-wishlist' };

  /* ---------- Saving (survives page reloads; per browser) ---------- */
  function load(key, fallback) {
    try {
      var value = JSON.parse(localStorage.getItem(key));
      return Array.isArray(value) ? value : fallback;
    } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode: keep in memory */ }
  }

  var state = { cart: load(KEYS.cart, []), wishlist: load(KEYS.wishlist, []) };

  function changed(what) {
    save(KEYS[what], state[what]);
    updateCounts();
    document.dispatchEvent(new CustomEvent('weavonix:change', { detail: { what: what } }));
  }

  /* ---------- Products ----------
     Normally the list comes from js/products.js ("published").
     If the Store Dashboard has saved a draft in THIS browser, the draft
     is shown instead, so the owner can preview changes before exporting.
     Other visitors never see a draft. */
  var DRAFT_KEY = 'weavonix-products-draft';
  var draftCache;   // undefined = not read yet

  function readDraft() {
    if (draftCache !== undefined) return draftCache;
    try {
      var d = JSON.parse(localStorage.getItem(DRAFT_KEY));
      draftCache = d && Array.isArray(d.products) ? d : null;
    } catch (e) { draftCache = null; }
    return draftCache;
  }
  function saveDraft(list) {
    var payload = { savedAt: new Date().toISOString(), products: list };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));   // may throw if storage is full: caller handles it
    draftCache = payload;
    document.dispatchEvent(new CustomEvent('weavonix:change', { detail: { what: 'products' } }));
  }
  function clearDraft() {
    try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
    draftCache = null;
    document.dispatchEvent(new CustomEvent('weavonix:change', { detail: { what: 'products' } }));
  }
  function publishedProducts() { return window.WEAVONIX_PRODUCTS || []; }
  function products() {
    var d = readDraft();
    return d ? d.products : publishedProducts();
  }
  function categories() { return window.WEAVONIX_CATEGORIES || []; }
  function findCategory(id) {
    return categories().find(function (c) { return c.id === id; }) || null;
  }
  function findProduct(id) {
    var list = products();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  /* ---------- Prices in FCFA ---------- */
  function hasPrice(p) { return p && typeof p.price === 'number' && isFinite(p.price); }
  function formatPrice(amount) {
    if (typeof amount !== 'number' || !isFinite(amount)) return 'Price on request';
    // 12500 -> "12 500 FCFA"
    return Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';
  }

  /* ---------- Cart: [{ id, qty }] ---------- */
  var cart = {
    items: function () {
      // drop entries whose product no longer exists in products.js
      return state.cart.filter(function (item) { return !products().length || findProduct(item.id); });
    },
    count: function () { return cart.items().reduce(function (n, i) { return n + i.qty; }, 0); },
    add: function (id, qty) {
      qty = Math.max(1, parseInt(qty, 10) || 1);
      var line = state.cart.find(function (i) { return i.id === id; });
      if (line) line.qty = Math.min(999, line.qty + qty);
      else state.cart.push({ id: id, qty: Math.min(999, qty) });
      changed('cart');
    },
    setQty: function (id, qty) {
      qty = parseInt(qty, 10);
      if (!(qty > 0)) return cart.remove(id);
      var line = state.cart.find(function (i) { return i.id === id; });
      if (line) { line.qty = Math.min(999, qty); changed('cart'); }
    },
    remove: function (id) {
      state.cart = state.cart.filter(function (i) { return i.id !== id; });
      changed('cart');
    },
    clear: function () { state.cart = []; changed('cart'); },
    /* Totals: priced lines are added up; unpriced lines are counted separately */
    totals: function () {
      var subtotal = 0, unpriced = 0;
      cart.items().forEach(function (i) {
        var p = findProduct(i.id);
        if (hasPrice(p)) subtotal += p.price * i.qty; else unpriced += i.qty;
      });
      return { subtotal: subtotal, unpriced: unpriced };
    }
  };

  /* ---------- Wishlist: [id, id, ...] ---------- */
  var wishlist = {
    items: function () { return state.wishlist.filter(function (id) { return !products().length || findProduct(id); }); },
    count: function () { return wishlist.items().length; },
    has: function (id) { return state.wishlist.indexOf(id) !== -1; },
    toggle: function (id) {
      if (wishlist.has(id)) state.wishlist = state.wishlist.filter(function (x) { return x !== id; });
      else state.wishlist.push(id);
      changed('wishlist');
      return wishlist.has(id);
    },
    remove: function (id) { state.wishlist = state.wishlist.filter(function (x) { return x !== id; }); changed('wishlist'); }
  };

  /* ---------- WhatsApp & email links ---------- */
  function whatsappLink(text) { return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text); }
  function emailLink(subject, body) {
    return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  /* ---------- Small helpers for page scripts ---------- */
  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function imageUrl(path) {
    if (!path) return '';
    if (/^data:/.test(path)) return path;          // photo uploaded in the dashboard
    return encodeURI(path);                         // handles spaces in file names
  }

  /* ---------- Header counts ---------- */
  function updateCounts() {
    var c = cart.count(), w = wishlist.count();
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = c; el.hidden = c === 0; });
    document.querySelectorAll('[data-wishlist-count]').forEach(function (el) { el.textContent = w; el.hidden = w === 0; });
    document.querySelectorAll('[data-cart-label]').forEach(function (el) {
      el.setAttribute('aria-label', 'Cart, ' + c + (c === 1 ? ' item' : ' items'));
    });
    document.querySelectorAll('[data-wish]').forEach(function (btn) {
      var on = wishlist.has(btn.getAttribute('data-wish'));
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  /* ---------- Toast message ("Added to cart") ---------- */
  var toastEl, toastTimer;
  function toast(message, link) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = escapeHtml(message) + (link ? ' <a href="' + link.href + '">' + escapeHtml(link.text) + '</a>' : '');
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-visible'); }, 3200);
  }

  /* ---------- Buttons anywhere on the site ---------- */
  document.addEventListener('click', function (event) {
    var add = event.target.closest('[data-add]');
    if (add) {
      var id = add.getAttribute('data-add');
      var qtyFrom = add.getAttribute('data-qty-from');
      var qty = qtyFrom ? (document.querySelector(qtyFrom) || {}).value : 1;
      cart.add(id, qty);
      var p = findProduct(id);
      toast((p ? p.name : 'Item') + ' added to your cart.', { href: 'cart.html', text: 'View cart' });
      return;
    }
    var wish = event.target.closest('[data-wish]');
    if (wish) {
      var on = wishlist.toggle(wish.getAttribute('data-wish'));
      toast(on ? 'Saved to your wishlist.' : 'Removed from your wishlist.', on ? { href: 'wishlist.html', text: 'View wishlist' } : null);
    }
  });

  // Keep counts in sync if the cart changes in another tab
  window.addEventListener('storage', function (e) {
    if (e.key === DRAFT_KEY) {
      draftCache = undefined;
      document.dispatchEvent(new CustomEvent('weavonix:change', { detail: { what: 'products' } }));
      return;
    }
    if (e.key === KEYS.cart || e.key === KEYS.wishlist) {
      state.cart = load(KEYS.cart, []);
      state.wishlist = load(KEYS.wishlist, []);
      updateCounts();
      document.dispatchEvent(new CustomEvent('weavonix:change', { detail: { what: 'sync' } }));
    }
  });

  /* ---------- "Previewing draft" banner (only in the owner's browser) ---------- */
  function draftBanner() {
    var d = readDraft();
    var old = document.getElementById('draft-banner');
    if (!d) { if (old) old.remove(); return; }
    if (old) return;
    var bar = document.createElement('div');
    bar.id = 'draft-banner';
    bar.className = 'draft-banner';
    bar.setAttribute('role', 'status');
    bar.innerHTML = 'You are previewing <strong>unpublished product changes</strong> from the Store Dashboard (only in this browser). ' +
      '<a href="dashboard.html">Open dashboard</a>';
    document.body.insertBefore(bar, document.body.firstChild);
  }

  document.addEventListener('DOMContentLoaded', function () { updateCounts(); draftBanner(); });
  document.addEventListener('weavonix:change', function (e) { if (e.detail && e.detail.what === 'products') draftBanner(); });

  window.Weavonix = window.Weavonix || {};
  window.Weavonix.store = {
    cart: cart,
    wishlist: wishlist,
    products: products,
    publishedProducts: publishedProducts,
    categories: categories,
    findCategory: findCategory,
    draft: { read: readDraft, save: saveDraft, clear: clearDraft },
    findProduct: findProduct,
    hasPrice: hasPrice,
    formatPrice: formatPrice,
    whatsappLink: whatsappLink,
    emailLink: emailLink,
    escapeHtml: escapeHtml,
    imageUrl: imageUrl,
    toast: toast,
    updateCounts: updateCounts,
    WHATSAPP_DISPLAY: '+237 621 386 380',
    EMAIL: EMAIL,
    EMAIL_DISPLAY: EMAIL_DISPLAY
  };
})();
