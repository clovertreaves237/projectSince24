// AIDIFY Home Page JavaScript (live data integrated)
// Import centralized accessibility manager (if present)
const ACCESSIBILITY_MANAGER = window.AIDIFY_ACCESSIBILITY;

document.addEventListener('DOMContentLoaded', function() {
  initializePage();
  loadProducts(); // now loads Featured (likes) + New Arrivals from live data
  setupEventListeners(); // Existing function call
  setupAccessibility();
  setupAccessibilityWidget();
});

// ===== Helpers for live data =====
function lsGet(key, def){ try{ return JSON.parse(localStorage.getItem(key)) ?? def; }catch{ return def; } }
function getLiveProducts(){ return (lsGet('aidify.products', [])||[]).filter(p=>p && p.status==='published'); }
function getLikes(){ return lsGet('aidify.likes', [])||[]; }
function getCart(){ return lsGet('aidify.cart', [])||[]; }
function setCart(c){ localStorage.setItem('aidify.cart', JSON.stringify(c)); if (window.AIDIFY_CART) window.AIDIFY_CART.sync(); }
function getWishlistLS(){ return lsGet('aidify.wishlist', [])||[]; }
function setWishlistLS(a){ localStorage.setItem('aidify.wishlist', JSON.stringify(a)); document.dispatchEvent(new Event('aidify:wishlist')); }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m])); }
function fmt(n){ return new Intl.NumberFormat(undefined,{style:'currency',currency:'USD'}).format(Number(n||0)); }

// ===== Initialize page components =====
function initializePage() {
  setupStickyNav();
  loadUserPreferences();
  initAnimations();
  initHeroProductsCarousel();
}

// ===== Sticky Navigation (supports product navbar classes) =====
function setupStickyNav() {
  const navbarA = document.querySelector('.navbar');
  const navbarB = document.querySelector('.nav-container');
  const mobileBtn = document.querySelector('.mobile-menu-button');
  const menu = document.querySelector('.nav-menu');

  window.addEventListener('scroll', () => {
    if (navbarA){
      if (window.scrollY > 100) navbarA.classList.add('sticky'); else navbarA.classList.remove('sticky');
    }
    if (navbarB){
      if (window.scrollY > 10) navbarB.classList.add('is-sticky'); else navbarB.classList.remove('is-sticky');
    }
  });

  if (mobileBtn && menu){ mobileBtn.addEventListener('click', ()=> menu.classList.toggle('open')); }

  // Close menu when clicking on links
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => { if(menu) menu.classList.remove('open'); });
  });
}

// ===== Load products into grids =====
function loadProducts() {
  loadTopProducts();      // Featured from likes
  loadNewArrivals();      // New arrivals from createdAt
  loadRecommendations();  // Basic recommendations (from live + sample fallback)
}

function productToCardModel(p){
  return {
    id: p.id,
    name: p.title || p.name || 'Untitled',
    price: Number(p.price||0),
    oldPrice: p.priceCompare ? Number(p.priceCompare) : undefined,
    image: (p.images && p.images[0]) || p.image || '',
    category: p.category || '',
    rating: p.rating || 4.5, // fallback rating
    description: p.description || ''
  };
}

function loadTopProducts() {
  const grid = document.getElementById('topProductsGrid');
  if (!grid) return;
  const live = getLiveProducts();
  const likes = getLikes();
  const likedItems = likes
    .map(id => live.find(p=> String(p.id)===String(id)))
    .filter(Boolean)
    .map(productToCardModel);

  let featuredList = likedItems;
  if (!featuredList.length){
    featuredList = live.slice().sort((a,b)=>(Number(b.rating)||0)-(Number(a.rating)||0)).slice(0,6).map(productToCardModel);
  }
  grid.innerHTML = featuredList.length ? featuredList.map(createProductCard).join('') : emptyGrid();
}

function loadNewArrivals() {
  const grid = document.getElementById('newArrivalsGrid');
  if (!grid) return;
  const live = getLiveProducts();
  const arrivals = live.slice().sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)).slice(0,8).map(productToCardModel);
  grid.innerHTML = arrivals.length ? arrivals.map(createProductCard).join('') : emptyGrid();
}

function loadRecommendations() {
  const grid = document.getElementById('recommendationsGrid');
  if (!grid) return;
  const live = getLiveProducts().map(productToCardModel);
  // Fallback sample (legacy) if no live products
  let recommendations = live.length ? live : (sampleProducts||[]);
  // Sort by price descending as a simple stand-in for popularity
  recommendations = recommendations.slice().sort((a,b)=> (b.rating||0) - (a.rating||0)).slice(0,4);
  grid.innerHTML = recommendations.length ? recommendations.map(createProductCard).join('') : emptyGrid();
}

function emptyGrid(){ return '<div class="empty-state" style="grid-column:1/-1"><div class="empty-state__icon" aria-hidden="true">🛍️</div><h2>No products yet</h2><p>When sellers publish products they will show up here.</p><a class="btn-primary-link" href="setupstore.html">Open your store</a></div>'; }

// ===== Card render =====
function createProductCard(product) {
  const hasDiscount = product.oldPrice && Number(product.oldPrice) > Number(product.price);
  const oldPrice = hasDiscount ? `<span class="old-price" style="text-decoration: line-through; color: var(--muted); margin-left: 8px; font-weight:500; font-size:.9rem;">${fmt(product.oldPrice)}</span>` : '';
  const saleTag = hasDiscount ? `<span class="sale-tag">-${Math.round((1 - product.price / product.oldPrice) * 100)}%</span>` : '';
  const r = Number(product.rating||4.5);
  const ratingStars = '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));
  const id = esc(product.id);
  const name = esc(product.name);
  return `
        <div class="product-card" data-id="${id}" data-open="${id}" role="button" tabindex="0" aria-label="${name}, ${fmt(product.price)}. View details">
            ${saleTag}
            ${product.image?`<img src="${esc(product.image)}" alt="" class="product-image" loading="lazy">`:`<div class="product-image" style="display:flex;align-items:center;justify-content:center;color:var(--muted)"><i class="fas fa-image"></i></div>`}
            <h3 class="product-title">${name}</h3>
            <div class="product-price">${fmt(product.price)}${oldPrice}</div>
            <div class="product-rating" aria-label="Rated ${r} out of 5"><span aria-hidden="true">${ratingStars}</span> <span style="color:var(--muted)">${r.toFixed(1)}</span></div>
            <div class="product-actions">
                <button class="add-to-cart" data-cart="${id}" aria-label="Add ${name} to cart">Add to Cart</button>
                <button class="wishlist-btn" data-wish="${id}" aria-label="Add ${name} to wishlist">♡</button>
            </div>
        </div>
    `;
}

// One delegated handler for every product grid on the page (mouse + keyboard)
function bindProductGrids(){
  const handle = (e)=>{
    const cartBtn = e.target.closest('[data-cart]');
    if (cartBtn){ e.stopPropagation(); addToCart(cartBtn.getAttribute('data-cart')); return true; }
    const wishBtn = e.target.closest('[data-wish]');
    if (wishBtn){ e.stopPropagation(); addToWishlist(wishBtn.getAttribute('data-wish')); wishBtn.textContent = '♥'; return true; }
    const card = e.target.closest('[data-open]');
    if (card){ trackUserAction('view', card.getAttribute('data-open')); showProductDetails(card.getAttribute('data-open')); return true; }
    return false;
  };
  ['topProductsGrid','newArrivalsGrid','recommendationsGrid'].forEach(gid=>{
    const g = document.getElementById(gid); if(!g) return;
    g.addEventListener('click', handle);
    g.addEventListener('keydown', (e)=>{ if ((e.key==='Enter' || e.key===' ') && e.target.matches('[data-open]')){ e.preventDefault(); handle(e); } });
  });
}

// ===== Modal details (supports live products) =====
function findAnyProductById(productId){
  const live = getLiveProducts();
  let p = live.find(x=> String(x.id)===String(productId));
  if (p) return productToCardModel(p);
  const all = [...(sampleProducts||[]), ...(newArrivals||[])];
  return all.find(x=> String(x.id)===String(productId));
}

function showProductDetails(productId) {
  const product = findAnyProductById(productId);
  if (!product) return;
  const modal = document.getElementById('productModal');
  const modalBody = document.getElementById('modalBody');
  const oldPrice = (product.oldPrice && Number(product.oldPrice) > Number(product.price)) ? `
        <span style="text-decoration: line-through; color: var(--muted); margin-left: 10px; font-size:1rem;">${fmt(product.oldPrice)}</span>` : '';
  const features = product.features ? `
        <div class="product-features"><h4>Features:</h4><ul>${product.features.map(feature => `<li>${feature}</li>`).join('')}</ul></div>` : '';

  modalBody.innerHTML = `
        <div class="product-details">
            ${product.image?`<img src="${esc(product.image)}" alt="${esc(product.name)}" style="width: 100%; border-radius: 12px; margin-bottom: 20px; aspect-ratio:4/3; object-fit:cover;">`:''}
            <h2 id="modalTitle">${esc(product.name)}</h2>
            <div style="font-size: 1.5rem; font-weight: bold; color: var(--primary); margin: 10px 0;">
                ${fmt(product.price)}${oldPrice}
            </div>
            <div style="color: var(--warning, #f59e0b); margin: 10px 0;">
                ${'★'.repeat(Math.floor(product.rating||4))}${'☆'.repeat(5 - Math.floor(product.rating||4))} (${product.rating||4.5})
            </div>
            <p>${esc(product.description||'')}</p>
            ${features}
            <div style="margin-top: 20px;">
                <button class="add-to-cart" style="padding: 14px 24px;" data-modal-cart="${esc(product.id)}">Add to Cart</button>
                <button class="wishlist-btn" style="padding: 14px 24px; margin-left: 10px;" data-modal-wish="${esc(product.id)}">Add to Wishlist</button>
                <a href="Product.html" data-modal-more="${esc(product.id)}" style="margin-left:12px; color:var(--primary); font-weight:600;">Full details →</a>
            </div>
        </div>`;
  modal.classList.add('show');
  modal.setAttribute('role','dialog'); modal.setAttribute('aria-modal','true'); modal.setAttribute('aria-labelledby','modalTitle');
  window._aidifyLastFocus = document.activeElement;
  (document.getElementById('closeModal') || modalBody.querySelector('button'))?.focus();
}

function closeModal() { const modal = document.getElementById('productModal'); if (modal) modal.classList.remove('show'); if (window._aidifyLastFocus && window._aidifyLastFocus.focus) window._aidifyLastFocus.focus(); }

// ===== Cart and Wishlist (localStorage integration) =====
function addToCart(productId) {
  const live = getLiveProducts();
  const p = live.find(x=> String(x.id)===String(productId));
  if (!p){ showToast('Item not available.'); return; }
  const cart = getCart();
  const ex = cart.find(i=> String(i.id)===String(p.id));
  if (ex) ex.qty = (Number(ex.qty)||1) + 1; else cart.push({ id:p.id, qty:1, price:p.price, title:p.title });
  setCart(cart);
  showToast(`Added ${p.title} to cart!`);
}

function addToWishlist(productId) {
  const list = getWishlistLS();
  const idx = list.indexOf(productId);
  if (idx<0) list.push(productId);
  setWishlistLS(list);
  showToast('Added to wishlist!');
}

// ===== Toast notifications =====
function showToast(message) {
  if (window.AIDIFY_UI) { window.AIDIFY_UI.toast(message, 'success'); return; }
  const toast = document.createElement('div');
  toast.style.cssText = `position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); background: var(--primary); color: white; padding: 12px 20px; border-radius: 8px; box-shadow: var(--shadow); z-index: 10000; animation: slideUp 0.3s ease;`;
  toast.textContent = message; document.body.appendChild(toast); setTimeout(() => toast.remove(), 3000);
}

// ===== Accessibility settings =====
function setupAccessibility() {
  const preferences = getUserPreferences();
  if (preferences.highContrast) document.body.classList.add('high-contrast');
  if (preferences.largeText) document.body.classList.add('large-text');
  if (window.AIDIFY_ACCESSIBILITY && window.AIDIFY_ACCESSIBILITY.applyAccessibility){ window.AIDIFY_ACCESSIBILITY.applyAccessibility(); }
}

function getUserPreferences() {
  return JSON.parse(localStorage.getItem('aidify_user_preferences')) || { location: navigator.language || 'en-US', browsingHistory: [], cartItems: [], wishlist: [] };
}
function saveUserPreferences(preferences) { localStorage.setItem('aidify_user_preferences', JSON.stringify(preferences)); }
function trackUserAction(action, productId) {
  const preferences = getUserPreferences();
  if (action === 'view') preferences.browsingHistory.push({ productId, timestamp: Date.now() });
  else if (action === 'add_to_cart') preferences.cartItems.push(productId);
  else if (action === 'add_to_wishlist') preferences.wishlist.push(productId);
  preferences.browsingHistory = preferences.browsingHistory.slice(-50);
  preferences.cartItems = preferences.cartItems.slice(-20);
  preferences.wishlist = preferences.wishlist.slice(-20);
  saveUserPreferences(preferences);
}
function loadUserPreferences() {
  const preferences = getUserPreferences();
  if (preferences.highContrast) document.body.classList.add('high-contrast');
  if (preferences.largeText) document.body.classList.add('large-text');
}

// ===== Accessibility Widget Logic =====
function setupAccessibilityWidget() {
  const widgetBtn = document.querySelector('.accessibility-toggle');
  const panel = document.getElementById('accessibilityPanel');
  if (!widgetBtn || !panel) return;
  widgetBtn.addEventListener('click', (e) => { e.stopPropagation(); const isHidden = panel.hidden; panel.hidden = !isHidden; panel.classList.toggle('show', !isHidden); });
  document.addEventListener('click', (e) => { if (!panel.hidden && !panel.contains(e.target) && e.target !== widgetBtn) { panel.hidden = true; panel.classList.remove('show'); } });
  const syncSettings = () => { if(!window.AIDIFY_ACCESSIBILITY) return; const s = window.AIDIFY_ACCESSIBILITY.getSettings(); document.getElementById('highContrast').checked = s.contrast === 'high'; document.getElementById('largeText').checked = s.fontScale > 100; document.getElementById('reduceMotion').checked = s.reducedMotion; document.getElementById('darkMode').checked = s.theme === 'dark'; };
  syncSettings();
  document.getElementById('highContrast')?.addEventListener('change', function(){ window.AIDIFY_ACCESSIBILITY.updateSetting('contrast', this.checked ? 'high' : 'normal'); syncSettings(); });
  document.getElementById('largeText')?.addEventListener('change', function(){ window.AIDIFY_ACCESSIBILITY.updateSetting('fontScale', this.checked ? 125 : 100); syncSettings(); });
  document.getElementById('reduceMotion')?.addEventListener('change', function(){ window.AIDIFY_ACCESSIBILITY.updateSetting('reducedMotion', this.checked); syncSettings(); });
  document.getElementById('darkMode')?.addEventListener('change', function(){ window.AIDIFY_ACCESSIBILITY.updateSetting('theme', this.checked ? 'dark' : 'light'); syncSettings(); });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape' && !panel.hidden){ panel.hidden=true; panel.classList.remove('show'); } });
  panel.addEventListener('click', (e)=> e.stopPropagation());
}

function updateUserPreference(key, value) { const preferences = getUserPreferences(); preferences[key] = value; saveUserPreferences(preferences); }

// ===== Navigation helpers =====
function navigateTo(page) { window.location.href = page; }
function startShopping() { document.querySelector('.top-products')?.scrollIntoView({ behavior: 'smooth' }); }
function exploreFeatures() { document.querySelector('.quick-access')?.scrollIntoView({ behavior: 'smooth' }); }

function setupEventListeners() {
  document.getElementById('closeModal')?.addEventListener('click', closeModal);
  bindProductGrids();
  document.getElementById('modalBody')?.addEventListener('click', (e)=>{
    const c = e.target.closest('[data-modal-cart]'); if (c){ addToCart(c.getAttribute('data-modal-cart')); return; }
    const w = e.target.closest('[data-modal-wish]'); if (w){ addToWishlist(w.getAttribute('data-modal-wish')); return; }
    const m = e.target.closest('[data-modal-more]'); if (m){ localStorage.setItem('aidify.lastSelectedProduct', m.getAttribute('data-modal-more')); }
  });
  document.addEventListener('keydown', (e)=>{ if (e.key==='Escape' && document.getElementById('productModal')?.classList.contains('show')) closeModal(); });
  document.getElementById('productModal')?.addEventListener('click', function(e){ if (e.target === this) closeModal(); });
  document.getElementById('newsletterForm')?.addEventListener('submit', function(e){ e.preventDefault(); const email = document.getElementById('newsletterEmail').value; if (email) { showToast('Thanks for subscribing to our newsletter!'); this.reset(); } });
  document.querySelectorAll('.product-card').forEach(card => { card.addEventListener('mouseenter', function() { const productId = this.dataset.id; trackUserAction('view', productId); }); });
}

// ===== Animations =====
function initAnimations() {
  // Gentle reveal for sections below the fold only. Skipped when the user prefers reduced motion,
  // and every section is shown once it enters the viewport (then no longer observed).
  const reduce = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || localStorage.getItem('reduceMotion') === 'true';
  if (reduce || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.style.opacity = '1'; entry.target.style.transform = 'none';
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -40px 0px' });
  const fold = window.innerHeight;
  document.querySelectorAll('main section, body > section').forEach(section => {
    if (section.getBoundingClientRect().top < fold) return; // already visible: never hide it
    section.style.opacity = '0'; section.style.transform = 'translateY(16px)';
    section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(section);
  });
}

// ===== Hero Products Carousel (3 animated, clickable, reshuffle each loop) =====
function initHeroProductsCarousel(){
  const container = document.querySelector('.hero-visual .floating-elements');
  if (!container) return;
  injectHeroCarouselStyles();

  function numericId(x){ const n=Number(x); return isNaN(n)? null : n; }
  function pickProducts(){
    const live = getLiveProducts();
    let pool = live.filter(p=>{ const n=numericId(p.id); return n!==null && n>=21 && n<=400; });
    if (pool.length<3) pool = live.slice();
    // shuffle and take 3
    const arr = pool.slice(); for(let i=arr.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; }
    return arr.slice(0,3).map(productToCardModel);
  }

  function render(){
    const items = pickProducts();
    container.innerHTML = '';
    items.forEach((p, idx)=>{
      const el = document.createElement('div');
      el.className = 'hero-float-item';
      el.style.setProperty('--i', String(idx));
      el.setAttribute('role','button');
      el.setAttribute('tabindex','0');
      el.setAttribute('aria-label', p.name);
      el.innerHTML = p.image 
        ? `<img src="${p.image}" alt="${p.name}"><div class="hero-caption">${p.name}</div>` 
        : `<div class="placeholder">${p.name}</div>`;
      el.addEventListener('click', ()=> showProductDetails(p.id));
      el.addEventListener('keydown', (e)=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); showProductDetails(p.id);} });
      container.appendChild(el);
    });
    // listen for animation loop on first item and reshuffle
    const first = container.querySelector('.hero-float-item');
    if (first){
      first.addEventListener('animationiteration', ()=>{
        // slight delay to avoid layout thrash
        setTimeout(render, 50);
      }, { once: true });
    }
  }

  render();
}

function injectHeroCarouselStyles(){
  if (document.getElementById('hero-carousel-styles')) return;
  const s = document.createElement('style'); s.id='hero-carousel-styles';
  s.textContent = `
    /* Keep hero visuals within a fixed band so they never overlap Featured Products */
    .hero-visual{ position:relative; height: 240px; max-height:240px; overflow:hidden; perspective: 900px; background: linear-gradient(180deg, transparent, rgba(0,0,0,.02)); }
    .hero-visual .floating-elements{ display:flex; gap:16px; align-items:center; justify-content:center; flex-wrap:nowrap; }

    .hero-float-item{ position:relative; border-radius:16px; overflow:hidden; box-shadow: 0 14px 32px rgba(0,0,0,.10); border:1px solid var(--border); cursor:pointer;
      animation: heroFloat 9s ease-in-out infinite alternate, heroTilt 8s ease-in-out infinite alternate;
      animation-delay: calc(var(--i) * .35s), calc(var(--i) * .5s);
      transform-origin:center; backdrop-filter: saturate(110%);
    }

    /* Varied sizes (constrained to the 240px band) */
    .hero-float-item:nth-child(1){ width: 300px; height: 180px; z-index:3; }
    .hero-float-item:nth-child(2){ width: 220px; height: 160px; z-index:2; }
    .hero-float-item:nth-child(3){ width: 220px; height: 200px; z-index:1; }

    .hero-float-item img{ width:100%; height:100%; object-fit:cover; display:block; transition: transform .45s ease; }
    .hero-float-item .hero-caption{ position:absolute; left:0; right:0; bottom:0; padding:8px 10px; color:#fff; font-weight:700; font-size:.9rem;
      background: linear-gradient(to top, rgba(0,0,0,.45), rgba(0,0,0,0)); text-shadow: 0 1px 2px rgba(0,0,0,.5); pointer-events:none; }

    .hero-float-item:hover{ transform: translateY(-4px) scale(1.02); box-shadow: 0 18px 40px rgba(0,0,0,.14); }
    .hero-float-item:hover img{ transform: scale(1.04); }
    .hero-float-item:focus{ outline:3px solid var(--accent); outline-offset:2px; }

    @keyframes heroFloat{ 0%{ transform: translate3d(0,0,0) rotateX(0deg); } 50%{ transform: translate3d(0,-6px,0) rotateX(2deg);} 100%{ transform: translate3d(0,0,0) rotateX(0deg);} }
    @keyframes heroTilt{ 0%{ transform: rotateZ(0deg);} 50%{ transform: rotateZ(1deg);} 100%{ transform: rotateZ(0deg);} }

    /* Responsive: keep visuals within band and no wrap overlap */
    @media (max-width: 1024px){
      .hero-visual{ height:220px; max-height:220px; }
      .hero-float-item:nth-child(1){ width: 40vw; height: 28vw; }
      .hero-float-item:nth-child(2){ width: 32vw; height: 24vw; }
      .hero-float-item:nth-child(3){ width: 32vw; height: 30vw; }
    }
    @media (max-width: 640px){
      .hero-visual{ height:200px; max-height:200px; }
      .hero-visual .floating-elements{ gap:10px; }
      .hero-float-item:nth-child(1){ width: 44vw; height: 30vw; }
      .hero-float-item:nth-child(2){ width: 36vw; height: 26vw; }
      .hero-float-item:nth-child(3){ width: 36vw; height: 32vw; }
    }
  `;
  document.head.appendChild(s);
}

// Legacy samples (kept as fallback only)
const sampleProducts = [];
const newArrivals = [];
