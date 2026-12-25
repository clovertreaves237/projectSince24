/* =========================================================
   Weavonix Textile — Wishlist page
   ========================================================= */
(function () {
  'use strict';

  var S = window.Weavonix.store;
  var esc = S.escapeHtml;
  var root = document.getElementById('wishlist-root');
  if (!root) return;

  function render() {
    var ids = S.wishlist.items();
    if (!ids.length) {
      root.innerHTML =
        '<div class="empty-state">' +
          '<p>Your wishlist is empty. Tap the heart on any product to save it here.</p>' +
          '<a class="btn btn--accent" href="Products.html">Browse products</a>' +
        '</div>';
      return;
    }
    root.innerHTML = '<div class="product-grid">' + ids.map(function (id) {
      var p = S.findProduct(id);
      return '<article class="product-card">' +
        '<a class="product-card__media" href="Products.html?product=' + encodeURIComponent(p.id) + '" aria-label="View ' + esc(p.name) + '">' +
          '<img src="' + S.imageUrl(p.image) + '" alt="" loading="lazy" data-placeholder="No photo yet"></a>' +
        '<div class="product-card__body">' +
          '<p class="tag">' + esc(p.type) + '</p>' +
          '<h3>' + esc(p.name) + '</h3>' +
          '<p class="price' + (S.hasPrice(p) ? '' : ' price--request') + '">' + S.formatPrice(p.price) + '</p>' +
          '<div class="product-card__actions">' +
            '<button type="button" class="btn btn--accent btn--sm" data-add="' + esc(p.id) + '">Add to cart</button>' +
            '<button type="button" class="btn btn--sm" data-unsave="' + esc(p.id) + '">Remove</button>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('') + '</div>';
  }

  root.addEventListener('click', function (e) {
    var rm = e.target.closest('[data-unsave]');
    if (rm) {
      S.wishlist.remove(rm.getAttribute('data-unsave'));
      S.toast('Removed from your wishlist.');
    }
  });

  document.addEventListener('weavonix:change', render);
  render();
})();
