/* =========================================================
   Weavonix Textile — shared layout (header + footer)

   EDIT THE MENU AND FOOTER IN THIS FILE ONLY.
   Every page loads it with:
       <script src="js/layout.js"></script>      (first thing in <body>)
       <div data-layout="footer"></div>          (where the footer goes)

   Login / Register pages use:
       <script src="js/layout.js" data-layout="auth"></script>
   which inserts only the logo.

   This is a plain script on purpose: no fetch() and no ES modules,
   because browsers block both when a page is opened directly from
   your computer (file://). This works both offline and online.
   ========================================================= */
(function () {
  'use strict';

  var script = document.currentScript;
  var mode = (script && script.getAttribute('data-layout')) || 'full';

  /* ---------- Logo (keeps the original lettering) ---------- */
  var LOGO = `
    <a class="logo" href="index.html" aria-label="Weavonix Textile – Home">
      <span aria-hidden="true">Wea<span class="logo__accent">v</span>oni<span class="logo__accent">x</span><br><span class="logo__sub">Tex<span class="logo__accent">T</span>ile <span class="logo__est">es<span class="logo__t">T</span></span></span></span>
    </a>`;

  /* ---------- Header & main menu ---------- */
  var HEADER = `
    <a class="skip-link" href="#main">Skip to main content</a>
    <header class="site-header">
      <div class="site-header__bar">
        ${LOGO}
        <a class="header-cart" href="cart.html" data-cart-label aria-label="Cart">Cart <span class="count" data-cart-count hidden>0</span></a>
        <button type="button" class="nav-toggle" aria-expanded="false" aria-controls="site-nav">Menu</button>

        <nav class="site-nav" id="site-nav" aria-label="Main">
          <ul class="nav-list">
            <li class="has-mega">
              <a href="Products.html">Products</a>
              <div class="mega">
                <ul class="mega__col">
                  <li><a href="bath.html"><strong>Bath</strong><span>Bath Towels, Mats, Robes &amp; Shower Curtains</span></a></li>
                  <li><a href="category.html?c=bed"><strong>Bed</strong><span>Sheets, Blankets, Comforters, Pillows &amp; Mattresses</span></a></li>
                  <li><a href="category.html?c=incontinence-care"><strong>Incontinence Care</strong><span>Underpads &amp; Diapers</span></a></li>
                  <li><a href="category.html?c=laundry-cleaning"><strong>Laundry &amp; Cleaning Supplies</strong><span>Microfiber Products &amp; Hamper Bags</span></a></li>
                  <li><a href="category.html?c=linen-management"><strong>Linen Management</strong><span>Linen &amp; Laundry Management Tools</span></a></li>
                  <li><a class="mega__btn" href="Products.html">View All Products</a></li>
                </ul>
                <ul class="mega__col">
                  <li><a href="category.html?c=patient-apparel"><strong>Patient Apparel</strong><span>Patient Gowns, Robes, Pajamas &amp; Bibs</span></a></li>
                  <li><a href="category.html?c=pediatric-care"><strong>Pediatric Care</strong><span>Pediatric Apparel &amp; Linen</span></a></li>
                  <li><a href="category.html?c=privacy-curtains"><strong>Privacy Curtains</strong><span>Reusable, Disposable &amp; Track</span></a></li>
                  <li><a href="category.html?c=staff-apparel"><strong>Staff Apparel</strong><span>Scrubs, Lab Coats &amp; Protective Apparel</span></a></li>
                  <li><a href="category.html?c=surgical"><strong>Surgical</strong><span>Reusable Surgical Gowns, Wrappers, Drapes, Covers &amp; Towels</span></a></li>
                  <li><a href="category.html?c=window-treatments"><strong>Window Treatments &amp; Decor</strong><span>Window Treatments, Solar Shades, Wallcoverings &amp; More</span></a></li>
                </ul>
                <ul class="mega__col mega__col--aside">
                  <li class="mega__heading">Browse by Usage</li>
                  <li><a href="Markets.html#healthcare">Linens for Hospitals</a></li>
                  <li><a href="Markets.html#healthcare">Linens for Healthcare</a></li>
                  <li><a href="Markets.html#education">Interior Solutions for Education</a></li>
                  <li><a href="category.html?c=staff-apparel">Staff Apparel Uniform Program</a></li>
                </ul>
              </div>
            </li>
            <li class="has-mega">
              <a href="Markets.html">Markets</a>
              <div class="mega">
                <ul class="mega__col">
                  <li><a href="architects-designers.html"><strong>Architects &amp; Designers</strong></a></li>
                  <li><a href="Markets.html#education"><strong>Education</strong></a></li>
                  <li><a href="Markets.html#government"><strong>Government</strong></a></li>
                  <li><a href="Markets.html#group-purchasing"><strong>Group Purchasing Organizations</strong></a></li>
                </ul>
                <ul class="mega__col">
                  <li><a href="Markets.html#healthcare"><strong>Healthcare</strong></a></li>
                  <li><a href="Markets.html#hospitality"><strong>Hospitality &amp; Hotels</strong></a></li>
                  <li><a href="Markets.html#laundries"><strong>Laundries</strong></a></li>
                  <li><a href="Markets.html#vacation-rentals"><strong>Vacation Rentals</strong></a></li>
                </ul>
                <ul class="mega__col mega__col--aside">
                  <li class="mega__heading">Blog Article</li>
                  <li><a href="blog.html#hotel-trends">6 Trends and Tips to Help Hotels Succeed in 2025</a></li>
                </ul>
              </div>
            </li>
            <li class="has-mega">
              <a href="Resources.html">Resources</a>
              <div class="mega">
                <ul class="mega__col">
                  <li><a href="blog.html"><strong>Our Perspective</strong><span>Check out our blog for laundry tips, industry trends, product innovation, and more</span></a></li>
                  <li><a href="Resources.html#faqs"><strong>FAQs</strong><span>Get answers to our Frequently Asked Questions</span></a></li>
                  <li><a href="Resources.html#why-weavonix"><strong>Why Weavonix Textile?</strong><span>Discover the top 5 reasons why our customers choose us</span></a></li>
                </ul>
                <ul class="mega__col">
                  <li><a href="Resources.html#how-to-purchase"><strong>How to Purchase</strong><span>Find out how to purchase from Weavonix Textile</span></a></li>
                  <li><a href="learnmore.html"><strong>Sustainability at Weavonix Textile</strong><span>Our approach to sustainability and good corporate citizenship</span></a></li>
                  <li><a href="Resources.html#innovation"><strong>Innovation at Weavonix Textile</strong><span>Our commitment to innovation in products and technology</span></a></li>
                </ul>
                <ul class="mega__col mega__col--aside">
                  <li class="mega__heading">Blog Article</li>
                  <li><a href="blog.html#pre-washed-savings">Save Time and Money with Pre-Washed Cloths, Sheets &amp; Towels</a></li>
                  <li><a href="Markets.html#education">Interior Solutions for Education</a></li>
                  <li><a href="category.html?c=staff-apparel">Staff Apparel Uniform Program</a></li>
                </ul>
              </div>
            </li>
            <li><a href="Products.html">Shop Retail</a></li>
          </ul>
          <ul class="nav-utility">
            <li><a href="index.html">Home</a></li>
            <li><a href="gallery.html">Fabric Gallery</a></li>
            <li><a href="about.html">About Us</a></li>
            <li><a href="contact.html">Contact</a></li>
            <li><a href="wishlist.html">Wishlist <span class="count" data-wishlist-count hidden>0</span></a></li>
            <li><a href="cart.html" data-cart-label>Cart <span class="count" data-cart-count hidden>0</span></a></li>
            <li><a href="signin.html">Login</a></li>
            <li><a href="signup.html">Register</a></li>
          </ul>
        </nav>
      </div>
    </header>`;

  /* ---------- Footer ---------- */
  var FOOTER = `
    <footer class="site-footer">
      <div class="container footer-grid">
        <section>
          <h2>Our Mission</h2>
          <p>Our mission is to provide the best quality fabrics to our customers. We are committed to delivering the finest materials that are soft, durable, and stylish. Our collection includes a wide range of cotton fabrics that are perfect for creating beautiful garments, home decor, and quilts. We are dedicated to helping you find the perfect fabric for your project. Shop with us today and experience the difference!</p>
        </section>
        <nav aria-label="Footer">
          <h2>Explore</h2>
          <ul class="footer-links">
            <li><a href="index.html">Home</a></li>
            <li><a href="Products.html">Products</a></li>
            <li><a href="gallery.html">Fabric Gallery</a></li>
            <li><a href="about.html">About Us</a></li>
            <li><a href="Markets.html">Markets</a></li>
            <li><a href="Resources.html">Resources</a></li>
            <li><a href="blog.html">Blog</a></li>
            <li><a href="learnmore.html">Sustainability</a></li>
            <li><a href="contact.html">Contact</a></li>
            <li><a href="cart.html">Cart</a></li>
            <li><a href="wishlist.html">Wishlist</a></li>
            <li><a href="dashboard.html">Store dashboard</a></li>
          </ul>
        </nav>
        <section>
          <h2>Contact</h2>
          <ul class="footer-links">
            <li><a href="https://wa.me/237621386380">WhatsApp: +237 621 386 380</a></li>
            <li><a href="mailto:nestybrown80@gmail.com">weavonixtextile@gmail.com</a></li>
            <li>Molyko, Buea, South West Region, Cameroon</li>
            <li>Open every day</li>
          </ul>
        </section>
      </div>
      <p class="footer-bottom">&copy; ${new Date().getFullYear()} Weavonix Textile</p>
    </footer>`;

  /* ---------- Missing photos -> visible placeholder ----------
     Give an <img> a data-placeholder="..." text. If the image file is
     missing, a labelled placeholder box is shown instead. As soon as
     you save the photo under that file name, it appears by itself. */
  document.addEventListener('error', function (event) {
    var img = event.target;
    if (!img || img.tagName !== 'IMG' || !img.hasAttribute('data-placeholder')) return;
    var box = document.createElement('div');
    box.className = 'ph-box';
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', img.getAttribute('data-placeholder'));
    box.textContent = '[' + img.getAttribute('data-placeholder') + ']';
    img.replaceWith(box);
  }, true); // "true" catches image errors, which don't bubble

  /* ---------- Insert the header (or only the logo) ---------- */
  if (mode === 'auth') {
    script.insertAdjacentHTML('beforebegin', LOGO);
    return;
  }
  script.insertAdjacentHTML('beforebegin', HEADER);

  /* ---------- Mobile menu button ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  }

  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });

  // Close the menu after choosing a link (needed for same-page #links)
  nav.addEventListener('click', function (event) {
    if (event.target.closest('a')) setMenu(false);
  });

  /* ---------- Highlight the current page in the menus ---------- */
  function markCurrentPage(root) {
    var here = decodeURIComponent(location.pathname.split('/').pop() || 'index.html').toLowerCase();
    root.querySelectorAll('a[href]').forEach(function (link) {
      var href = link.getAttribute('href');
      if (href.indexOf('#') === -1 && href.toLowerCase() === here) {
        link.setAttribute('aria-current', 'page');
      }
    });
  }
  markCurrentPage(nav);

  /* ---------- Insert the footer once the page has loaded ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    var slot = document.querySelector('[data-layout="footer"]');
    if (slot) {
      slot.outerHTML = FOOTER;
    } else {
      document.body.insertAdjacentHTML('beforeend', FOOTER);
    }
    markCurrentPage(document.querySelector('.site-footer'));
    revealOnScroll();
  });

  /* ---------- Gentle "rise into view" for cards and photos ----------
     Skipped when the visitor's device asks for reduced motion. */
  function revealOnScroll() {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var items = document.querySelectorAll(
      'main .tile, main .card, main .split, main .blog-card, main .anchor-list li, main .gallery img'
    );
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    items.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.setProperty('--reveal-delay', (i % 4) * 70 + 'ms'); // small stagger per row
      observer.observe(el);
    });
  }
})();
