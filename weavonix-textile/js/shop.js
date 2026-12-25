/* =========================================================
   Weavonix Textile — Products page: search, filters, sorting,
   quick view. Products come from js/products.js.

   The page address remembers the choice, so these links work:
     Products.html?type=Robes
     Products.html?q=pool
     Products.html?product=classic-cam-hand   (opens its quick view)
     Products.html?category=bed
   Also powers category.html (see js/category.js).
   ========================================================= */
(function () {
  'use strict';

  var S = window.Weavonix.store;
  var esc = S.escapeHtml;

  var grid = document.getElementById('product-grid');
  var search = document.getElementById('shop-search');
  var sort = document.getElementById('shop-sort');
  var chips = document.getElementById('shop-types');
  var status = document.getElementById('shop-status');
  var priceNote = document.getElementById('shop-price-note');
  var dialog = document.getElementById('quick-view');
  if (!grid) return;

  var categorySelect = document.getElementById('shop-category');   // Products page only
  // On a category page, category.js sets this before shop.js runs
  var fixedCategory = window.WEAVONIX_FIXED_CATEGORY || null;

  var params = new URLSearchParams(location.search);
  var current = {
    q: params.get('q') || '',
    type: params.get('type') || 'All',
    category: fixedCategory || params.get('category') || 'all',
    sort: params.get('sort') || 'featured'
  };
  search.value = current.q;
  sort.value = current.sort;

  /* ---------- Category dropdown (Products page) ---------- */
  if (categorySelect) {
    categorySelect.innerHTML = '<option value="all">All categories</option>' + S.categories().map(function (c) {
      var n = S.products().filter(function (p) { return p.category === c.id; }).length;
      return '<option value="' + esc(c.id) + '">' + esc(c.name) + ' (' + n + ')</option>';
    }).join('');
    categorySelect.value = S.findCategory(current.category) ? current.category : 'all';
    current.category = categorySelect.value;
    categorySelect.addEventListener('change', function () { current.category = categorySelect.value; current.type = 'All'; renderChips(); render(); });
  }

  /* ---------- Type filter buttons (built from the products that exist) ---------- */
  function inCategory(p) { return current.category === 'all' || p.category === current.category; }

  function renderChips() {
    var pool = S.products().filter(inCategory);
    var order = window.WEAVONIX_TYPES || [];
    var found = [];
    pool.forEach(function (p) { if (p.type && found.indexOf(p.type) === -1) found.push(p.type); });
    found.sort(function (a, b) {
      var ia = order.indexOf(a), ib = order.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
    });
    if (found.indexOf(current.type) === -1) current.type = 'All';
    chips.hidden = found.length < 2;   // no point filtering a single type
    chips.innerHTML = ['All'].concat(found).map(function (t) {
      var n = t === 'All' ? pool.length : pool.filter(function (p) { return p.type === t; }).length;
      return '<button type="button" class="chip" data-type="' + esc(t) + '" aria-pressed="' + (t === current.type) + '">' +
        esc(t) + ' <span class="chip__count">' + n + '</span></button>';
    }).join('');
  }

  chips.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-type]');
    if (!btn) return;
    current.type = btn.getAttribute('data-type');
    chips.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === btn)); });
    render();
  });

  search.addEventListener('input', function () { current.q = search.value; render(); });
  sort.addEventListener('change', function () { current.sort = sort.value; render(); });
  document.getElementById('shop-controls').addEventListener('submit', function (e) { e.preventDefault(); });

  /* ---------- Rendering ---------- */
  function matches(p) {
    var q = current.q.trim().toLowerCase();
    var okType = current.type === 'All' || p.type === current.type;
    var okText = !q || (p.name + ' ' + p.type + ' ' + (p.description || '')).toLowerCase().indexOf(q) !== -1;
    return inCategory(p) && okType && okText;
  }

  function sorted(list) {
    var copy = list.slice();
    if (current.sort === 'name') copy.sort(function (a, b) { return a.name.localeCompare(b.name); });
    if (current.sort === 'price-asc' || current.sort === 'price-desc') {
      var dir = current.sort === 'price-asc' ? 1 : -1;
      copy.sort(function (a, b) {
        var pa = S.hasPrice(a), pb = S.hasPrice(b);
        if (pa && pb) return (a.price - b.price) * dir;
        if (pa) return -1;          // products without a price always go last
        if (pb) return 1;
        return 0;
      });
    }
    return copy;
  }

  var HEART = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.9 4.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.9 0 6 3.9 4.5 7.3C19.5 16.4 12 21 12 21z"/></svg>';

  function card(p) {
    return '<article class="product-card">' +
      '<button type="button" class="product-card__media" data-quick-view="' + esc(p.id) + '" aria-label="Quick view: ' + esc(p.name) + '">' +
        '<img src="' + S.imageUrl(p.image) + '" alt="" loading="lazy" data-placeholder="No photo yet">' +
      '</button>' +
      '<button type="button" class="wish-btn" data-wish="' + esc(p.id) + '" aria-pressed="' + S.wishlist.has(p.id) + '" aria-label="Save ' + esc(p.name) + ' to wishlist">' + HEART + '</button>' +
      '<div class="product-card__body">' +
        '<p class="tag">' + esc(p.type) + '</p>' +
        '<h3>' + esc(p.name) + '</h3>' +
        '<p class="price' + (S.hasPrice(p) ? '' : ' price--request') + '">' + S.formatPrice(p.price) + '</p>' +
        '<div class="product-card__actions">' +
          '<button type="button" class="btn btn--accent btn--sm" data-add="' + esc(p.id) + '">Add to cart</button>' +
          '<button type="button" class="btn btn--sm" data-quick-view="' + esc(p.id) + '">Quick view</button>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function render() {
    var list = sorted(S.products().filter(matches));
    grid.innerHTML = list.map(card).join('');
    if (priceNote) priceNote.hidden = !list.length || list.some(S.hasPrice);
    var categoryEmpty = !S.products().some(inCategory);
    // Nothing to search or sort in an empty category: hide those controls
    // (only on category pages: on the Products page the category dropdown must stay usable)
    if (fixedCategory) document.getElementById('shop-controls').hidden = categoryEmpty;
    status.hidden = categoryEmpty;
    if (categoryEmpty) chips.hidden = true;
    if (categoryEmpty) {
      var cat = S.findCategory(current.category);
      grid.innerHTML = '<div class="empty-state"><p>No products are listed in ' + esc(cat ? cat.name : 'this category') + ' yet. Ask us what is available.</p>' +
        '<a class="btn btn--accent" href="contact.html?subject=' + encodeURIComponent((cat ? cat.name : 'Products') + ' enquiry') + '">Ask about ' + esc(cat ? cat.name : 'these products') + '</a>' +
        '<a class="btn" href="Products.html">See all products</a></div>';
    } else if (!list.length) {
      grid.innerHTML = '<div class="empty-state"><p>No products match “' + esc(current.q) + '”' +
        (current.type !== 'All' ? ' in ' + esc(current.type) : '') + '.</p>' +
        '<button type="button" class="btn" id="shop-reset">Show all products</button></div>';
      document.getElementById('shop-reset').addEventListener('click', function () {
        current.q = ''; current.type = 'All'; search.value = '';
        chips.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-type') === 'All')); });
        render();
      });
    }
    status.textContent = list.length + (list.length === 1 ? ' product' : ' products') +
      (current.type !== 'All' ? ' in ' + current.type : '') + (current.q.trim() ? ' matching “' + current.q.trim() + '”' : '');
    remember();
  }

  function remember() {
    var p = new URLSearchParams();
    if (current.q.trim()) p.set('q', current.q.trim());
    if (current.type !== 'All') p.set('type', current.type);
    if (current.sort !== 'featured') p.set('sort', current.sort);
    if (fixedCategory) p.set('c', fixedCategory);
    else if (current.category !== 'all') p.set('category', current.category);
    try { history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '') + location.hash); } catch (e) {}
  }

  /* ---------- Quick view ---------- */
  var lastTrigger = null;

  function openQuickView(id) {
    var p = S.findProduct(id);
    if (!p || !dialog) return;
    var details = p.details ? '<dl class="qv__details">' + Object.keys(p.details).map(function (k) {
      return '<div><dt>' + esc(k) + '</dt><dd>' + esc(p.details[k]) + '</dd></div>';
    }).join('') + '</dl>' : '';
    dialog.querySelector('.qv__content').innerHTML =
      '<img class="qv__img" src="' + S.imageUrl(p.image) + '" alt="" data-placeholder="No photo yet">' +
      '<div class="qv__info">' +
        '<p class="tag">' + esc(p.type) + '</p>' +
        '<h2 id="qv-title">' + esc(p.name) + '</h2>' +
        '<p class="price' + (S.hasPrice(p) ? '' : ' price--request') + '">' + S.formatPrice(p.price) + '</p>' +
        (p.description ? '<p class="qv__desc">' + esc(p.description) + '</p>' : '') +
        details +
        '<div class="qv__buy">' +
          '<label for="qv-qty">Quantity</label>' +
          '<input id="qv-qty" type="number" min="1" max="999" value="1" inputmode="numeric">' +
          '<button type="button" class="btn btn--accent" data-add="' + esc(p.id) + '" data-qty-from="#qv-qty">Add to cart</button>' +
          '<button type="button" class="btn wish-text" data-wish="' + esc(p.id) + '" aria-pressed="' + S.wishlist.has(p.id) + '">' +
            '<span class="wish-text__off">Save to wishlist</span><span class="wish-text__on">Saved ✓</span></button>' +
        '</div>' +
        (p.page ? '<a class="link-arrow" href="' + esc(p.page) + '">See full product page</a>' : '') +
      '</div>';
    if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
  }

  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('[data-quick-view]');
    if (trigger) { lastTrigger = trigger; openQuickView(trigger.getAttribute('data-quick-view')); }
  });

  if (dialog) {
    dialog.querySelector('.qv__close').addEventListener('click', function () { dialog.close(); });
    // click on the dark backdrop closes it
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', function () {
      if (lastTrigger && document.body.contains(lastTrigger)) lastTrigger.focus();
    });
  }

  // Re-draw hearts / counts when the wishlist changes; re-draw everything if products change
  document.addEventListener('weavonix:change', function (e) {
    if (e.detail && (e.detail.what === 'products' || e.detail.what === 'sync')) { renderChips(); render(); }
    S.updateCounts();
  });

  renderChips();
  render();
  if (params.get('product')) openQuickView(params.get('product'));
})();
