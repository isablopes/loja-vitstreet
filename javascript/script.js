// app.js — lógica básica sem frameworks (ES modules)
const PRODUCTS = [
  { id: 'ls-001', name: 'Camiseta Essentials', price: 129.0, img: 'https://via.placeholder.com/800x800?text=Camiseta+Essentials', sizes: ['P','M','G'], desc: 'Camiseta de algodão penteado, corte reto, silk discreto no peito.' },
  { id: 'ls-002', name: 'Moletom Lopez', price: 259.0, img: 'https://via.placeholder.com/800x800?text=Moletom+Lopez', sizes: ['M','G','GG'], desc: 'Moletom com capuz, interior escovado, logo bordado minimalista.' },
  { id: 'ls-003', name: 'Boné Minimal', price: 89.0, img: 'https://via.placeholder.com/800x800?text=Bon%C3%A9+Minimal', sizes: ['Único'], desc: 'Boné estruturado, aba curva e acabamento refinado.' }
];

// Estado simples em memória
let state = { route: 'home', cart: [] }

// Helpers
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));
const formatBRL = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Inicialização DOM
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  renderProducts();
  updateYear();
  updateCartCount();
});

function initNav(){
  // logo navigate home
  $('#logo').addEventListener('click', () => navigate('home'));
  $('#viewShop').addEventListener('click', () => navigate('shop'));
  $$('.nav-btn').forEach(b => b.addEventListener('click', (e) => navigate(e.currentTarget.dataset.route)));
  $('#cartBtn').addEventListener('click', () => navigate('cart')) ;
  $('#backToShop').addEventListener('click', () => navigate('shop')) ;
  $('#continueShopping').addEventListener('click', () => navigate('shop')) ;
}

function navigate(route){
  state.route = route;
  $$('.page').forEach(p => p.classList.remove('page-active')) ;
  const el = document.getElementById(route);
  if(el) el.classList.add('page-active');
  // render conditional content
  if(route === 'shop') renderProducts();
  if(route === 'cart') renderCart();
}

function renderProducts(){
  const grid = $('#productGrid');
  if(!grid) return;
  grid.innerHTML = '';
  PRODUCTS.forEach(p => {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.innerHTML = `
      <img src="${p.img}" alt="${p.name}">
      <h3>${p.name}</h3>
      <div class="price">${formatBRL(p.price)}</div>
      <div style="margin-top:8px">
        <button data-id="${p.id}" class="btn-outline view-btn">Ver</button>
      </div>`;
    grid.appendChild(card);
  });
  $$('.view-btn').forEach(b => b.addEventListener('click', (e) => { const id = e.currentTarget.dataset.id; openDetail(id); }));
}

function openDetail(id){
  const p = PRODUCTS.find(x => x.id === id);
  if(!p) return;
  const wrap = $('#detailWrap');
  wrap.innerHTML = `
    <div>
      <img src="${p.img}" alt="${p.name}">
    </div>
    <div>
      <h2>${p.name}</h2>
      <p class="muted">${p.desc}</p>
      <p style="margin-top:8px;font-weight:700">${formatBRL(p.price)}</p>
      <div class="product-actions">
        <label for="size">Tamanho</label>
        <select id="size">${p.sizes.map(s => `<option value="${s}">${s}</option>`).join('')}</select>
        <label for="qty">Qtd</label>
        <input id="qty" type="number" min="1" value="1" style="width:80px">
      </div>
      <div style="margin-top:12px">
        <button id="addToCart" class="btn-outline">Adicionar ao carrinho</button>
      </div>
    </div>`;
  navigate('productDetail');
  $('#addToCart').addEventListener('click', () => {
    const size = $('#size').value;
    const qty = Number($('#qty').value) || 1;
    addToCart({ ...p, size }, qty);
  });
}

function addToCart(item, qty){
  const key = item.id + '::' + item.size;
  const existing = state.cart.find(i => i.key === key);
  if(existing) existing.qty += qty; else state.cart.push({ key, id: item.id, name: item.name, img: item.img, price: item.price, size: item.size, qty });
  updateCartCount();
  navigate('cart');
}

function updateCartCount(){
  const count = state.cart.reduce((s,i) => s + i.qty, 0);
  const el = $('#cartCount');
  if(el) el.textContent = count;
}

function renderCart(){
  const wrap = $('#cartItems');
  if(!wrap) return;
  wrap.innerHTML = '' ;
  if(state.cart.length === 0){
    wrap.innerHTML = '<p class="muted">Carrinho vazio — adicione algumas peças.</p>' ;
    $('#cartSummary').innerHTML = '' ;
    return;
  }
  state.cart.forEach(it => {
    const div = document.createElement('div'); div.className = 'cart-item';
    div.innerHTML = `
      <div style="display:flex;gap:12px;align-items:center">
        <img src="${it.img}" alt="${it.name}" style="width:64px;height:64px;object-fit:cover">
        <div>
          <div style="font-weight:600">${it.name} <span style="font-weight:400">(${it.size})</span></div>
          <div class="muted">${formatBRL(it.price)}</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <div>x ${it.qty}</div>
        <button data-key="${it.key}" class="link-small remove-item">Remover</button>
      </div>`;
    wrap.appendChild(div);
  });
  const total = state.cart.reduce((s,i) => s + i.price * i.qty, 0);
  $('#cartSummary').innerHTML = `
    <div class="cart-summary">
      <div>Total</div>
      <div style="font-weight:700">${formatBRL(total)}</div>
    </div>
    <div style="margin-top:12px">
      <button id="checkout" class="btn-outline">Finalizar compra</button>
    </div>`;
  $$('.remove-item').forEach(b => b.addEventListener('click', (e) => { const key = e.currentTarget.dataset.key; removeFromCart(key); }));
  $('#checkout').addEventListener('click', () => { alert('Mock checkout — integrar gateway de pagamento'); state.cart = []; updateCartCount(); navigate('home'); });
}

function removeFromCart(key){
  state.cart = state.cart.filter(i => i.key !== key); updateCartCount(); renderCart();
}

function updateYear(){ const y = document.getElementById('year'); if(y) y.textContent = new Date().getFullYear(); }
