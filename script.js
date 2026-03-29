// ===== HEADER SCROLL =====
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 50);
});

// ===== HAMBURGER =====
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

// ===== ACTIVE NAV =====
const sections = document.querySelectorAll('section[id]');
const navItems  = document.querySelectorAll('.nav-links a');
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navItems.forEach(a => a.classList.remove('active'));
      const active = document.querySelector(`.nav-links a[href="#${e.target.id}"]`);
      if (active) active.classList.add('active');
    }
  });
}, { threshold: 0.4 });
sections.forEach(s => sectionObserver.observe(s));

// ===== MENU TABS =====
const tabs  = document.querySelectorAll('.tab-btn');
const cards = document.querySelectorAll('.menu-card');
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const cat = tab.dataset.cat;
    cards.forEach(card => {
      card.style.display = (cat === 'all' || card.dataset.cat === cat) ? '' : 'none';
    });
  });
});

// ===== GALLERY SLIDER =====
const track          = document.getElementById('sliderTrack');
const dotsContainer  = document.getElementById('sliderDots');
const allSlides      = document.querySelectorAll('.slide');
const realCount      = 13; // actual unique images
let current          = 0;
let slidesPerView    = getSPV();

function getSPV(){ return window.innerWidth <= 768 ? 1 : 3; }

function applyWidths(){
  slidesPerView = getSPV();
  allSlides.forEach(s => s.style.minWidth = `calc(100% / ${slidesPerView})`);
}

function buildDots(){
  dotsContainer.innerHTML = '';
  for(let i = 0; i < realCount; i++){
    const d = document.createElement('button');
    d.classList.add('dot');
    if(i === 0) d.classList.add('active');
    d.setAttribute('aria-label', `Slide ${i+1}`);
    d.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(d);
  }
}

function goTo(index){
  current = ((index % realCount) + realCount) % realCount;
  track.style.transform = `translateX(-${current * (100 / slidesPerView)}%)`;
  document.querySelectorAll('.dot').forEach((d,i) => d.classList.toggle('active', i === current));
}

document.getElementById('prevBtn').addEventListener('click', () => goTo(current - 1));
document.getElementById('nextBtn').addEventListener('click', () => goTo(current + 1));

window.addEventListener('resize', () => { applyWidths(); goTo(current); });
applyWidths();
buildDots();
setInterval(() => goTo(current + 1), 3500);

// ===== CONTACT FORM =====
function handleSubmit(e){
  e.preventDefault();
  const btn = e.target.querySelector('.btn-submit');
  btn.textContent = 'Sending...';
  setTimeout(() => {
    document.getElementById('formSuccess').style.display = 'block';
    btn.innerHTML = 'Send Message <i class="fas fa-paper-plane"></i>';
    e.target.reset();
  }, 1200);
}

// ===== SHOPPING CART =====
const cartToggle   = document.getElementById('cartToggle');
const cartOverlay  = document.getElementById('cartOverlay');
const cartPanel    = document.getElementById('cartPanel');
const cartClose    = document.getElementById('cartClose');
const cartItemsEl  = document.getElementById('cartItems');
const cartCountEl  = document.getElementById('cartCount');
const cartTotalEl  = document.getElementById('cartTotal');
const clearCartBtn = document.getElementById('clearCart');

let cart = []; // { name, price, qty }

function openCart(){
  cartPanel.classList.add('open');
  cartOverlay.classList.add('open');
}
function closeCart(){
  cartPanel.classList.remove('open');
  cartOverlay.classList.remove('open');
}

cartToggle.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

// Add to cart buttons
document.querySelectorAll('.btn-add').forEach(btn => {
  btn.addEventListener('click', () => {
    const name  = btn.dataset.name;
    const price = parseFloat(btn.dataset.price);
    addToCart(name, price);
  });
});

function addToCart(name, price){
  const existing = cart.find(item => item.name === name);
  if(existing){
    existing.qty += 1;
  } else {
    cart.push({ name, price, qty: 1 });
  }
  renderCart();
}

function removeFromCart(name){
  cart = cart.filter(item => item.name !== name);
  renderCart();
}

function changeQty(name, delta){
  const item = cart.find(i => i.name === name);
  if(!item) return;
  item.qty += delta;
  if(item.qty <= 0){
    removeFromCart(name);
  } else {
    renderCart();
  }
}

function clearCart(){
  cart = [];
  renderCart();
}

clearCartBtn.addEventListener('click', clearCart);

function renderCart(){
  cartItemsEl.innerHTML = '';

  let total = 0;
  let count = 0;

  cart.forEach(item => {
    const itemTotal = item.price * item.qty;
    total += itemTotal;
    count += item.qty;

    const li = document.createElement('li');
    li.className = 'cart-item';
    li.innerHTML = `
      <div class="cart-item-main">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-meta">$${item.price.toFixed(2)} each</div>
      </div>
      <div class="cart-item-actions">
        <div class="cart-qty">
          <button type="button" data-name="${item.name}" data-delta="-1">-</button>
          <span>${item.qty}</span>
          <button type="button" data-name="${item.name}" data-delta="1">+</button>
        </div>
        <button class="cart-remove" type="button" data-name="${item.name}">Remove</button>
        <div class="cart-item-meta">$${itemTotal.toFixed(2)}</div>
      </div>
    `;
    cartItemsEl.appendChild(li);
  });

  cartCountEl.textContent = count;
  cartTotalEl.textContent = `$${total.toFixed(2)}`;

  // Bind qty and remove buttons
  cartItemsEl.querySelectorAll('.cart-qty button').forEach(btn => {
    btn.addEventListener('click', () => {
      const name  = btn.dataset.name;
      const delta = parseInt(btn.dataset.delta, 10);
      changeQty(name, delta);
    });
  });
  cartItemsEl.querySelectorAll('.cart-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.name;
      removeFromCart(name);
    });
  });
}