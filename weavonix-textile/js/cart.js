/* =========================================================
   Weavonix Textile — Cart page
   ========================================================= */
(function () {
  'use strict';

  var S = window.Weavonix.store;
  var esc = S.escapeHtml;
  var root = document.getElementById('cart-root');
  if (!root) return;

  function render() {
    var items = S.cart.items();

    if (!items.length) {
      root.innerHTML =
        '<div class="empty-state">' +
          '<p>Your cart is empty.</p>' +
          '<a class="btn btn--accent" href="Products.html">Browse products</a>' +
          (S.wishlist.count() ? ' <a class="btn" href="wishlist.html">Open your wishlist</a>' : '') +
        '</div>';
      return;
    }

    var rows = items.map(function (item) {
      var p = S.findProduct(item.id);
      var line = S.hasPrice(p) ? S.formatPrice(p.price * item.qty) : '';
      return '<li class="cart-row">' +
        '<img src="' + S.imageUrl(p.image) + '" alt="" data-placeholder="No photo">' +
        '<div class="cart-row__info">' +
          '<p class="tag">' + esc(p.type) + '</p>' +
          '<h2>' + esc(p.name) + '</h2>' +
          '<p class="price' + (S.hasPrice(p) ? '' : ' price--request') + '">' + S.formatPrice(p.price) + (S.hasPrice(p) ? ' each' : '') + '</p>' +
        '</div>' +
        '<div class="qty" role="group" aria-label="Quantity for ' + esc(p.name) + '">' +
          '<button type="button" class="qty__btn" data-step="-1" data-id="' + esc(p.id) + '" aria-label="One less">−</button>' +
          '<input type="number" min="1" max="999" value="' + item.qty + '" data-qty="' + esc(p.id) + '" aria-label="Quantity" inputmode="numeric">' +
          '<button type="button" class="qty__btn" data-step="1" data-id="' + esc(p.id) + '" aria-label="One more">+</button>' +
        '</div>' +
        '<p class="cart-row__total">' + line + '</p>' +
        '<button type="button" class="link-remove" data-remove="' + esc(p.id) + '">Remove</button>' +
      '</li>';
    }).join('');

    var t = S.cart.totals();
    root.innerHTML =
      '<div class="cart-layout">' +
        '<ul class="cart-list">' + rows + '</ul>' +
        '<aside class="summary" aria-label="Order summary">' +
          '<h2>Summary</h2>' +
          '<p class="summary__row"><span>Items</span><span>' + S.cart.count() + '</span></p>' +
          '<p class="summary__row summary__total"><span>Subtotal</span><span>' + (t.subtotal ? S.formatPrice(t.subtotal) : '—') + '</span></p>' +
          (t.unpriced ? '<p class="summary__note">' + t.unpriced + (t.unpriced === 1 ? ' item is' : ' items are') +
            ' priced on request. We will confirm the full total with you on WhatsApp.</p>' : '') +
          '<a class="btn btn--accent btn--block" href="checkout.html">Continue to checkout</a>' +
          '<a class="link-arrow" href="Products.html">Continue shopping</a>' +
        '</aside>' +
      '</div>';
  }

  root.addEventListener('click', function (e) {
    var step = e.target.closest('[data-step]');
    if (step) {
      var id = step.getAttribute('data-id');
      var line = S.cart.items().find(function (i) { return i.id === id; });
      if (line) S.cart.setQty(id, line.qty + parseInt(step.getAttribute('data-step'), 10));
      return;
    }
    var rm = e.target.closest('[data-remove]');
    if (rm) {
      var p = S.findProduct(rm.getAttribute('data-remove'));
      S.cart.remove(rm.getAttribute('data-remove'));
      S.toast((p ? p.name : 'Item') + ' removed from your cart.');
    }
  });

  root.addEventListener('change', function (e) {
    if (e.target.matches('[data-qty]')) S.cart.setQty(e.target.getAttribute('data-qty'), e.target.value);
  });

  document.addEventListener('weavonix:change', render);
  render();
})();
