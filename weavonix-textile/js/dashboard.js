/* =========================================================
   Weavonix Textile — Store Dashboard (dashboard.html)

   WHAT IT DOES
   - Add, edit, duplicate and delete products, set prices (FCFA),
     pick an existing photo or upload a new one.
   - Every change is saved as a DRAFT in this browser
     (localStorage key "weavonix-products-draft"). The shop, category
     pages, cart and checkout in THIS browser show the draft at once,
     so the owner can preview.
   - "Export" downloads a new js/products.js (plus any uploaded photos).
     Replacing the real files publishes the changes for every visitor.

   WHAT IT DOES NOT DO (no server yet)
   - It cannot change the site for other visitors by itself.
   - There is no login: anyone who opens this page can only change
     their own browser's draft, which is harmless.
   ========================================================= */
(function () {
  'use strict';

  var S = window.Weavonix.store;
  var esc = S.escapeHtml;

  /* Photos that already exist in the img folder (a static site cannot
     list folders, so keep this list up to date when you add photos). */
  var IMAGE_LIBRARY = [
    'artesano bath rug.jpg', 'artesano slip resistant.jpg', 'balley.jpg', 'bath.jpg', 'bathtowel.jpg',
    'billy.jpg', 'blue strip.jpg', 'cabana.jpg', 'cam border.jpg', 'cam.jpg', 'campt.jpg', 'camd.jpg',
    'capitol.jpg', 'chucjer.jpg', 'classic cam.jpg', 'curtain robes.jpg', 'dobby.jpg', 'fitness.jpg',
    'laundry.jpg', 'patient.jpg', 'pooltowel.jpg', 'privacy.jpg', 'privacyy.jpg', 'p-towel.jpg',
    'p-towell.jpg', 'retail.jpg', 'robes.jpg', 'rug.jpg', 'shop.jpg', 'shower curtain.jpg', 'staff.jpg',
    'surgical.jpg', 'towel.jpg', 'view.jpg', 'why.jpg', 'window.jpg'
  ].map(function (f) { return 'img/' + f; });

  var PAGES = ['', 'bath.html', 'towel.html', 'capitolcollectiontowel.html'];

  /* ---------- Working copy ---------- */
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  var draft = S.draft.read();
  var list = clone(draft ? draft.products : S.publishedProducts());
  var editingId = null;      // null = adding a new product
  var uploaded = null;       // data URL of a newly uploaded photo for the form

  var el = function (id) { return document.getElementById(id); };
  var form = el('db-form');
  var f = {
    name: el('db-name'), category: el('db-category'), type: el('db-type'), price: el('db-price'),
    imageMode: form.querySelectorAll('input[name="db-image-mode"]'), library: el('db-library'),
    upload: el('db-upload'), preview: el('db-preview'), description: el('db-description'),
    page: el('db-page'), details: el('db-details')
  };

  /* ---------- Fill selects ---------- */
  f.category.innerHTML = S.categories().map(function (c) {
    return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>';
  }).join('');
  f.library.innerHTML = IMAGE_LIBRARY.map(function (p) {
    return '<option value="' + esc(p) + '">' + esc(p.replace('img/', '')) + '</option>';
  }).join('');
  f.page.innerHTML = PAGES.map(function (p) {
    return '<option value="' + esc(p) + '">' + (p ? esc(p) : 'None') + '</option>';
  }).join('');

  function refreshTypeSuggestions() {
    var types = [];
    (window.WEAVONIX_TYPES || []).concat(list.map(function (p) { return p.type; })).forEach(function (t) {
      if (t && types.indexOf(t) === -1) types.push(t);
    });
    el('db-type-list').innerHTML = types.map(function (t) { return '<option value="' + esc(t) + '">'; }).join('');
  }

  /* ---------- Saving the draft ---------- */
  function isSameAsPublished() {
    return JSON.stringify(list) === JSON.stringify(S.publishedProducts());
  }

  function persist(message) {
    try {
      if (isSameAsPublished()) S.draft.clear();
      else S.draft.save(list);
      if (message) say(message, 'ok');
    } catch (e) {
      say('Could not save: this browser’s storage is full. Use smaller photos or export now.', 'error');
    }
    renderStatus();
    renderList();
    refreshTypeSuggestions();
  }

  function say(text, kind) {
    var box = el('db-message');
    box.textContent = text;
    box.className = 'db-message db-message--' + (kind || 'ok');
  }

  function renderStatus() {
    var d = S.draft.read();
    var published = S.publishedProducts().length;
    el('db-status').innerHTML = d
      ? '<strong>Unpublished changes</strong> · ' + list.length + ' products in your draft (published site: ' + published + '). ' +
        'Saved ' + new Date(d.savedAt).toLocaleString() + '. Export to publish.'
      : '<strong>No unpublished changes</strong> · ' + list.length + ' products, same as the published site.';
    el('db-discard').disabled = !d;
  }

  /* ---------- Product list ---------- */
  function renderList() {
    var q = el('db-search').value.trim().toLowerCase();
    var shown = list.filter(function (p) {
      return !q || (p.name + ' ' + p.type + ' ' + p.category).toLowerCase().indexOf(q) !== -1;
    });
    el('db-count').textContent = shown.length + ' of ' + list.length + ' products';
    el('db-list').innerHTML = shown.map(function (p) {
      var cat = S.findCategory(p.category);
      return '<li class="db-item' + (p.id === editingId ? ' is-editing' : '') + '">' +
        '<img src="' + S.imageUrl(p.image) + '" alt="" loading="lazy" data-placeholder="No photo">' +
        '<div class="db-item__info">' +
          '<strong>' + esc(p.name) + '</strong>' +
          '<span>' + esc(cat ? cat.name : p.category) + ' · ' + esc(p.type) + '</span>' +
          '<span class="price' + (S.hasPrice(p) ? '' : ' price--request') + '">' + S.formatPrice(p.price) + '</span>' +
        '</div>' +
        '<div class="db-item__actions">' +
          '<button type="button" class="btn btn--sm" data-edit="' + esc(p.id) + '">Edit</button>' +
          '<button type="button" class="btn btn--sm" data-duplicate="' + esc(p.id) + '">Duplicate</button>' +
          '<button type="button" class="btn btn--sm btn--danger" data-delete="' + esc(p.id) + '">Delete</button>' +
        '</div>' +
      '</li>';
    }).join('') || '<li class="empty-state"><p>No products match your search.</p></li>';
  }

  el('db-search').addEventListener('input', renderList);

  el('db-list').addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-edit]'))) return startEdit(b.getAttribute('data-edit'));
    if ((b = e.target.closest('[data-duplicate]'))) {
      var src = list.find(function (p) { return p.id === b.getAttribute('data-duplicate'); });
      var copy = clone(src);
      copy.name = src.name + ' (copy)';
      copy.id = uniqueId(copy.name);
      list.splice(list.indexOf(src) + 1, 0, copy);
      persist('Duplicated “' + src.name + '”. Edit the copy to change it.');
      return startEdit(copy.id);
    }
    if ((b = e.target.closest('[data-delete]'))) {
      // Two-step delete: first click asks, second click (within 4 s) deletes
      if (b.getAttribute('data-armed') !== 'true') {
        b.setAttribute('data-armed', 'true');
        b.textContent = 'Click again to delete';
        setTimeout(function () { if (document.body.contains(b)) { b.removeAttribute('data-armed'); b.textContent = 'Delete'; } }, 4000);
        return;
      }
      var id = b.getAttribute('data-delete');
      var gone = list.find(function (p) { return p.id === id; });
      list = list.filter(function (p) { return p.id !== id; });
      if (editingId === id) resetForm();
      persist('Deleted “' + gone.name + '”. Discard the draft to undo.');
    }
  });

  /* ---------- Form: details rows ---------- */
  function addDetailRow(label, value) {
    var row = document.createElement('div');
    row.className = 'db-detail';
    row.innerHTML =
      '<input type="text" class="db-detail__label" placeholder="Label (e.g. Size)" aria-label="Detail label" value="' + esc(label || '') + '">' +
      '<input type="text" class="db-detail__value" placeholder="Value (e.g. 24″ × 50″)" aria-label="Detail value" value="' + esc(value || '') + '">' +
      '<button type="button" class="link-remove" aria-label="Remove this detail">Remove</button>';
    row.querySelector('button').addEventListener('click', function () { row.remove(); });
    f.details.appendChild(row);
  }
  el('db-add-detail').addEventListener('click', function () { addDetailRow(); });

  /* ---------- Form: photo ---------- */
  function imageMode() {
    var m = 'library';
    f.imageMode.forEach(function (r) { if (r.checked) m = r.value; });
    return m;
  }
  function setImageMode(m) {
    f.imageMode.forEach(function (r) { r.checked = r.value === m; });
    el('db-library-field').hidden = m !== 'library';
    el('db-upload-field').hidden = m !== 'upload';
    updatePreview();
  }
  f.imageMode.forEach(function (r) { r.addEventListener('change', function () { setImageMode(imageMode()); }); });
  f.library.addEventListener('change', updatePreview);

  function updatePreview() {
    var src = imageMode() === 'upload' ? uploaded : f.library.value;
    f.preview.innerHTML = src ? '<img src="' + S.imageUrl(src) + '" alt="Selected photo preview">' : '<span>No photo selected</span>';
  }

  // Shrink uploaded photos so they fit in browser storage (max 1000 px, JPEG)
  f.upload.addEventListener('change', function () {
    var file = f.upload.files && f.upload.files[0];
    if (!file) return;
    if (!/^image\//.test(file.type)) { say('That file is not an image. Choose a JPG, PNG or WebP photo.', 'error'); return; }
    if (file.size > 15 * 1024 * 1024) { say('That photo is larger than 15 MB. Choose a smaller one.', 'error'); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 1000, scale = Math.min(1, max / Math.max(img.width, img.height));
        var canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        uploaded = canvas.toDataURL('image/jpeg', 0.82);
        updatePreview();
        say('Photo ready (' + Math.round(uploaded.length * 0.75 / 1024) + ' KB). Save the product to keep it.', 'ok');
      };
      img.onerror = function () { say('Could not read that photo. Try another file.', 'error'); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  /* ---------- Form: add / edit ---------- */
  function slug(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'product';
  }
  function uniqueId(name, keep) {
    var base = slug(name), id = base, n = 2;
    while (list.some(function (p) { return p.id === id && p.id !== keep; })) id = base + '-' + n++;
    return id;
  }

  function resetForm() {
    editingId = null;
    uploaded = null;
    form.reset();
    f.details.innerHTML = '';
    f.page.value = '';
    setImageMode('library');
    clearErrors();
    el('db-form-title').textContent = 'Add a product';
    el('db-save').textContent = 'Add product';
    el('db-cancel').hidden = true;
    renderList();
  }

  function startEdit(id) {
    var p = list.find(function (x) { return x.id === id; });
    if (!p) return;
    resetForm();
    editingId = id;
    f.name.value = p.name;
    f.category.value = p.category || 'bath';
    f.type.value = p.type || '';
    f.price.value = S.hasPrice(p) ? p.price : '';
    f.description.value = p.description || '';
    f.page.value = p.page || '';
    if (p.image && /^data:/.test(p.image)) { uploaded = p.image; setImageMode('upload'); }
    else {
      if (p.image && IMAGE_LIBRARY.indexOf(p.image) === -1) {
        f.library.insertAdjacentHTML('afterbegin', '<option value="' + esc(p.image) + '">' + esc(p.image) + '</option>');
      }
      f.library.value = p.image || IMAGE_LIBRARY[0];
      setImageMode('library');
    }
    Object.keys(p.details || {}).forEach(function (k) { addDetailRow(k, p.details[k]); });
    el('db-form-title').textContent = 'Edit “' + p.name + '”';
    el('db-save').textContent = 'Save changes';
    el('db-cancel').hidden = false;
    renderList();
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    f.name.focus({ preventScroll: true });
  }
  el('db-cancel').addEventListener('click', resetForm);

  /* ---------- Validation ---------- */
  function setError(input, text) {
    var err = el(input.id + '-error');
    if (text) { input.setAttribute('aria-invalid', 'true'); err.textContent = text; }
    else { input.removeAttribute('aria-invalid'); err.textContent = ''; }
    return !text;
  }
  function clearErrors() { form.querySelectorAll('[aria-invalid]').forEach(function (i) { setError(i, ''); }); }

  function validate() {
    var ok = true, first = null;
    function check(input, msg) { var good = setError(input, msg); if (!good && !first) first = input; ok = ok && good; }
    var name = f.name.value.trim();
    check(f.name, name.length < 2 ? 'Enter a product name (at least 2 characters).' : name.length > 90 ? 'Keep the name under 90 characters.' : '');
    check(f.type, f.type.value.trim() ? '' : 'Enter a type, for example Towels. It becomes a filter button in the shop.');
    var price = f.price.value.trim();
    var priceBad = price !== '' && (!/^\d+$/.test(price) || +price > 100000000);
    check(f.price, priceBad ? 'Enter the price in FCFA as a whole number, e.g. 12500, or leave it empty for “Price on request”.' : '');
    if (imageMode() === 'upload' && !uploaded) check(f.upload, 'Choose a photo to upload, or pick an existing photo.');
    else setError(f.upload, '');
    if (first) first.focus();
    return ok;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) { say('Please fix the highlighted fields.', 'error'); return; }

    var details = {};
    f.details.querySelectorAll('.db-detail').forEach(function (row) {
      var k = row.querySelector('.db-detail__label').value.trim();
      var v = row.querySelector('.db-detail__value').value.trim();
      if (k && v) details[k] = v;
    });

    var product = {
      id: editingId || uniqueId(f.name.value.trim()),
      category: f.category.value,
      name: f.name.value.trim(),
      type: f.type.value.trim(),
      image: imageMode() === 'upload' ? uploaded : f.library.value,
      price: f.price.value.trim() === '' ? null : parseInt(f.price.value, 10)
    };
    if (f.description.value.trim()) product.description = f.description.value.trim();
    if (Object.keys(details).length) product.details = details;
    if (f.page.value) product.page = f.page.value;

    if (editingId) {
      var i = list.findIndex(function (p) { return p.id === editingId; });
      list[i] = product;
      persist('Saved changes to “' + product.name + '”.');
    } else {
      list.unshift(product);   // new products appear first in the shop
      persist('Added “' + product.name + '”. It now shows in the shop in this browser.');
    }
    resetForm();
  });

  /* ---------- Discard draft ---------- */
  el('db-discard').addEventListener('click', function () {
    var b = this;
    if (b.getAttribute('data-armed') !== 'true') {
      b.setAttribute('data-armed', 'true');
      b.textContent = 'Click again to discard all changes';
      setTimeout(function () { b.removeAttribute('data-armed'); b.textContent = 'Discard draft'; }, 4000);
      return;
    }
    b.removeAttribute('data-armed');
    b.textContent = 'Discard draft';
    S.draft.clear();
    list = clone(S.publishedProducts());
    resetForm();
    persist('Draft discarded. You are back to the published products.');
  });

  /* ---------- Export ---------- */
  function download(filename, content, type) {
    var blob = content instanceof Blob ? content : new Blob([content], { type: type || 'text/plain' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function dataUrlToBlob(dataUrl) {
    var parts = dataUrl.split(','), bin = atob(parts[1]), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: (parts[0].match(/data:([^;]+)/) || [])[1] || 'image/jpeg' });
  }

  // Uploaded photos are written to the file as img/<product-id>.jpg
  function exportList() {
    return list.map(function (p) {
      var out = clone(p);
      if (/^data:/.test(out.image || '')) out.image = 'img/' + out.id + '.jpg';
      return out;
    });
  }

  function buildProductsJs() {
    return [
      '/* =========================================================',
      '   Weavonix Textile — PRODUCT LIST (edit products and prices here)',
      '',
      '   Exported from the Store Dashboard on ' + new Date().toLocaleString() + '.',
      '   To change products again, open dashboard.html, edit, export,',
      '   and replace this file. You can also edit it by hand:',
      '     price: 12500  -> "12 500 FCFA"      price: null -> "Price on request"',
      '     category: one of the ids in WEAVONIX_CATEGORIES below',
      '     type: the filter button it appears under in the shop',
      '   ========================================================= */',
      '',
      'window.WEAVONIX_PRODUCTS = ' + JSON.stringify(exportList(), null, 2) + ';',
      '',
      '/* Filter buttons in the shop, in this order (other types follow A–Z) */',
      'window.WEAVONIX_TYPES = ' + JSON.stringify(window.WEAVONIX_TYPES || []) + ';',
      '',
      '/* Site categories (used by category pages, the shop and the dashboard) */',
      'window.WEAVONIX_CATEGORIES = ' + JSON.stringify(S.categories(), null, 2) + ';',
      ''
    ].join('\n');
  }

  el('db-export').addEventListener('click', function () {
    var photos = list.filter(function (p) { return /^data:/.test(p.image || ''); });
    var panel = el('db-export-panel');
    panel.hidden = false;
    el('db-export-photos').innerHTML = photos.length
      ? '<p>Download each new photo and save it in the <code>img</code> folder with the name shown:</p><ul class="db-photo-list">' +
        photos.map(function (p) {
          return '<li><img src="' + p.image + '" alt=""><span>img/' + esc(p.id) + '.jpg</span>' +
            '<button type="button" class="btn btn--sm" data-photo="' + esc(p.id) + '">Download photo</button></li>';
        }).join('') + '</ul>'
      : '<p>No new photos to download: every product uses a photo already in the <code>img</code> folder.</p>';
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  el('db-download-js').addEventListener('click', function () {
    download('products.js', buildProductsJs(), 'text/javascript');
    say('products.js downloaded. Replace js/products.js in the site folder with it to publish.', 'ok');
  });

  el('db-export-photos').addEventListener('click', function (e) {
    var b = e.target.closest('[data-photo]');
    if (!b) return;
    var p = list.find(function (x) { return x.id === b.getAttribute('data-photo'); });
    download(p.id + '.jpg', dataUrlToBlob(p.image));
  });

  /* ---------- Start ---------- */
  resetForm();
  renderStatus();
  refreshTypeSuggestions();

  // For automated checks / other scripts
  window.Weavonix.dashboard = { buildProductsJs: buildProductsJs, list: function () { return list; } };
})();
