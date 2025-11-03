// Simple frontend-only ordering app. No backend. Stores cart in localStorage.
(function(){
  // --- Data ---
  const MENU = [
    {id: 'm1', name: 'Margherita Pizza', desc: 'Classic cheese & tomato', price: 7.99, img: ''},
    {id: 'm2', name: 'Veg Burger', desc: 'Double patty with veggies', price: 5.49, img: ''},
    {id: 'm3', name: 'Caesar Salad', desc: 'Crisp lettuce & dressing', price: 4.99, img: ''},
    {id: 'm4', name: 'French Fries', desc: 'Crispy salted fries', price: 2.99, img: ''},
    {id: 'm5', name: 'Pasta Alfredo', desc: 'Creamy alfredo sauce', price: 8.25, img: ''},
    {id: 'm6', name: 'BBQ Chicken Pizza', desc: 'Smoky BBQ chicken & onions', price: 9.49, img: ''},
    {id: 'm7', name: 'Chicken Wrap', desc: 'Grilled chicken with greens', price: 6.75, img: ''},
    {id: 'm8', name: 'Paneer Tikka', desc: 'Spiced cottage cheese', price: 7.25, img: ''},
    {id: 'm9', name: 'Chocolate Shake', desc: 'Rich chocolate milkshake', price: 3.99, img: ''},
    {id: 'm10', name: 'Lemon Iced Tea', desc: 'Refreshing iced tea', price: 2.49, img: ''},
    {id: 'm11', name: 'Garlic Bread', desc: 'Buttery garlic loaf', price: 2.99, img: ''},
    {id: 'm12', name: 'Tandoori Chicken', desc: 'Spiced roasted chicken', price: 10.99, img: ''},
    {id: 'm13', name: 'Veg Fried Rice', desc: 'Stir-fried rice with veggies', price: 6.5, img: ''},
    {id: 'm14', name: 'Sushi Roll', desc: 'Assorted vegetable roll', price: 8.0, img: ''},
    {id: 'm15', name: 'Chocolate Brownie', desc: 'Warm brownie with ice cream', price: 4.5, img: ''}
  ];

  // simple auth
  const AUTH = {username: 'vit', password: 'vit'};

  // --- Dom ---
  const pages = {
    login: document.getElementById('page-login'),
    menu: document.getElementById('page-menu'),
    cart: document.getElementById('page-cart'),
    billing: document.getElementById('page-billing'),
    payment: document.getElementById('page-payment'),
    confirmation: document.getElementById('page-confirmation')
  };

  const navMenu = document.getElementById('nav-menu');
  const navCart = document.getElementById('nav-cart');
  const navLogout = document.getElementById('nav-logout');
  const cartCountSpan = document.getElementById('cart-count');

  // login
  const loginForm = document.getElementById('login-form');
  const loginError = document.getElementById('login-error');

  // menu lists (menu page + featured on login/home)
  const menuList = document.getElementById('menu-list');
  const menuListLogin = document.getElementById('menu-list-login');

  // cart
  let cart = loadCart();
  const cartItemsEl = document.getElementById('cart-items');
  const cartTotalEl = document.getElementById('cart-total');
  const checkoutBtn = document.getElementById('checkout');

  // billing
  const billingDetails = document.getElementById('billing-details');
  const billingSubtotal = document.getElementById('billing-subtotal');
  const billingTax = document.getElementById('billing-tax');
  const billingTotal = document.getElementById('billing-total');
  const payAmount = document.getElementById('pay-amount');

  // payment
  const paymentForm = document.getElementById('payment-form');
  const paymentError = document.getElementById('payment-error');

  // nav actions
  navMenu.addEventListener('click', ()=> showPage('menu'));
  navCart.addEventListener('click', ()=> showPage('cart'));
  navLogout.addEventListener('click', ()=> doLogout());

  // helper: show page
  function showPage(name){
    // require login for pages other than login
    if(name !== 'login' && !isLoggedIn()){
      name = 'login';
    }
    Object.keys(pages).forEach(k=>pages[k].classList.add('hidden'));
    pages[name].classList.remove('hidden');
    if(name === 'menu') renderMenu();
    if(name === 'cart') renderCart();
    if(name === 'billing') renderBilling();
    if(name === 'payment') renderPayment();
    if(name === 'confirmation'){/* nothing special */}
    updateNav();
  }

  // login handling
  loginForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const u = document.getElementById('username').value.trim();
    const p = document.getElementById('password').value.trim();
    if(u === AUTH.username && p === AUTH.password){
      localStorage.setItem('vit_logged_in','1');
      loginError.textContent = '';
      showPage('menu');
    } else {
      loginError.textContent = 'Invalid username or password.';
    }
  });

  function isLoggedIn(){
    return localStorage.getItem('vit_logged_in') === '1';
  }

  function doLogout(){
    localStorage.removeItem('vit_logged_in');
    showPage('login');
  }

  // menu render
  function renderMenu(){
    // render to main menu grid
    if(menuList) menuList.innerHTML = '';
    if(menuListLogin) menuListLogin.innerHTML = '';

    MENU.forEach(item =>{
      // main menu card
      if(menuList){
        const div = document.createElement('div');
        div.className = 'menu-item';
        div.innerHTML = `
          <h3>${item.name}</h3>
          <p>${item.desc}</p>
          <div class="price">$${item.price.toFixed(2)}</div>
          <button data-id="${item.id}">Add to cart</button>
        `;
        const btn = div.querySelector('button');
        btn.addEventListener('click', ()=>{
          addToCart(item.id);
        });
        menuList.appendChild(div);
      }

        // featured small card on login/home: show only when logged in
        if(menuListLogin){
          // if not logged in, show a short message and skip rendering items
          if(!isLoggedIn()){
            // show message once
            if(menuListLogin.children.length === 0){
              menuListLogin.innerHTML = '<p class="muted">Login to view the full menu and add items.</p>';
            }
          } else {
            const div2 = document.createElement('div');
            div2.className = 'menu-item';
            div2.innerHTML = `
              <h3>${item.name}</h3>
              <p>${item.desc}</p>
              <div class="price">$${item.price.toFixed(2)}</div>
              <button data-id="${item.id}">Add to cart</button>
            `;
            const btn2 = div2.querySelector('button');
            btn2.addEventListener('click', ()=> addToCart(item.id));
            menuListLogin.appendChild(div2);
          }
        }
    });
  }

  // cart management
  function loadCart(){
    try{const j = localStorage.getItem('vit_cart'); return j?JSON.parse(j):{} }catch(e){return {}}
  }
  function saveCart(){ localStorage.setItem('vit_cart', JSON.stringify(cart)); updateNav(); }

  function addToCart(id, qty=1){
    cart[id] = (cart[id] || 0) + qty;
    saveCart();
    flashMessage('Added to cart');
  }

  function setQty(id, qty){
    if(qty <= 0) delete cart[id]; else cart[id] = qty;
    saveCart();
    renderCart();
  }

  function clearCart(){ cart = {}; saveCart(); }

  function cartItemsArray(){
    return Object.keys(cart).map(id=>{
      const m = MENU.find(x=>x.id===id);
      return {id, qty: cart[id], name: m.name, price: m.price};
    });
  }

  function cartTotals(){
    const items = cartItemsArray();
    const subtotal = items.reduce((s,it)=>s + it.price*it.qty, 0);
    const tax = subtotal * 0.10; // 10%
    const total = subtotal + tax;
    return {items, subtotal, tax, total};
  }

  function renderCart(){
    const {items, subtotal, tax, total} = cartTotals();
    cartItemsEl.innerHTML = '';
    if(items.length === 0){
      cartItemsEl.innerHTML = '<p>Your cart is empty.</p>';
    } else {
      items.forEach(it=>{
        const row = document.createElement('div');
        row.className = 'cart-row';
        row.innerHTML = `
          <div style="flex:1">
            <div style="font-weight:700">${it.name}</div>
            <div class="muted">$${it.price.toFixed(2)} each</div>
          </div>
          <div class="qty">
            <button data-action="dec" data-id="${it.id}">-</button>
            <div>${it.qty}</div>
            <button data-action="inc" data-id="${it.id}">+</button>
          </div>
          <div style="width:110px;text-align:right">$${(it.price*it.qty).toFixed(2)}</div>
          <div><button data-action="remove" data-id="${it.id}">Remove</button></div>
        `;
        cartItemsEl.appendChild(row);
      });
    }
    cartTotalEl.textContent = `$${total.toFixed(2)}`;
    checkoutBtn.disabled = items.length === 0;

    // attach handlers
    cartItemsEl.querySelectorAll('button[data-action]').forEach(b=>{
      b.addEventListener('click', ()=>{
        const id = b.getAttribute('data-id');
        const action = b.getAttribute('data-action');
        const current = cart[id] || 0;
        if(action === 'inc') setQty(id, current+1);
        if(action === 'dec') setQty(id, current-1);
        if(action === 'remove') { setQty(id, 0); }
      });
    });
  }

  // navigation helpers
  function updateNav(){
    const nitems = Object.values(cart).reduce((s,v)=>s+v,0);
    cartCountSpan.textContent = nitems;
    if(isLoggedIn()){
      navLogout.classList.remove('hidden');
    } else navLogout.classList.add('hidden');
  }

  function flashMessage(msg){
    // simple small toast
    const t = document.createElement('div');
    t.textContent = msg;
    t.style.position='fixed';t.style.right='16px';t.style.bottom='16px';t.style.background='#222';t.style.color='#fff';t.style.padding='8px 12px';t.style.borderRadius='8px';t.style.opacity='0';t.style.transition='0.25s';
    document.body.appendChild(t);
    requestAnimationFrame(()=>t.style.opacity='0.95');
    setTimeout(()=>{t.style.opacity='0';setTimeout(()=>t.remove(),300)},1400);
  }

  // continue shopping
  document.getElementById('continue-shopping').addEventListener('click', ()=> showPage('menu'));
  document.getElementById('checkout').addEventListener('click', ()=> showPage('billing'));

  // billing render
  document.getElementById('back-to-cart').addEventListener('click', ()=> showPage('cart'));
  document.getElementById('to-payment').addEventListener('click', ()=> showPage('payment'));

  function renderBilling(){
    const {items, subtotal, tax, total} = cartTotals();
    billingDetails.innerHTML = '';
    if(items.length === 0){
      billingDetails.innerHTML = '<p>No items in cart.</p>';
    } else {
      const ul = document.createElement('div');
      items.forEach(it =>{
        const div = document.createElement('div');
        div.style.display='flex';div.style.justifyContent='space-between';div.style.padding='6px 0';
        div.innerHTML = `<div>${it.qty} × ${it.name}</div><div>$${(it.qty*it.price).toFixed(2)}</div>`;
        billingDetails.appendChild(div);
      });
    }
    billingSubtotal.textContent = `$${subtotal.toFixed(2)}`;
    billingTax.textContent = `$${tax.toFixed(2)}`;
    billingTotal.textContent = `$${total.toFixed(2)}`;
    payAmount.textContent = `$${total.toFixed(2)}`;
  }

  // payment handling — fake validation
  document.getElementById('cancel-payment').addEventListener('click', ()=> showPage('billing'));
  paymentForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    paymentError.textContent = '';
    const name = document.getElementById('card-name').value.trim();
    const number = document.getElementById('card-number').value.replace(/\s+/g,'');
    const exp = document.getElementById('card-exp').value.trim();
    const cvc = document.getElementById('card-cvc').value.trim();
    if(!name || number.length < 12 || !/^[0-9]{3,4}$/.test(cvc)){ paymentError.textContent='Please enter valid card details.'; return }
    // simulate success
    clearCart();
    showConfirmation();
  });

  function showConfirmation(){
    showPage('confirmation');
    document.getElementById('confirm-msg').textContent = 'Payment successful! Your order is confirmed.';
  }

  document.getElementById('back-home').addEventListener('click', ()=> showPage('menu'));

  // initial setup
  // attach checkout button handler exists above

  // If user was not logged in, show login; if logged in, show menu
  if(isLoggedIn()) showPage('menu'); else showPage('login');
  renderMenu();
  renderCart();
  updateNav();

})();
