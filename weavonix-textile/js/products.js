/* =========================================================
   Weavonix Textile — PRODUCT LIST (edit products and prices here)

   Every product shown in the shop, cart, wishlist and checkout
   comes from this one list.

   HOW TO SET A PRICE
     price: 12500     -> shows "12 500 FCFA"
     price: null      -> shows "Price on request" (confirmed on WhatsApp)
   Write prices in FCFA as plain numbers: no spaces, dots or "FCFA".

   HOW TO ADD A PRODUCT
     Copy one { ... } block, give it a new unique id (lowercase, with
     dashes), and change the name, type, image and price.
     "category" must be one of the category ids at the bottom (e.g. 'bed').
   "type" is the filter button it appears under in the shop (e.g. 'Towels').

   EASIER: use the Store Dashboard (dashboard.html) to add or edit
   products, then press "Export products.js" and replace this file.

   Names, photos and specs below come from the existing site.
   PRICES ARE SAMPLE PRICES (set at the owner's request, Dec 2026).
   Replace them with real prices before taking real orders.
   ========================================================= */

window.WEAVONIX_PRODUCTS = [
  /* ---- Classic Cam Towel Collection (specs from the product page) ---- */
  {
    id: 'classic-cam-bath-24x50', category: 'bath',
    name: 'Classic Cam Bath Towel 24″ × 50″',
    type: 'Towels',
    image: 'img/campt.jpg',
    price: 4500,
    description: 'Classic towel with added durability and an affordable cost per use. Hard-working, traditional cam border design. Pre-laundered: clean, fresh and ready to use right out of the box.',
    details: { 'Size': '24″ × 50″', 'Case pack': '60', 'Weight': '10.5 LB/DZ', 'Color': 'White', 'Fabric': '86% Cotton / 14% Polyester' },
    page: 'capitolcollectiontowel.html'
  },
  {
    id: 'classic-cam-bath-25x54', category: 'bath',
    name: 'Classic Cam Bath Towel 25″ × 54″',
    type: 'Towels',
    image: 'img/campt.jpg',
    price: 5500,
    description: 'Classic towel with added durability and an affordable cost per use. Hard-working, traditional cam border design. Pre-laundered: clean, fresh and ready to use right out of the box.',
    details: { 'Size': '25″ × 54″', 'Case pack': '48', 'Weight': '13.5 LB/DZ', 'Color': 'White', 'Fabric': '86% Cotton / 14% Polyester' },
    page: 'capitolcollectiontowel.html'
  },
  {
    id: 'classic-cam-hand', category: 'bath',
    name: 'Classic Cam Hand Towel 16″ × 27″',
    type: 'Towels',
    image: 'img/campt.jpg',
    price: 2000,
    description: 'Classic towel with added durability and an affordable cost per use. Hard-working, traditional cam border design. Pre-laundered: clean, fresh and ready to use right out of the box.',
    details: { 'Size': '16″ × 27″', 'Case pack': '120', 'Weight': '3 LB/DZ', 'Color': 'White', 'Fabric': '86% Cotton / 14% Polyester' },
    page: 'capitolcollectiontowel.html'
  },
  {
    id: 'classic-cam-wash', category: 'bath',
    name: 'Classic Cam Wash Towel 12″ × 12″',
    type: 'Towels',
    image: 'img/campt.jpg',
    price: 800,
    description: 'Classic towel with added durability and an affordable cost per use. Hard-working, traditional cam border design. Pre-laundered: clean, fresh and ready to use right out of the box.',
    details: { 'Size': '12″ × 12″', 'Case pack': '300', 'Weight': '[to confirm]', 'Color': 'White', 'Fabric': '86% Cotton / 14% Polyester' },
    page: 'capitolcollectiontowel.html'
  },

  /* ---- Towels ---- */
  { id: 'capitol-luxury-towels', category: 'bath',     name: 'Capitol Collection Luxury Towels', type: 'Towels', image: 'img/capitol.jpg',     price: 9500 },
  { id: 'classic-dobby-towels', category: 'bath',      name: 'Classic Dobby Towel Collection',   type: 'Towels', image: 'img/dobby.jpg',       price: 6500 },
  { id: 'cam-border-towels', category: 'bath',         name: 'Cam Border Towels',                type: 'Towels', image: 'img/cam border.jpg',  price: 4000 },
  { id: 'five-cam-border-towels', category: 'bath',    name: '5-Cam Border Towels',              type: 'Towels', image: 'img/cam border.jpg',  price: 4500 },
  { id: 'blue-stripe-towels', category: 'bath',        name: 'Blue Stripe Towels',               type: 'Towels', image: 'img/blue strip.jpg',  price: 5000 },
  { id: 'cabana-stripe-pool-towels', category: 'bath', name: 'Cabana Stripe Pool Towels',        type: 'Towels', image: 'img/cabana.jpg',      price: 7500 },
  { id: 'classic-pool-towel', category: 'bath',        name: 'Classic Pool Towel',               type: 'Towels', image: 'img/pooltowel.jpg',   price: 6000 },
  { id: 'fitness-towels', category: 'bath',            name: 'Fitness Towels',                   type: 'Towels', image: 'img/fitness.jpg',     price: 3000 },
  { id: 'checkerboard-washcloth', category: 'bath',    name: 'Checkerboard Washcloth',           type: 'Towels', image: 'img/chucjer.jpg',     price: 1000 },

  /* ---- Bath rugs & mats ---- */
  { id: 'artesano-cotton-bath-rugs', category: 'bath',   name: 'Artesano Cotton Bath Rugs',        type: 'Bath Rugs & Mats', image: 'img/artesano bath rug.jpg',        price: 8500 },
  { id: 'artesano-slip-resistant-rug', category: 'bath', name: 'Artesano Slip Resistant Bath Rug', type: 'Bath Rugs & Mats', image: 'img/artesano slip resistant.jpg', price: 10000 },

  /* ---- Robes ---- */
  { id: 'balley-bathrobes', category: 'bath', name: 'Balley Bathrobes',  type: 'Robes', image: 'img/balley.jpg',        price: 15000 },
  { id: 'billy-bathrobes', category: 'bath',  name: 'Billy Bathrobes',   type: 'Robes', image: 'img/billy.jpg',         price: 13500 },
  { id: 'cotton-robes', category: 'bath',     name: '100% Cotton Robes', type: 'Robes', image: 'img/curtain robes.jpg', price: 18000 },

  /* ---- Shower curtains ---- */
  { id: 'shower-curtains', category: 'bath', name: 'Shower Curtains', type: 'Shower Curtains', image: 'img/shower curtain.jpg', price: 7000 }
];

/* Filter buttons in the shop, in this order */
window.WEAVONIX_TYPES = ['Towels', 'Bath Rugs & Mats', 'Robes', 'Shower Curtains'];

/* Site categories (used by category pages, the shop and the dashboard).
   "page" is an optional extra page with more information.
   "image" is shown at the top of the category page. */
window.WEAVONIX_CATEGORIES = [
  { id: 'bath',              name: 'Bath',                          blurb: 'Bath Towels, Mats, Robes & Shower Curtains',                 image: 'img/bath.jpg',     page: 'bath.html' },
  { id: 'bed',               name: 'Bed',                           blurb: 'Sheets, Blankets, Comforters, Pillows & Mattresses',          image: 'img/bed.jpg' },
  { id: 'incontinence-care', name: 'Incontinence Care',             blurb: 'Underpads & Diapers' },
  { id: 'laundry-cleaning',  name: 'Laundry & Cleaning Supplies',   blurb: 'Microfiber Products & Hamper Bags',                           image: 'img/laundry.jpg' },
  { id: 'linen-management',  name: 'Linen Management',              blurb: 'Linen & Laundry Management Tools' },
  { id: 'patient-apparel',   name: 'Patient Apparel',               blurb: 'Patient Gowns, Robes, Pajamas & Bibs',                        image: 'img/patient.jpg' },
  { id: 'pediatric-care',    name: 'Pediatric Care',                blurb: 'Pediatric Apparel & Linen' },
  { id: 'privacy-curtains',  name: 'Privacy Curtains',              blurb: 'Reusable, Disposable & Track',                                image: 'img/privacy.jpg' },
  { id: 'staff-apparel',     name: 'Staff Apparel',                 blurb: 'Scrubs, Lab Coats & Protective Apparel',                      image: 'img/staff.jpg' },
  { id: 'surgical',          name: 'Surgical',                      blurb: 'Reusable Surgical Gowns, Wrappers, Drapes, Covers & Towels',  image: 'img/surgical.jpg' },
  { id: 'window-treatments', name: 'Window Treatments & Decor',     blurb: 'Window Treatments, Solar Shades, Wallcoverings & More',       image: 'img/window.jpg' }
];
