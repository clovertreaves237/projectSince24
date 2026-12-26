// AIDIFY shared cart API (localStorage-backed).
// Exposes window.AIDIFY_CART and keeps any #cartBadge / [data-cart-count] in sync.
(function(global){
  'use strict';
  if (global.AIDIFY_CART) return;
  var KEY = 'aidify.cart';

  function read(){ try{ var c = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(c) ? c : []; }catch(e){ return []; } }
  function write(cart){
    try{ localStorage.setItem(KEY, JSON.stringify(cart)); }catch(e){}
    sync();
    try{ document.dispatchEvent(new CustomEvent('aidify:cart', { detail: { cart: cart } })); }catch(e){}
  }
  function count(){ return read().reduce(function(s, i){ return s + (Number(i.qty) || 0); }, 0); }
  function subtotal(){ return read().reduce(function(s, i){ return s + (Number(i.price) || 0) * (Number(i.qty) || 0); }, 0); }

  function add(product, qty){
    if (!product || product.id == null) return read();
    qty = Math.max(1, Number(qty) || 1);
    var cart = read();
    var ex = cart.find(function(i){ return String(i.id) === String(product.id); });
    if (ex) ex.qty = (Number(ex.qty) || 0) + qty;
    else cart.push({ id: product.id, qty: qty, price: Number(product.price) || 0, title: product.title || product.name || 'Item' });
    write(cart);
    return cart;
  }
  function setQty(id, qty){
    var cart = read();
    var it = cart.find(function(i){ return String(i.id) === String(id); });
    if (!it) return cart;
    it.qty = Math.max(1, Number(qty) || 1);
    write(cart); return cart;
  }
  function remove(id){ write(read().filter(function(i){ return String(i.id) !== String(id); })); }
  function clear(){ write([]); }

  function sync(){
    var n = String(count());
    document.querySelectorAll('#cartBadge, [data-cart-count]').forEach(function(el){ el.textContent = n; });
  }

  global.AIDIFY_CART = { key: KEY, get: read, add: add, setQty: setQty, remove: remove, clear: clear, count: count, subtotal: subtotal, sync: sync };

  window.addEventListener('storage', function(e){ if (e.key === KEY) sync(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync); else sync();
})(window);
