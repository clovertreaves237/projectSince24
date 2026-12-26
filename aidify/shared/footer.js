// AIDIFY shared footer — one consistent footer with only working links.
(function(){
  if (document.querySelector('.aidify-footer')) return;
  var year = new Date().getFullYear();
  var html = '' +
  '<footer class="aidify-footer" aria-label="Site footer">' +
    '<div class="aidify-footer__inner">' +
      '<div>' +
        '<div class="aidify-footer__brand"><img src="logo.png" alt="" width="36" height="36">AIDIFY</div>' +
        '<p>A personalised, accessible marketplace where buyers and sellers of all abilities can connect, shop and thrive.</p>' +
      '</div>' +
      '<nav aria-label="Shop">' +
        '<h3>Shop</h3>' +
        '<ul>' +
          '<li><a href="Product.html">All products</a></li>' +
          '<li><a href="Categories.html">Categories</a></li>' +
          '<li><a href="Categories.html#category=Electronics">Electronics</a></li>' +
          '<li><a href="Categories.html#category=Clothing">Clothing</a></li>' +
          '<li><a href="Wishlist.html">Wishlist</a></li>' +
        '</ul>' +
      '</nav>' +
      '<nav aria-label="Help">' +
        '<h3>Help</h3>' +
        '<ul>' +
          '<li><a href="ContactPage.html">Contact us</a></li>' +
          '<li><a href="Messages.html">Support chat</a></li>' +
          '<li><a href="userprofile.html#orders">Track an order</a></li>' +
          '<li><a href="Cart.html">Your cart</a></li>' +
        '</ul>' +
      '</nav>' +
      '<nav aria-label="Company">' +
        '<h3>Company</h3>' +
        '<ul>' +
          '<li><a href="About.html">About AIDIFY</a></li>' +
          '<li><a href="landing_page.html">How it works</a></li>' +
          '<li><a href="setupstore.html">Sell on AIDIFY</a></li>' +
          '<li><a href="sellersStore.html">Seller dashboard</a></li>' +
        '</ul>' +
      '</nav>' +
    '</div>' +
    '<div class="aidify-footer__bottom">' +
      '<span>&copy; ' + year + ' AIDIFY. All rights reserved.</span>' +
      '<div class="aidify-footer__badges" aria-label="Our commitments"><span>♿ WCAG-minded</span><span>🔒 Secure checkout</span><span>🚚 Free shipping over $50</span></div>' +
    '</div>' +
  '</footer>';

  function inject(){
    if (document.querySelector('.aidify-footer')) return;
    var t = document.createElement('template'); t.innerHTML = html;
    // Keep footer before trailing scripts / overlays for a sensible DOM order
    var anchor = document.querySelector('body > script');
    if (anchor) document.body.insertBefore(t.content.firstElementChild, anchor);
    else document.body.appendChild(t.content.firstElementChild);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject); else inject();
})();
