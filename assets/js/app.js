
/**
 * Akiba Anime Shop - Frontend JS
 * Carrito en COP (Colombia) con localStorage
 */
(function(){
  const COP = new Intl.NumberFormat('es-CO', { style:'currency', currency:'COP', maximumFractionDigits: 0 });

  // Catálogo base (ejemplo)
  const products = [
    {id:1, name:"Figura Naruto Sage Mode", price: 249900, category:"Figuras", image:"https://images.unsplash.com/photo-1612036787430-5c4b2d7889f2?q=80&w=1400&auto=format&fit=crop", description:"Figura coleccionable de Naruto en Modo Sabio 18cm."},
    {id:2, name:"Camiseta One Piece Skull", price: 69900, category:"Ropa", image:"https://images.unsplash.com/photo-1520975922203-bc4c6cfb0ca5?q=80&w=1400&auto=format&fit=crop", description:"Camiseta unisex con el emblema de los Sombrero de Paja."},
    {id:3, name:"Póster Demon Slayer", price: 25900, category:"Posters", image:"https://images.unsplash.com/photo-1507878866276-a947ef722fee?q=80&w=1400&auto=format&fit=crop", description:"Póster satinado 50x70cm."},
    {id:4, name:"Llavero Totoro", price: 19900, category:"Accesorios", image:"https://images.unsplash.com/photo-1582582429412-0ef2f1b3b48f?q=80&w=1400&auto=format&fit=crop", description:"Llavero acrílico de Totoro."},
    {id:5, name:"Figura Luffy Gear 5", price: 329900, category:"Figuras", image:"https://images.unsplash.com/photo-1608889175123-6a8c3d4db1af?q=80&w=1400&auto=format&fit=crop", description:"Figura detallada de Luffy Gear 5, 20cm."},
    {id:6, name:"Hoodie Attack on Titan", price: 149900, category:"Ropa", image:"https://images.unsplash.com/photo-1585386959984-a41552231658?q=80&w=1400&auto=format&fit=crop", description:"Buzo con capucha, Legión de Reconocimiento."}
  ];

  // Helpers de carrito
  const CART_KEY = 'akiba_cart_v1';
  const getCart = () => JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  const saveCart = (cart) => localStorage.setItem(CART_KEY, JSON.stringify(cart));

  function addToCart(productId, qty=1){
    const cart = getCart();
    const idx = cart.findIndex(i => i.id === productId);
    if(idx > -1){
      cart[idx].qty += qty;
    }else{
      const product = products.find(p => p.id === productId);
      if(!product) return;
      cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty });
    }
    saveCart(cart);
    renderCart();
    showToast(`${qty} × ${getName(productId)} agregado(s) al carrito`);
  }

  function getName(id){ const p = products.find(p=>p.id===id); return p ? p.name : 'Producto'; }

  function removeFromCart(productId){
    let cart = getCart();
    cart = cart.filter(i => i.id !== productId);
    saveCart(cart);
    renderCart();
  }

  function updateQty(productId, qty){
    const cart = getCart();
    const idx = cart.findIndex(i => i.id === productId);
    if(idx > -1){
      cart[idx].qty = Math.max(1, qty);
      saveCart(cart);
      renderCart();
    }
  }

  function calcSubtotal(){
    const cart = getCart();
    return cart.reduce((acc, i) => acc + i.price * i.qty, 0);
  }

  function renderCart(){
    const cart = getCart();
    const count = cart.reduce((acc,i)=>acc+i.qty,0);
    const badge = document.getElementById('cart-count');
    if(badge) badge.textContent = count;

    const list = document.getElementById('cart-items');
    const subtotalEl = document.getElementById('cart-subtotal');
    if(!list || !subtotalEl) return;

    list.innerHTML = '';
    if(cart.length === 0){
      list.innerHTML = '<div class="text-center text-muted py-5">Tu carrito está vacío.</div>';
    }else{
      cart.forEach(item => {
        const row = document.createElement('div');
        row.className = 'list-group-item d-flex gap-3 align-items-center';
        row.innerHTML = `
          <img src="${item.image}" alt="Imagen de ${escapeHtml(item.name)}" width="56" height="56" class="rounded object-fit-cover">
          <div class="flex-fill">
            <div class="d-flex justify-content-between align-items-center">
              <strong>${escapeHtml(item.name)}</strong>
              <span>${COP.format(item.price * item.qty)}</span>
            </div>
            <div class="d-flex align-items-center gap-2 mt-2">
              <label for="qty-${item.id}" class="visually-hidden">Cantidad</label>
              <input id="qty-${item.id}" type="number" min="1" value="${item.qty}" class="form-control form-control-sm" style="width:90px">
              <button data-id="${item.id}" class="btn btn-sm btn-outline-danger remove-btn">Quitar</button>
            </div>
          </div>
        `;
        list.appendChild(row);
        row.querySelector('.remove-btn').addEventListener('click', e => removeFromCart(item.id));
        row.querySelector(`#qty-${item.id}`).addEventListener('change', e => updateQty(item.id, parseInt(e.target.value||'1',10)));
      });
    }
    subtotalEl.textContent = COP.format(calcSubtotal());
  }

  // Escapar HTML simple
  function escapeHtml(str){
    return (str||'').replace(/[&<>"']/g, (m)=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
  }

  // Render de catálogo en home y tienda
  function renderHome(){
    const container = document.getElementById('home-new-products');
    if(!container) return;
    const latest = products.slice(0,4);
    container.innerHTML = latest.map(p => productCard(p)).join('');
    attachAddButtons(container);
  }

  function renderStore(){
    const grid = document.getElementById('product-grid');
    if(!grid) return;
    const params = new URLSearchParams(window.location.search);
    const q = (params.get('q') || '').toLowerCase();
    const searchInput = document.getElementById('search-input');
    if(searchInput) searchInput.value = q;
    const categorySelect = document.getElementById('category-filter');

    function apply(){
      let items = products.slice();
      const query = (searchInput ? searchInput.value : q).toLowerCase();
      const cat = categorySelect ? categorySelect.value : '';
      if(query) items = items.filter(p => p.name.toLowerCase().includes(query));
      if(cat) items = items.filter(p => p.category === cat);
      grid.innerHTML = items.map(p => productCard(p)).join('');
      attachAddButtons(grid);
    }

    if(searchInput) searchInput.addEventListener('input', apply);
    if(categorySelect) categorySelect.addEventListener('change', apply);
    apply();
  }

  function productCard(p){
    return `
      <div class="col-12 col-sm-6 col-md-4 col-lg-3">
        <article class="card h-100 shadow-sm">
          <img src="${p.image}" class="card-img-top" width="320" height="220" alt="Foto de ${escapeHtml(p.name)}">
          <div class="card-body d-flex flex-column">
            <h3 class="h6 card-title">${escapeHtml(p.name)}</h3>
            <p class="text-muted small mb-2">${escapeHtml(p.description)}</p>
            <div class="mt-auto d-flex justify-content-between align-items-center">
              <span class="price">${COP.format(p.price)}</span>
              <button class="btn btn-primary btn-sm add-to-cart" data-id="${p.id}">Añadir</button>
            </div>
          </div>
        </article>
      </div>
    `;
  }

  function attachAddButtons(scope=document){
    scope.querySelectorAll('.add-to-cart').forEach(btn => {
      btn.addEventListener('click', e => {
        const id = parseInt(btn.getAttribute('data-id'),10);
        addToCart(id, 1);
      });
    });
  }

  // Checkout (demo)
  function checkoutHandler(){
    const btn = document.getElementById('checkout-btn');
    if(!btn) return;
    btn.addEventListener('click', () => {
      const total = calcSubtotal();
      if(total <= 0){
        alert('Tu carrito está vacío.');
        return;
      }
      alert('Gracias por tu compra por '+ COP.format(total) + '. (Demo)');
    });
  }

  // Contacto form validation
  function contactForm(){
    const form = document.getElementById('contact-form');
    if(!form) return;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      form.classList.add('was-validated');
      if(form.checkValidity()){
        alert('¡Gracias! Te contactaremos pronto.');
        form.reset();
        form.classList.remove('was-validated');
      }
    }, false);
  }

  // Toast helper
  function showToast(message){
    let holder = document.getElementById('toast-holder');
    if(!holder){
      holder = document.createElement('div');
      holder.id = 'toast-holder';
      holder.className = 'toast-container position-fixed top-0 end-0 p-3';
      document.body.appendChild(holder);
    }
    const el = document.createElement('div');
    el.className = 'toast align-items-center text-bg-dark border-0';
    el.setAttribute('role','status'); el.setAttribute('aria-live','polite'); el.setAttribute('aria-atomic','true');
    el.innerHTML = `
      <div class="d-flex">
        <div class="toast-body">${escapeHtml(message)}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar"></button>
      </div>`;
    holder.appendChild(el);
    const toast = new bootstrap.Toast(el, { delay: 2000 });
    toast.show();
    el.addEventListener('hidden.bs.toast', ()=> el.remove());
  }

  // Init
  document.addEventListener('DOMContentLoaded', () => {
    renderCart();
    renderHome();
    renderStore();
    checkoutHandler();
    contactForm();
  });
})();
