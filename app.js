const PRODUCTS = [
  { id: "vnt-1", name: "Structured Linen Overshirt", category: "Shirts", price: 54, emoji: "🧥", desc: "Breathable relaxed weave for day-to-evening wear." },
  { id: "vnt-2", name: "Heavyweight Boxy Tee", category: "Essentials", price: 28, emoji: "👕", desc: "280 GSM combed cotton with clean collar ribbing." },
  { id: "vnt-3", name: "Pleated Gurkha Trousers", category: "Bottoms", price: 68, emoji: "👖", desc: "Tailored drape with side-tab waist closure." },
  { id: "vnt-4", name: "Minimalist Leather Belt", category: "Accessories", price: 36, emoji: "🪢", desc: "Matte brushed buckle with smooth full-grain strap." },
  { id: "vnt-5", name: "Weekender Canvas Tote", category: "Bags", price: 62, emoji: "👜", desc: "Structured base with interior zip pocket." },
  { id: "vnt-6", name: "Suede Loafers", category: "Footwear", price: 89, emoji: "👞", desc: "Cushioned insole built for all-day comfort." }
];

const TAX_RATE = 0.05;

// Cart maps product id -> quantity
const cart = new Map();

const productGrid = document.getElementById("product-grid");
const cartItemsEl = document.getElementById("cart-items");
const cartCountEl = document.getElementById("cart-count");
const cartTotalEl = document.getElementById("cart-total");
const clearCartBtn = document.getElementById("clear-cart-btn");
const checkoutBtn = document.getElementById("checkout-btn");

const modal = document.getElementById("checkout-modal");
const modalItemsEl = document.getElementById("modal-items");
const modalSubtotalEl = document.getElementById("modal-subtotal");
const modalTaxEl = document.getElementById("modal-tax");
const modalGrandEl = document.getElementById("modal-grand");
const closeModalBtn = document.getElementById("close-modal-btn");
const confirmOrderBtn = document.getElementById("confirm-order-btn");
const orderConfirmedEl = document.getElementById("order-confirmed");

function formatMoney(amount) {
  return `$${amount.toFixed(2)}`;
}

function getProductById(id) {
  return PRODUCTS.find((item) => item.id === id);
}

function getCartSummary() {
  let itemCount = 0;
  let subtotal = 0;
  const lines = [];

  for (const [id, qty] of cart.entries()) {
    const product = getProductById(id);
    if (!product || qty <= 0) continue;
    const lineTotal = product.price * qty;
    itemCount += qty;
    subtotal += lineTotal;
    lines.push({ product, qty, lineTotal });
  }

  return { itemCount, subtotal, lines };
}

function renderProducts() {
  productGrid.innerHTML = "";
  PRODUCTS.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <span class="product-badge">${product.category}</span>
      <div class="product-emoji" aria-hidden="true">${product.emoji}</div>
      <h3 class="product-name">${product.name}</h3>
      <p class="product-desc">${product.desc}</p>
      <div class="product-bottom">
        <span class="product-price">${formatMoney(product.price)}</span>
        <button class="add-btn" type="button" data-id="${product.id}">Add</button>
      </div>
    `;
    productGrid.appendChild(card);
  });
}

function renderCart() {
  const { itemCount, subtotal, lines } = getCartSummary();

  cartCountEl.textContent = String(itemCount);
  cartTotalEl.textContent = formatMoney(subtotal);
  checkoutBtn.disabled = lines.length === 0;

  if (lines.length === 0) {
    cartItemsEl.innerHTML = `<div class="empty-state">Your cart is empty. Add an item to start.</div>`;
    return;
  }

  cartItemsEl.innerHTML = "";
  lines.forEach(({ product, qty, lineTotal }) => {
    const row = document.createElement("div");
    row.className = "cart-row";
    row.innerHTML = `
      <div class="cart-row-info">
        <strong>${product.name}</strong>
        <span>${formatMoney(product.price)} each · ${formatMoney(lineTotal)}</span>
      </div>
      <div class="qty-controls">
        <button class="qty-btn" type="button" data-action="dec" data-id="${product.id}" aria-label="Decrease quantity">−</button>
        <span>${qty}</span>
        <button class="qty-btn" type="button" data-action="inc" data-id="${product.id}" aria-label="Increase quantity">+</button>
      </div>
    `;
    cartItemsEl.appendChild(row);
  });
}

function addToCart(id) {
  if (!getProductById(id)) return;
  const currentQty = cart.get(id) || 0;
  cart.set(id, currentQty + 1);
  renderCart();
}

function changeQty(id, delta) {
  if (!cart.has(id)) return;
  const nextQty = cart.get(id) + delta;
  if (nextQty <= 0) {
    cart.delete(id);
  } else {
    cart.set(id, nextQty);
  }
  renderCart();
}

function openCheckoutModal() {
  const { subtotal, lines } = getCartSummary();
  if (lines.length === 0) return;

  modalItemsEl.innerHTML = lines
    .map(
      ({ product, qty, lineTotal }) => `
        <div class="modal-item-row">
          <span>${product.name} × ${qty}</span>
          <strong>${formatMoney(lineTotal)}</strong>
        </div>
      `
    )
    .join("");

  const tax = subtotal * TAX_RATE;
  const grand = subtotal + tax;

  modalSubtotalEl.textContent = formatMoney(subtotal);
  modalTaxEl.textContent = formatMoney(tax);
  modalGrandEl.textContent = formatMoney(grand);

  orderConfirmedEl.classList.add("hidden");
  confirmOrderBtn.disabled = false;
  modal.classList.remove("hidden");
}

function closeCheckoutModal() {
  modal.classList.add("hidden");
}

productGrid.addEventListener("click", (e) => {
  const btn = e.target.closest(".add-btn");
  if (!btn) return;
  addToCart(btn.dataset.id);
});

cartItemsEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".qty-btn");
  if (!btn) return;
  const delta = btn.dataset.action === "inc" ? 1 : -1;
  changeQty(btn.dataset.id, delta);
});

clearCartBtn.addEventListener("click", () => {
  cart.clear();
  renderCart();
});

checkoutBtn.addEventListener("click", openCheckoutModal);
closeModalBtn.addEventListener("click", closeCheckoutModal);

modal.addEventListener("click", (e) => {
  if (e.target === modal) closeCheckoutModal();
});

confirmOrderBtn.addEventListener("click", () => {
  cart.clear();
  renderCart();
  confirmOrderBtn.disabled = true;
  orderConfirmedEl.classList.remove("hidden");
});

renderProducts();
renderCart();
