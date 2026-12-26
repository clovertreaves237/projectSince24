/* ===========================
   AIDIFY — Sellers Store SPA
   Tech: HTML/CSS/JS (no deps)
   Persistent state via localStorage
=========================== */

const LS = {
  store: "aidify.store",
  products: "aidify.products",
  orders: "aidify.orders",
  messages: "aidify.messages",
  cart: "aidify.cart",
  settings: "aidify.sellerSettings"
};

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

// Defaults
if (!localStorage.getItem(LS.store)) write(LS.store, null);
if (!localStorage.getItem(LS.products)) write(LS.products, []);
if (!localStorage.getItem(LS.orders)) write(LS.orders, []);
if (!localStorage.getItem(LS.messages)) write(LS.messages, []);
if (!localStorage.getItem(LS.cart)) write(LS.cart, []);

// DOM refs
const app = document.getElementById("app");
const sidebar = document.getElementById("sidebar");
const menuBtn = document.getElementById("menuBtn");
const inboxCount = document.getElementById("inboxCount");
const ordersCount = document.getElementById("ordersCount");
const storeNameEl = document.getElementById("storeName");
const storeSubEl = document.getElementById("storeSub");

// Sidebar toggle
menuBtn.addEventListener("click", () => {
  const hidden = sidebar.hasAttribute("hidden");
  sidebar.toggleAttribute("hidden");
  menuBtn.setAttribute("aria-expanded", String(hidden));
});

// Routing (no setup route here)
const routes = {
  "/dashboard": renderDashboard,
  "/create-product": renderCreateProduct,
  "/products": renderProducts,
  "/product": renderProductDetails, // /product/:id
  "/orders": renderOrders,
  "/order": renderOrderDetails, // /order/:id
  "/edit-product": renderEditProduct, // /edit-product/:id
  "/inbox": renderInbox
};
function navigate(hash) {
  if (!hash) hash = location.hash || "#/dashboard";
  const [_, base, id] = hash.split("/");
  (routes[`/${base}`] || renderDashboard)(id);
  app.focus();
  updateShell();
}
window.addEventListener("hashchange", () => navigate(location.hash));
document.addEventListener("click", (e) => {
  const link = e.target.closest("[data-link]"); const nav = e.target.closest("[data-nav]");
  if (link){ e.preventDefault(); location.hash = link.getAttribute("href"); }
  if (nav){ e.preventDefault(); location.hash = nav.dataset.nav; }
});

// Shell updates
function updateShell() {
  const msgs = read(LS.messages, []);
  const orders = read(LS.orders, []);
  inboxCount.textContent = msgs.length;
  ordersCount.textContent = orders.length;

  const store = read(LS.store, null);
  if (store) {
    storeNameEl.textContent = store.companyName;
    storeSubEl.textContent = store.phone;
    const avatar = document.getElementById("storeAvatar");
    if (avatar && store.image) avatar.innerHTML = `<img src="${store.image}" alt="Store image" style="width:100%;height:100%;object-fit:cover;border-radius:12px;">`;
  } else {
    storeNameEl.textContent = "Your store isn’t set up";
    storeSubEl.textContent = "Let’s get you started";
  }

  const pv = document.getElementById("statProducts"); if (pv) pv.textContent = read(LS.products, []).length;
  const ov = document.getElementById("statOrders"); if (ov) ov.textContent = orders.length;
  const mv = document.getElementById("statMsgs"); if (mv) mv.textContent = msgs.length;

  const ro = document.getElementById("recentOrders");
  if (ro) ro.innerHTML = orders.slice(-5).reverse().map(o=>`<li>#${o.id} · ${escapeHTML(o.buyer?.fullName || o.buyer || "Buyer")} · ${fmt(o.total)}</li>`).join("") || "<li>No orders yet.</li>";
  // Load profile avatar for header
  const prof = read('shopmate:user:v4', null);
  const pimg = document.getElementById('profileAvatar');
  if (pimg){
    const saved = prof && prof.profile && prof.profile.avatar; const src = (saved && saved !== 'assets/default-avatar.png') ? saved : 'assets/default-avatar.svg';
    pimg.src = src;
  }
  const rm = document.getElementById("recentMsgs");
  if (rm) rm.innerHTML = msgs.slice(-5).reverse().map(m=>`<li>${escapeHTML(m.from)}: “${escapeHTML(m.body).slice(0,40)}${m.body.length>40?"…":""}”</li>`).join("") || "<li>No messages yet.</li>";
}

// Utilities
function $(sel, root=document){ return root.querySelector(sel); }
function el(html){ const d=document.createElement("div"); d.innerHTML=html.trim(); return d.firstElementChild; }
function fmt(n){ return new Intl.NumberFormat(undefined,{style:"currency",currency:"USD"}).format(Number(n||0)); }
function escapeHTML(s){ return s.replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m])); }
function uid(){ return Math.random().toString(36).slice(2,10); }
function ensureCategories(){
  const select = document.getElementById("filterCategory");
  if (!select) return;
  const cats = [...new Set(read(LS.products, []).map(p=>p.category).filter(Boolean))];
  select.innerHTML = `<option value="">All categories</option>` + cats.map(c=>`<option>${escapeHTML(c)}</option>`).join("");
}

// Views (exclude setup)
function renderDashboard(){
  app.innerHTML = document.getElementById("tmpl-dashboard").innerHTML;
  // Render KPI values already set by updateShell; now draw sparklines
  drawSparklines();
  // Animate recent lists
  const ro = document.getElementById('recentOrders');
  const rm = document.getElementById('recentMsgs');
  if (ro) ro.classList.add('fade-up');
  if (rm) rm.classList.add('fade-up');

  // Compute a naive revenue metric from orders
  const orders = read(LS.orders, []);
  const total = orders.reduce((s,o)=> s + Number(o.total||0), 0);
  const revEl = document.getElementById('statRevenue');
  if (revEl) revEl.textContent = fmt(total);
}

function drawSparklines(){
  const datasets = {
    sparkProducts: generateRandomTrend(read(LS.products, []).length),
    sparkOrders: generateRandomTrend(read(LS.orders, []).length),
    sparkMsgs: generateRandomTrend(read(LS.messages, []).length),
    sparkRevenue: generateRandomTrend(Math.round(read(LS.orders, []).reduce((s,o)=>s+Number(o.total||0),0)/100)||1)
  };
  Object.entries(datasets).forEach(([id,data])=>{
    const c = document.getElementById(id);
    if (!c) return;
    const ctx = c.getContext('2d');
    const w = c.clientWidth || 220; const h = c.clientHeight || 48;
    c.width = w; c.height = h;
    // draw bg line
    ctx.clearRect(0,0,w,h);
    ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,.55)';
    const max = Math.max(...data);
    const stepX = w / (data.length-1);
    ctx.beginPath();
    data.forEach((v,i)=>{
      const x = i*stepX;
      const y = h - (v/max)*h*0.9 - 2;
      if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    });
    ctx.stroke();
    // draw gradient fill
    const grad = ctx.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'rgba(255,255,255,.25)');
    grad.addColorStop(1,'rgba(255,255,255,0)');
    ctx.lineTo(w,h); ctx.lineTo(0,h); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();
  });
}

function generateRandomTrend(seed){
  const len = 16; const arr = []; let base = Math.max(1, seed || 1);
  for (let i=0;i<len;i++){
    const jitter = Math.max(0, base + Math.round((Math.random()-.4)*base*0.3));
    arr.push(jitter);
    base = Math.max(1, jitter + (Math.random()>.5?1:-1));
  }
  return arr;
}

function renderCreateProduct() {
  app.innerHTML = document.getElementById("tmpl-create-product").innerHTML;

  const pFiles = document.getElementById("pFiles");
  const pPreview = document.getElementById("pPreview");
  let imageDataUrls = [];

  pFiles.addEventListener("change", async () => {
    const files = [...(pFiles.files || [])].slice(0, 12); // allow up to 12 images
    for (const file of files) {
      const url = await fileToDataURL(file);
      imageDataUrls.push(url);
    }
    drawPreview();
  });

  function drawPreview(){
    pPreview.innerHTML = "";
    imageDataUrls.forEach((url, idx)=>{
      const wrap = document.createElement('div');
      wrap.style.position = 'relative';
      wrap.style.display = 'inline-block';
      wrap.style.marginRight = '8px';
      const img = document.createElement('img');
      img.src = url; img.alt = `Product image ${idx+1}`;
      img.style.maxWidth = '120px'; img.style.maxHeight = '120px';
      img.style.objectFit = 'cover'; img.style.borderRadius = '8px';
      const controls = document.createElement('div');
      controls.style.position = 'absolute'; controls.style.top = '4px'; controls.style.right = '4px';
      controls.innerHTML = `
        <button type="button" data-up="${idx}" style="margin-right:4px">⬆️</button>
        <button type="button" data-down="${idx}" style="margin-right:4px">⬇️</button>
        <button type="button" data-del="${idx}">✕</button>
      `;
      wrap.appendChild(img); wrap.appendChild(controls); pPreview.appendChild(wrap);
    });
  }

  pPreview.addEventListener('click', (e)=>{
    const up = e.target.getAttribute('data-up');
    const down = e.target.getAttribute('data-down');
    const del = e.target.getAttribute('data-del');
    if (up){ const i = Number(up); if (i>0){ [imageDataUrls[i-1], imageDataUrls[i]] = [imageDataUrls[i], imageDataUrls[i-1]]; drawPreview(); } }
    if (down){ const i = Number(down); if (i<imageDataUrls.length-1){ [imageDataUrls[i+1], imageDataUrls[i]] = [imageDataUrls[i], imageDataUrls[i+1]]; drawPreview(); } }
    if (del){ const i = Number(del); imageDataUrls.splice(i,1); drawPreview(); }
  });

  document.getElementById("saveDraftBtn").addEventListener("click", () => saveProduct(false));
  document.getElementById("productForm").addEventListener("submit", (e)=>{ e.preventDefault(); saveProduct(true); });

  function saveProduct(publish){
    const title = document.getElementById("pTitle").value.trim();
    const category = document.getElementById("pCategory").value.trim() || "General";
    const brand = document.getElementById("pBrand").value.trim();
    const condition = document.getElementById("pCondition").value;
    const sku = document.getElementById("pSKU").value.trim();
    const price = parseFloat(document.getElementById("pPrice").value || "0");
    const priceCompare = parseFloat(document.getElementById("pPriceCompare").value || "0");
    const stock = parseInt(document.getElementById("pStock").value || "0", 10);
    const trackInv = document.getElementById("pTrackInv").checked;
    const tags = document.getElementById("pTags").value.split(",").map(t=>t.trim()).filter(Boolean);
    const weight = parseFloat(document.getElementById("pWeight").value || "0");
    const length = parseFloat(document.getElementById("pLen").value || "0");
    const width = parseFloat(document.getElementById("pWid").value || "0");
    const height = parseFloat(document.getElementById("pHei").value || "0");
    const desc = document.getElementById("pDesc").value.trim();
    const specsText = document.getElementById("pSpecs").value.trim();
    const seoTitle = document.getElementById("pSeoTitle").value.trim();
    const seoDesc = document.getElementById("pSeoDesc").value.trim();

    if (!title) return alert("Please provide a title");
    if (!imageDataUrls.length) imageDataUrls = [placeholderImage(title)];

    const specs = specsText ? specsText.split(/\n+/).map(line=>{
      const [k, ...rest] = line.split(":");
      return { key:(k||'').trim(), value:rest.join(":").trim() };
    }).filter(s=>s.key) : [];

    const products = read(LS.products, []);
    products.push({
      id: uid(), title, price, priceCompare, category, brand, condition, sku,
      stock, trackInv, tags, weight, length, width, height,
      images: imageDataUrls, description: desc, specs, seoTitle, seoDesc,
      status: publish ? "published" : "draft", createdAt: Date.now()
    });
    write(LS.products, products);
    alert(publish ? "Product published!" : "Draft saved.");
    location.hash = publish ? "#/products" : "#/create-product";
  }
}

function renderProducts() {
  app.innerHTML = document.getElementById("tmpl-products").innerHTML;
  const grid = document.getElementById("productGrid");
  const search = document.getElementById("searchInput");
  const filter = document.getElementById("filterCategory");

  function draw(){
    const prods = read(LS.products, []).filter(p=>p.status==="published");
    document.getElementById("emptyProducts").hidden = prods.length>0;
    grid.innerHTML = prods
      .filter(p => p.title.toLowerCase().includes(search.value.toLowerCase()))
      .filter(p => !filter.value || p.category===filter.value)
      .sort((a,b)=>b.createdAt-a.createdAt)
      .map(cardProduct).join("");
  }
  search.addEventListener("input", draw);
  filter.addEventListener("change", draw);
  grid.addEventListener('click', (e)=>{
    const btn = e.target.closest('[data-edit]');
    if (btn){ location.hash = `#/edit-product/${btn.getAttribute('data-edit')}`; }
  });
  ensureCategories(); draw();
}

function cardProduct(p){
  const img = escapeHTML(p.images?.[0] || "");
  return `
    <article class="card-prod">
      <img src="${img}" alt="${escapeHTML(p.title)} image">
      <div class="pad">
        <div class="title">${escapeHTML(p.title)}</div>
        <div class="row" style="justify-content:space-between;">
          <div class="price">${fmt(p.price)}</div>
          <div class="meta">${escapeHTML(p.category||"General")}</div>
        </div>
        <div class="row gap-sm mt-sm">
          <a class="pill-btn" href="#/product/${p.id}" data-link>Details</a>
          <button class="ghost-btn" data-edit="${p.id}">Edit</button>
          <button class="ghost-btn" data-buy="${p.id}">Buy</button>
        </div>
      </div>
    </article>
  `;
}

function renderEditProduct(id){
  // reuse create-product template for editing
  app.innerHTML = document.getElementById("tmpl-create-product").innerHTML;
  const products = read(LS.products, []);
  const idx = products.findIndex(x=>x.id===id);
  if (idx<0){ app.innerHTML = '<section class="panel"><p>Product not found.</p></section>'; return; }
  const p = products[idx];
  // Tweak header/UI
  const hdr = app.querySelector('.panel-header h2'); if(hdr) hdr.textContent = 'Edit product';
  const sub = app.querySelector('.panel-header p'); if(sub) sub.textContent = 'Update product details and save your changes.';
  const saveDraftBtn = document.getElementById('saveDraftBtn'); if (saveDraftBtn) saveDraftBtn.style.display='none';
  const cta = app.querySelector('.actions .cta'); if (cta) cta.textContent = 'Save changes';

  const pFiles = document.getElementById("pFiles");
  const pPreview = document.getElementById("pPreview");
  let imageDataUrls = (p.images||[]).slice();

  function drawPreview(){
    pPreview.innerHTML = "";
    imageDataUrls.forEach((url, idx)=>{
      const wrap = document.createElement('div');
      wrap.style.position = 'relative';
      wrap.style.display = 'inline-block';
      wrap.style.marginRight = '8px';
      const img = document.createElement('img');
      img.src = url; img.alt = `Product image ${idx+1}`;
      img.style.maxWidth = '120px'; img.style.maxHeight = '120px';
      img.style.objectFit = 'cover'; img.style.borderRadius = '8px';
      const controls = document.createElement('div');
      controls.style.position = 'absolute'; controls.style.top = '4px'; controls.style.right = '4px';
      controls.innerHTML = `
        <button type="button" data-up="${idx}" style="margin-right:4px">⬆️</button>
        <button type="button" data-down="${idx}" style="margin-right:4px">⬇️</button>
        <button type="button" data-del="${idx}">✕</button>
      `;
      wrap.appendChild(img); wrap.appendChild(controls); pPreview.appendChild(wrap);
    });
  }
  drawPreview();

  pFiles.addEventListener("change", async () => {
    const files = [...(pFiles.files || [])].slice(0, 12);
    for (const file of files) {
      const url = await fileToDataURL(file);
      imageDataUrls.push(url);
    }
    drawPreview();
  });
  pPreview.addEventListener('click', (e)=>{
    const up = e.target.getAttribute('data-up');
    const down = e.target.getAttribute('data-down');
    const del = e.target.getAttribute('data-del');
    if (up){ const i = Number(up); if (i>0){ [imageDataUrls[i-1], imageDataUrls[i]] = [imageDataUrls[i], imageDataUrls[i-1]]; drawPreview(); } }
    if (down){ const i = Number(down); if (i<imageDataUrls.length-1){ [imageDataUrls[i+1], imageDataUrls[i]] = [imageDataUrls[i], imageDataUrls[i+1]]; drawPreview(); } }
    if (del){ const i = Number(del); imageDataUrls.splice(i,1); drawPreview(); }
  });

  // Prefill fields
  document.getElementById("pTitle").value = p.title||'';
  document.getElementById("pCategory").value = p.category||'';
  document.getElementById("pBrand").value = p.brand||'';
  document.getElementById("pCondition").value = p.condition||'New';
  document.getElementById("pSKU").value = p.sku||'';
  document.getElementById("pPrice").value = String(p.price||0);
  document.getElementById("pPriceCompare").value = String(p.priceCompare||'');
  document.getElementById("pStock").value = String(p.stock||'');
  document.getElementById("pTrackInv").checked = !!p.trackInv;
  document.getElementById("pTags").value = (p.tags||[]).join(', ');
  document.getElementById("pWeight").value = String(p.weight||'');
  document.getElementById("pLen").value = String(p.length||'');
  document.getElementById("pWid").value = String(p.width||'');
  document.getElementById("pHei").value = String(p.height||'');
  document.getElementById("pDesc").value = p.description||'';
  const specsText = (p.specs||[]).map(s=> `${s.key}: ${s.value}`).join('\n');
  document.getElementById("pSpecs").value = specsText;

  // Save changes handler
  const form = document.getElementById('productForm');
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const updated = { ...p };
    updated.title = document.getElementById("pTitle").value.trim();
    updated.category = document.getElementById("pCategory").value.trim() || "General";
    updated.brand = document.getElementById("pBrand").value.trim();
    updated.condition = document.getElementById("pCondition").value;
    updated.sku = document.getElementById("pSKU").value.trim();
    updated.price = parseFloat(document.getElementById("pPrice").value || "0");
    updated.priceCompare = parseFloat(document.getElementById("pPriceCompare").value || "0");
    updated.stock = parseInt(document.getElementById("pStock").value || "0", 10);
    updated.trackInv = document.getElementById("pTrackInv").checked;
    updated.tags = document.getElementById("pTags").value.split(",").map(t=>t.trim()).filter(Boolean);
    updated.weight = parseFloat(document.getElementById("pWeight").value || "0");
    updated.length = parseFloat(document.getElementById("pLen").value || "0");
    updated.width = parseFloat(document.getElementById("pWid").value || "0");
    updated.height = parseFloat(document.getElementById("pHei").value || "0");
    updated.description = document.getElementById("pDesc").value.trim();
    const specsLines = document.getElementById("pSpecs").value.trim();
    updated.specs = specsLines ? specsLines.split(/\n+/).map(line=>{ const [k,...rest]=line.split(":"); return { key:(k||'').trim(), value:rest.join(":").trim() }; }).filter(s=>s.key) : [];
    updated.images = imageDataUrls.slice();
    updated.updatedAt = Date.now();

    products[idx] = updated;
    write(LS.products, products);
    alert('Product updated.');
    location.hash = `#/product/${updated.id}`;
  });
}

function renderProductDetails(id){
  const products = read(LS.products, []);
  const p = products.find(x=>x.id===id);
  if (!p){ app.innerHTML = `<section class="panel"><p>Product not found.</p></section>`; return; }

  app.innerHTML = document.getElementById("tmpl-product-details").innerHTML;
  document.getElementById("pdCrumb").textContent = p.title;
  document.getElementById("pdTitle").textContent = p.title;
  const priceLabel = p.priceCompare && p.priceCompare>p.price ? `${fmt(p.price)} <s style="color:var(--c-muted)">${fmt(p.priceCompare)}</s>` : fmt(p.price);
  document.getElementById("pdPrice").innerHTML = priceLabel;
  document.getElementById("pdCategory").textContent = p.category || "General";
  const metaParts = [];
  if (p.brand) metaParts.push(`Brand: ${escapeHTML(p.brand)}`);
  if (p.condition) metaParts.push(`Condition: ${escapeHTML(p.condition)}`);
  if (p.sku) metaParts.push(`SKU: ${escapeHTML(p.sku)}`);
  if (p.stock) metaParts.push(`In stock: ${escapeHTML(String(p.stock))}`);
  if (p.weight) metaParts.push(`Weight: ${escapeHTML(String(p.weight))} kg`);
  const dims = [p.length,p.width,p.height].filter(Boolean);
  if (dims.length) metaParts.push(`Dimensions: ${[p.length,p.width,p.height].filter(Boolean).join(' × ')} cm`);
  document.getElementById("pdMeta").innerHTML = metaParts.join(" · ");
  if (p.tags?.length){ document.getElementById("pdTags").innerHTML = p.tags.map(t=>`<span class="pill-btn" style="background:rgba(68,187,164,.12); color:var(--c-ink);">#${escapeHTML(t)}</span>`).join(" "); }
  document.getElementById("pdDesc").textContent = p.description || "No description.";
  if (p.specs?.length){
    const ul = document.createElement('ul'); ul.style.paddingLeft = '18px';
    p.specs.forEach(s=>{ const li=document.createElement('li'); li.textContent = `${s.key}: ${s.value}`; ul.appendChild(li); });
    document.getElementById("pdSpecs").appendChild(ul);
  }

  // Gallery
  const g = document.getElementById("pdGallery");
  const main = el(`<img alt="${escapeHTML(p.title)} main image" src="${escapeHTML(p.images[0])}">`);
  const thumbs = el(`<div class="thumbs"></div>`);
  p.images.forEach((src,i)=>{ const t=el(`<img alt="thumbnail ${i+1}" src="${escapeHTML(src)}">`); t.addEventListener("click",()=> main.src=src); thumbs.appendChild(t); });
  g.appendChild(main); g.appendChild(thumbs);

  // Related
  const related = products.filter(x=>x.id!==p.id && x.category===p.category && x.status==="published").slice(0,6);
  document.getElementById("relatedGrid").innerHTML = related.map(cardProduct).join("") || `<div class="empty"><p>No related products yet.</p></div>`;

  // Buyer actions
  document.getElementById("btnAddCart").addEventListener("click", ()=>{ addToCart(p); alert("Added to cart."); });
  document.getElementById("btnBuyNow").addEventListener("click", ()=>{ addToCart(p); placeOrderFromCart(); });

  // Message seller
  document.getElementById("msgSellerForm").addEventListener("submit", (e)=>{
    e.preventDefault();
    const msgs = read(LS.messages, []);
    msgs.push({ id:uid(), productId:p.id, from:document.getElementById("buyerName").value||"Buyer", body:document.getElementById("buyerMsg").value.trim(), time:Date.now() });
    write(LS.messages, msgs); updateShell(); e.target.reset(); alert("Message sent to seller.");
  });

  // Delegate buy on related
  document.addEventListener("click", onRelatedBuyClick);
  function onRelatedBuyClick(e){
    const btn = e.target.closest("button[data-buy]");
    if (!btn) return;
    const prod = read(LS.products, []).find(x=>x.id===btn.dataset.buy);
    if (prod){ addToCart(prod); alert("Added to cart."); }
  }
  window.addEventListener("hashchange", ()=> document.removeEventListener("click", onRelatedBuyClick), { once:true });
}

function renderOrders(){
  app.innerHTML = document.getElementById("tmpl-orders").innerHTML;
  const tbody = document.getElementById("ordersBody");
  const orders = read(LS.orders, []);
  tbody.innerHTML = orders.slice().reverse().map(rowOrder).join("") || `<tr><td colspan="6">No orders yet.</td></tr>`;
  tbody.addEventListener("click", (e)=>{
    const row = e.target.closest('tr');
    const od = row ? row.getAttribute('data-id') : null;
    const markId = e.target.getAttribute("data-mark");
    if (od && !markId) { location.hash = `#/order/${od}`; return; }
    if (!markId) return;
    const os = read(LS.orders, []);
    const o = os.find(x=>x.id===markId);
    o.status = nextStatus(o.status); write(LS.orders, os); renderOrders(); updateShell();
  });
}
function rowOrder(o){
  return `<tr data-id="${o.id}">
    <td>#${o.id}</td><td>${escapeHTML(o.buyer?.fullName || o.buyer || 'Buyer')}</td>
    <td>${escapeHTML(o.productTitle || (o.items && o.items.length ? `${o.items.length} item(s)` : '—'))}</td><td>${fmt(o.total)}</td>
    <td><span class="status ${statusClass(o.status)}">${o.status}</span></td>
    <td><button class="ghost-btn" data-mark="${o.id}">Mark as ${nextStatus(o.status)}</button></td>
  </tr>`;
}

function renderOrderDetails(id){
  const tpl = document.getElementById('tmpl-order-details');
  if (!tpl){ app.innerHTML = `<section class="panel"><p>Order view not available.</p></section>`; return; }
  const orders = read(LS.orders, []);
  const o = orders.find(x=>x.id===id);
  if (!o){ app.innerHTML = `<section class="panel"><p>Order not found.</p></section>`; return; }
  app.innerHTML = tpl.innerHTML;
  const title = `Order #${o.id}`;
  document.getElementById('odCrumb').textContent = o.id;
  document.getElementById('odTitle').textContent = title;
  document.getElementById('odMeta').textContent = new Date(o.createdAt || o.time || Date.now()).toLocaleString();
  const statusEl = document.getElementById('odStatus');
  statusEl.textContent = o.status || 'open';
  statusEl.className = `status ${statusClass(o.status||'open')}`;
  const markBtn = document.getElementById('odMarkBtn');
  const setMarkBtn = ()=> markBtn.textContent = `Mark as ${nextStatus(o.status||'open')}`;
  setMarkBtn();
  markBtn.addEventListener('click', ()=>{
    const os = read(LS.orders, []);
    const idx = os.findIndex(x=>x.id===o.id);
    if (idx>=0){ os[idx].status = nextStatus(os[idx].status || 'open'); write(LS.orders, os); updateShell(); renderOrderDetails(id); }
  });

  // Buyer
  const b = o.buyer || {};
  document.getElementById('odBuyer').innerHTML = `
    <div><strong>${escapeHTML(b.fullName || String(b))}</strong></div>
    ${b.email?`<div>${escapeHTML(b.email)}</div>`:''}
    ${b.phone?`<div>${escapeHTML(b.phone)}</div>`:''}
    ${b.address?`<div>${escapeHTML(b.address)}</div>`:''}
    ${b.city||b.state||b.postal||b.country?`<div>${[b.city,b.state,b.postal,b.country].filter(Boolean).map(escapeHTML).join(', ')}</div>`:''}
  `;

  // Payment and shipping
  const pay = o.paymentMethod || '—';
  const ship = o.deliveryMethod || '—';
  document.getElementById('odPayShip').innerHTML = `
    <div>Payment method: <strong>${escapeHTML(pay)}</strong></div>
    <div>Delivery method: <strong>${escapeHTML(ship)}</strong></div>
  `;

  // Items table
  const items = o.items && o.items.length ? o.items : (o.productId ? [{ id:o.productId, title:o.productTitle, qty:1, price:o.total }] : []);
  const tbody = document.getElementById('odItems');
  tbody.innerHTML = items.map(it=>`<tr>
    <td>${escapeHTML(it.title || '—')}</td>
    <td>${escapeHTML(String(it.qty||1))}</td>
    <td>${fmt(it.price)}</td>
    <td>${fmt((Number(it.price)||0)*(Number(it.qty)||0))}</td>
  </tr>`).join('');

  // Totals
  const subtotal = items.reduce((s,i)=> s + (Number(i.price)||0) * (Number(i.qty)||0), 0);
  const shipping = Number(o.shipping || 0);
  const total = Number(o.total || (subtotal + shipping));
  document.getElementById('odSubtotal').textContent = fmt(subtotal);
  document.getElementById('odShipping').textContent = fmt(shipping);
  document.getElementById('odTotal').textContent = fmt(total);
}
const statusFlow = ["open","paid","shipped"];
const statusClass = s => s==="open"?"s-open":(s==="paid"?"s-paid":"s-shipped");
const nextStatus = s => statusFlow[(statusFlow.indexOf(s)+1)%statusFlow.length];

function renderInbox(){
  app.innerHTML = document.getElementById("tmpl-inbox").innerHTML;
  const msgs = read(LS.messages, []);
  document.getElementById("msgList").innerHTML = msgs.slice().reverse().map(m=>`
    <li class="msg">
      <div class="from">${escapeHTML(m.from)}</div>
      <div class="meta">${new Date(m.time).toLocaleString()}</div>
      <div class="body">${escapeHTML(m.body)}</div>
      <div class="meta">Regarding: <a href="#/product/${m.productId}" data-link>View product</a></div>
    </li>
  `).join("") || `<li class="msg">Inbox is empty.</li>`;
}

// Buyer/cart simulation
function addToCart(p){
  const cart = read(LS.cart, []);
  const existing = cart.find(i=>i.id===p.id);
  if (existing) existing.qty += 1; else cart.push({ id:p.id, qty:1, price:p.price, title:p.title });
  write(LS.cart, cart);
}
function placeOrderFromCart(){
  const cart = read(LS.cart, []);
  if (!cart.length) return alert("Cart is empty");
  const products = read(LS.products, []);
  const orders = read(LS.orders, []);
  cart.forEach(item=>{
    const prod = products.find(p=>p.id===item.id);
    orders.push({ id:uid(), buyer:"Guest", productId:prod?.id||item.id, productTitle:prod?.title||item.title, total:item.price*item.qty, status:"open", time:Date.now() });
  });
  write(LS.orders, orders); write(LS.cart, []); alert("Order placed!"); updateShell(); location.hash="#/orders";
}

// Export & reset
const exportBtn = document.getElementById("exportBtn");
const resetBtn = document.getElementById("resetBtn");
if (exportBtn) exportBtn.addEventListener("click", ()=>{
  const dump = { settings:read(LS.settings,{}), store:read(LS.store,null), products:read(LS.products,[]), orders:read(LS.orders,[]), messages:read(LS.messages,[]) };
  const blob = new Blob([JSON.stringify(dump,null,2)], {type:"application/json"});
  const url = URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download="aidify-export.json"; a.click(); URL.revokeObjectURL(url);
});
if (resetBtn) resetBtn.addEventListener("click", ()=>{
  if (!confirm("This will clear all AIDIFY data in your browser. Continue?")) return;
  Object.values(LS).forEach(k=>localStorage.removeItem(k)); location.reload();
});

// Helpers
function placeholderImage(seed){
  const bg="ececec", text=encodeURIComponent(seed.slice(0,18));
  const svg=`<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'>
    <rect width='100%' height='100%' fill='#${bg}'/>
    <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='Inter, Arial' font-size='32' fill='#666'>${text}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${svg}`;
}
function fileToDataURL(file){
  return new Promise((res, rej)=>{
    const reader = new FileReader();
    reader.onload = () => res(reader.result);
    reader.onerror = rej;
    reader.readAsDataURL(file);
  });
}

// Boot
navigate(); updateShell();

