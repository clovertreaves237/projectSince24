/* =========================================================
   Weavonix Textile — Category page (category.html?c=<id>)

   One page serves every category listed in js/products.js
   (WEAVONIX_CATEGORIES). It fills in the title, description and
   photo, then tells js/shop.js to show only that category.
   Must be loaded BEFORE js/shop.js.
   ========================================================= */
(function () {
  'use strict';

  var S = window.Weavonix.store;
  var esc = S.escapeHtml;
  var id = new URLSearchParams(location.search).get('c');
  var cat = S.findCategory(id);

  var hero = document.getElementById('category-hero');
  var shop = document.getElementById('shop');
  var missing = document.getElementById('category-missing');

  if (!cat) {
    // Unknown or missing ?c= value: show a helpful message instead of the shop
    hero.hidden = true;
    shop.hidden = true;
    missing.hidden = false;
    document.title = 'Category not found | Weavonix Textile';
    return;
  }

  window.WEAVONIX_FIXED_CATEGORY = cat.id;
  document.title = cat.name + ' | Weavonix Textile';

  hero.innerHTML =
    '<div class="container category-hero__inner">' +
      '<div>' +
        '<p class="tag">Category</p>' +
        '<h1>' + esc(cat.name) + '</h1>' +
        '<p class="category-hero__blurb">' + esc(cat.blurb || '') + '</p>' +
        '<div class="hero__actions">' +
          (cat.page ? '<a class="btn" href="' + esc(cat.page) + '">Read about ' + esc(cat.name.toLowerCase()) + '</a>' : '') +
          '<a class="btn" href="contact.html?subject=' + encodeURIComponent(cat.name + ' enquiry') + '">Ask a question</a>' +
        '</div>' +
      '</div>' +
      (cat.image
        ? '<img class="category-hero__img" src="' + S.imageUrl(cat.image) + '" alt="" data-placeholder="' + esc(cat.name) + ' photo – save as ' + esc(cat.image) + '">'
        : '<div class="ph-box category-hero__img" role="img" aria-label="Photo to be added">[' + esc(cat.name) + ' photo – to be added]</div>') +
    '</div>';

  // Breadcrumb trail
  var crumb = document.getElementById('crumb-current');
  if (crumb) crumb.textContent = cat.name;

  // Mark this category in the side list
  document.querySelectorAll('.category-nav a').forEach(function (a) {
    if (a.getAttribute('href') === 'category.html?c=' + cat.id) a.setAttribute('aria-current', 'page');
  });
})();
