(function(){
  function qs(sel, root=document){ return root.querySelector(sel); }
  function escapeHTML(s){ return (s || '').toString().replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#039;'}[m])); }
  function currency(n){ return new Intl.NumberFormat(undefined,{style:'currency',currency:'USD'}).format(Number(n||0)); }
  function getPublishedProducts(){ try{ const all=JSON.parse(localStorage.getItem('aidify.products'))||[]; return all.filter(p=>p&&p.status==='published'); }catch(e){ return []; } }

  // Friendly aliases used by links elsewhere (e.g. landing page tiles)
  const ALIASES = { fashion:'clothing', apparel:'clothing', home:'home & living', 'home-living':'home & living', living:'home & living', sport:'sports', book:'books' };

  function cardProduct(p){ const img=(p.images&&p.images[0])?p.images[0]:''; const title=escapeHTML(p.title||'Untitled'); return `
    <div class="product-card" data-id="${escapeHTML(p.id||'')}" role="link" tabindex="0" aria-label="${title}, ${currency(p.price)}">
      <div class="product-image">${img?`<img src="${img}" alt="${title}" loading="lazy">`:`<i class="fas fa-image" style="font-size: 3rem; color: var(--muted);"></i>`}</div>
      <div class="product-info">
        <h3 class="product-title">${title}</h3>
        <p class="product-price">${currency(p.price)}</p>
      </div>
    </div>`; }

  function groupByCategory(products){
    const map = new Map();
    for(const p of products){ const cat = (p.category||'Uncategorized').trim()||'Uncategorized'; if(!map.has(cat)) map.set(cat,[]); map.get(cat).push(p); }
    return map;
  }
  function slugify(s){ return (s||'').toString().toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,''); }
  function getDesiredCategoryFromHash(){ try{ const h=decodeURIComponent((location.hash||'').slice(1)); const m=h.match(/^category=(.+)$/i); return m? m[1].trim() : ''; }catch(e){ return ''; } }

  function render(){
    const cont = qs('#categoriesContainer'); const none = qs('#noProducts'); const chips = qs('#categoryChips');
    const prods = getPublishedProducts();
    if(!prods.length){ if(none) none.style.display='block'; cont.innerHTML=''; if(chips) chips.innerHTML=''; return; }
    if(none) none.style.display='none';
    const groups = groupByCategory(prods);
    const entries = [...groups.entries()].sort((a,b)=> a[0].localeCompare(b[0]));

    let desired = (getDesiredCategoryFromHash()||'').toLowerCase();
    desired = ALIASES[desired] || desired;
    const filtered = desired ? entries.filter(([cat])=> cat.toLowerCase()===desired || slugify(cat)===slugify(desired)) : entries;

    // Category filter chips
    if (chips){
      const all = `<a class="chip${!desired?' is-active':''}" href="#" data-all ${!desired?'aria-current="true"':''}>All <span>${prods.length}</span></a>`;
      chips.innerHTML = all + entries.map(([cat, items])=>{
        const active = filtered.length===1 && filtered[0][0]===cat && desired;
        return `<a class="chip${active?' is-active':''}" href="#category=${encodeURIComponent(cat)}" ${active?'aria-current="true"':''}>${escapeHTML(cat)} <span>${items.length}</span></a>`;
      }).join('');
    }

    if (desired && !filtered.length){
      cont.innerHTML = `<div class="empty-state"><div class="empty-state__icon" aria-hidden="true">🔎</div>
        <h2>No products in “${escapeHTML(getDesiredCategoryFromHash())}” yet</h2>
        <p>Sellers haven’t listed anything here so far. Browse the other categories instead.</p>
        <a class="btn-primary-link" href="Categories.html">View all categories</a></div>`;
      return;
    }

    cont.innerHTML = filtered.map(([cat, items])=>{
      const grid = items.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)).map(cardProduct).join('');
      return `
        <section class="category-section" id="cat-${slugify(cat)}">
          <div class="section-header">
            <h2>${escapeHTML(cat)}</h2>
            <span class="muted">${items.length} item${items.length>1?'s':''}</span>
          </div>
          <div class="products-grid">${grid}</div>
        </section>`;
    }).join('');
  }

  function openProduct(card){
    const id = card && card.getAttribute('data-id'); if(!id) return;
    localStorage.setItem('aidify.lastSelectedProduct', id);
    window.location.href = 'Product.html';
  }

  document.addEventListener('DOMContentLoaded', ()=>{
    const cont = qs('#categoriesContainer');
    // Bound once (previously re-bound on every hash change)
    cont.addEventListener('click', (e)=> openProduct(e.target.closest('.product-card')));
    cont.addEventListener('keydown', (e)=>{ if(e.key==='Enter' || e.key===' '){ const c=e.target.closest('.product-card'); if(c){ e.preventDefault(); openProduct(c); } } });
    const chips = qs('#categoryChips');
    if (chips) chips.addEventListener('click', (e)=>{ if(e.target.closest('[data-all]')){ e.preventDefault(); history.pushState(null,'',location.pathname); render(); } });
    render();
  });
  window.addEventListener('hashchange', render);
})();
