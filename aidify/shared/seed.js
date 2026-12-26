// AIDIFY demo catalogue seeder.
// Runs once per browser: if no products exist yet, it adds a small published demo
// catalogue so shopping pages are never empty. Sellers' own products are never touched,
// and once seeded (or if the user clears demo items) it will not re-seed.
(function(){
  var KEY = 'aidify.products';
  var FLAG = 'aidify.demoSeeded';
  try{
    if (localStorage.getItem(FLAG)) return;
    var existing = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (Array.isArray(existing) && existing.length) { localStorage.setItem(FLAG, '1'); return; }
  }catch(e){ return; }

  // Simple illustrated SVG thumbnails (no external image dependencies).
  function art(emoji, c1, c2){
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="300" fill="url(#g)"/>' +
      '<circle cx="320" cy="60" r="90" fill="#fff" opacity=".12"/><circle cx="60" cy="260" r="70" fill="#fff" opacity=".10"/>' +
      '<text x="200" y="180" font-size="120" text-anchor="middle" font-family="Segoe UI Emoji,Apple Color Emoji,Noto Color Emoji,sans-serif">' + emoji + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  var now = Date.now();
  var day = 86400000;
  var items = [
    ['Wireless Noise-Cancelling Headphones', 129.99, 179.99, 'Electronics', '🎧', '#3797a4', '#1e5f6b', 'Over-ear headphones with 30-hour battery, adaptive noise cancelling and voice-assistant support. Tactile controls for easy, sight-free use.', 4.8],
    ['Smart Speaker with Voice Control', 59.99, 79.99, 'Electronics', '🔊', '#6366f1', '#3730a3', 'Hands-free speaker that reads the news, sets reminders and controls your smart home — ideal for low-vision users.', 4.6],
    ['Large-Button Smartphone Stand', 24.50, 0, 'Electronics', '📱', '#0ea5e9', '#0369a1', 'Adjustable, weighted stand that keeps your phone steady at eye level for video calls and reading.', 4.4],
    ['Ergonomic Wireless Mouse', 34.99, 44.99, 'Electronics', '🖱️', '#14b8a6', '#0f766e', 'Vertical design reduces wrist strain. Silent clicks, 18-month battery life.', 4.5],
    ['Organic Cotton Everyday Tee', 19.99, 0, 'Clothing', '👕', '#f59e0b', '#b45309', 'Soft, tag-free organic cotton tee with flat seams — gentle on sensitive skin.', 4.7],
    ['Adaptive Zip Hoodie', 49.99, 64.99, 'Clothing', '🧥', '#ef4444', '#991b1b', 'Magnetic zipper closure for one-handed dressing. Brushed fleece interior.', 4.9],
    ['Easy-Lace Running Sneakers', 79.00, 99.00, 'Clothing', '👟', '#8b5cf6', '#5b21b6', 'Slip-on sneakers with elastic laces and a wide heel loop. Cushioned, breathable mesh.', 4.6],
    ['Classic Leather Watch', 89.00, 0, 'Accessories', '⌚', '#64748b', '#334155', 'High-contrast dial with large numerals and a comfortable, easy-buckle strap.', 4.5],
    ['Everyday Canvas Backpack', 42.00, 55.00, 'Accessories', '🎒', '#22c55e', '#15803d', 'Lightweight backpack with padded laptop sleeve and large, easy-grip zipper pulls.', 4.7],
    ['Polarized Sunglasses', 29.99, 0, 'Accessories', '🕶️', '#f97316', '#c2410c', 'UV400 polarized lenses reduce glare for clearer, more comfortable vision outdoors.', 4.3],
    ['Ceramic Pour-Over Coffee Set', 38.00, 0, 'Home & Living', '☕', '#a16207', '#713f12', 'Dripper, carafe and two mugs with wide, easy-hold handles.', 4.8],
    ['Dimmable LED Desk Lamp', 45.99, 59.99, 'Home & Living', '💡', '#eab308', '#a16207', 'Five colour temperatures and stepless dimming. Touch controls with tactile markers.', 4.6],
    ['Fragrance-Free Skincare Set', 32.00, 40.00, 'Beauty', '🧴', '#ec4899', '#9d174d', 'Gentle cleanser, serum and moisturiser for sensitive skin. Pump bottles with Braille labels.', 4.7],
    ['Easy-Grip Hair Brush', 14.99, 0, 'Beauty', '🪮', '#d946ef', '#86198f', 'Wide, cushioned handle for a secure grip with limited hand strength.', 4.4],
    ['Non-Slip Yoga Mat', 27.50, 34.99, 'Sports', '🧘', '#10b981', '#047857', 'Extra-thick 8 mm mat with high-contrast alignment lines and a carry strap.', 4.6],
    ['Adjustable Resistance Bands', 21.99, 0, 'Sports', '🏋️', '#3b82f6', '#1d4ed8', 'Set of five colour-coded bands with padded handles — seated or standing workouts.', 4.5],
    ['Large-Print Classic Novels Box Set', 39.99, 49.99, 'Books', '📚', '#78716c', '#44403c', 'Five timeless classics in 18-point large print on cream, low-glare paper.', 4.9],
    ['Audiobook Gift Card', 25.00, 0, 'Books', '🎙️', '#0d9488', '#115e59', 'Three months of unlimited audiobooks — perfect for listeners on the go.', 4.8]
  ];

  var products = items.map(function(it, i){
    return {
      id: 'demo-' + (i + 1),
      title: it[0], price: it[1], priceCompare: it[2] || undefined,
      category: it[3], brand: 'AIDIFY Select', condition: 'new', sku: 'AID-' + (1001 + i),
      stock: 25 + i * 3, trackInv: true, tags: [it[3].toLowerCase(), 'accessible'],
      images: [art(it[4], it[5], it[6])],
      description: it[7], specs: [], rating: it[8],
      status: 'published', demo: true,
      createdAt: now - i * day
    };
  });

  try{
    localStorage.setItem(KEY, JSON.stringify(products));
    localStorage.setItem(FLAG, '1');
  }catch(e){}
})();
