let products = [];
let currentProduct = null;
const CART_KEY = "shoplite_cart_v1";

// Helpers carrello
function loadCart() {
  return JSON.parse(localStorage.getItem(CART_KEY)) || { items: [] };
}
function saveCart(c) {
  localStorage.setItem(CART_KEY, JSON.stringify(c));
}
function cartTotals() {
  const c = loadCart();
  const subtotal = c.items.reduce(
    (s, i) => s + i.price * i.qty * (1 - (i.discount || 0)),
    0
  );
  return {
    subtotal: subtotal.toFixed(2),
    count: c.items.reduce((n, i) => n + i.qty, 0),
  };
}
function renderCart() {
  const cart = loadCart().items;
  const cartItemsEl = document.getElementById("cart-items");
  cartItemsEl.innerHTML = "";

  if (cart.length === 0) {
    cartItemsEl.innerHTML = "<p>Il carrello è vuoto.</p>";
    document.querySelector(".total").textContent = "Totale: €0.00";
    document.getElementById("count").textContent = "0";
    return;
  }

  let total = 0;
  let count = 0;

  cart.forEach((item) => {
    total += item.price * item.qty * (1 - (item.discount || 0));
    count += item.qty;

    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `<button class="remove" data-id="${item.id}">❌</button>
      <img src="${
        item.images ? item.images[0] : "https://via.placeholder.com/50"
      }" alt="${item.title}">
      <div class="cart-item-info">
      
        <h4>${item.title}</h4>
        <p>€${(item.price * (1 - (item.discount || 0))).toFixed(2)} x ${
      item.qty
    }</p>
      </div>
      <input type="number" min="1" value="${item.qty}" data-id="${item.id}">
        `;
    cartItemsEl.appendChild(div);
  });

  document.querySelector(".total").textContent = `Totale: €${total.toFixed(2)}`;
  document.getElementById("count").textContent = count;

  // Rimuovi prodotto singolo
  document.querySelectorAll(".remove").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const cartData = loadCart();
      cartData.items = cartData.items.filter(
        (i) => i.id !== e.target.dataset.id
      );
      saveCart(cartData);
      renderCart();
    });
  });

  // Aggiorna quantità dal numero input
  document
    .querySelectorAll(".cart-item input[type='number']")
    .forEach((input) => {
      input.addEventListener("input", (e) => {
        const cartData = loadCart();
        const item = cartData.items.find((i) => i.id === e.target.dataset.id);
        if (item) {
          item.qty = parseInt(e.target.value) || 1;
          saveCart(cartData);
          renderCart();
        }
      });
    });
}

// Render prodotti
function renderProducts(list) {
  const cont = document.getElementById("products");
  cont.innerHTML = "";
  list.forEach((p) => {
    const price = (p.price * (1 - p.discount)).toFixed(2);
    const badge = p.discount
      ? `<span class="badge">-${Math.round(p.discount * 100)}%</span>`
      : "";
    const card = document.createElement("article");
    card.className = "card";
    card.tabIndex = 0;
    card.innerHTML = `<div class="card-img"><img src="${p.images[0]}" alt="${p.title}" onerror="this.src='https://via.placeholder.com/200x150?text=No+Img'">${badge}</div>
      <h3>${p.title}</h3><p class="price">€${price}</p><p>⭐ ${p.rating}</p>`;
    card.addEventListener("click", () => openModal(p));
    cont.appendChild(card);
  });
}
// Modal
function openModal(p) {
  currentProduct = p;
  document.getElementById("modal-title").textContent = p.title;
  document.getElementById("modal-desc").textContent = p.description;
  document.querySelector("#product-modal .price").textContent =
    "€" + (p.price * (1 - p.discount)).toFixed(2);
  document.querySelector(
    "#product-modal .gallery"
  ).innerHTML = `<img src="${p.images[0]}" alt="${p.title}" style="width:100%">`;
  document.getElementById("product-modal").setAttribute("aria-hidden", "false");
}
function closeModal() {
  document.getElementById("product-modal").setAttribute("aria-hidden", "true");
}

// Event listeners
document.querySelector(".close").addEventListener("click", closeModal);
document.getElementById("add-to-cart").addEventListener("click", () => {
  if (!currentProduct) return;
  const cart = loadCart();
  const idx = cart.items.findIndex((i) => i.id === currentProduct.id);
  if (idx > -1) cart.items[idx].qty++;
  else cart.items.push({ ...currentProduct, qty: 1 });
  saveCart(cart);
  renderCart();
  closeModal();
});

document.getElementById("cart-badge").addEventListener("click", () => {
  document.getElementById("cart-panel").classList.toggle("open");
});

document.getElementById("cart-items").addEventListener("input", (e) => {
  if (e.target.type === "number") {
    const cart = loadCart();
    const item = cart.items.find((i) => i.id === e.target.dataset.id);
    if (item) {
      item.qty = parseInt(e.target.value) || 1;
      saveCart(cart);
      renderCart();
    }
  }
});

document.getElementById("close-cart").addEventListener("click", () => {
  document.getElementById("cart-panel").classList.remove("open");
});

document.getElementById("clear-cart").addEventListener("click", () => {
  if (confirm("Vuoi davvero svuotare il carrello?")) {
    localStorage.removeItem(CART_KEY); // elimina il carrello salvato
    renderCart(); // aggiorna la UI
    document.getElementById("cart-panel").classList.remove("open"); // chiude pannello
  }
});

// Filtri
function applyFilters() {
  const q = document.getElementById("search").value.toLowerCase();
  const cat = document.getElementById("category").value;
  const sort = document.getElementById("sort").value;
  let list = products.filter(
    (p) =>
      p.title.toLowerCase().includes(q) && (cat === "all" || p.category === cat)
  );
  if (sort === "price-asc")
    list.sort(
      (a, b) => a.price * (1 - a.discount) - b.price * (1 - b.discount)
    );
  if (sort === "price-desc")
    list.sort(
      (a, b) => b.price * (1 - b.discount) - a.price * (1 - a.discount)
    );
  if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
  renderProducts(list);
}
document.getElementById("search").addEventListener("input", applyFilters);
document.getElementById("category").addEventListener("change", applyFilters);
document.getElementById("sort").addEventListener("change", applyFilters);

// Carrello
document.getElementById("checkout-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const fd = Object.fromEntries(new FormData(e.target).entries());
  let ok = true;
  if (fd.name.trim().length < 2) {
    document.getElementById("err-name").textContent = "Nome troppo corto";
    ok = false;
  } else document.getElementById("err-name").textContent = "";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(fd.email)) {
    document.getElementById("err-email").textContent = "Email non valida";
    ok = false;
  } else document.getElementById("err-email").textContent = "";
  if (fd.address.trim().length < 5) {
    document.getElementById("err-address").textContent = "Indirizzo non valido";
    ok = false;
  } else document.getElementById("err-address").textContent = "";
  if (ok) {
    alert("Ordine confermato!");
    localStorage.removeItem(CART_KEY);
    renderCart();
    e.target.reset();
  }
});

// Init caricamento prodotti da JSON
async function init() {
  try {
    const res = await fetch("products.json");
    products = await res.json();
    renderProducts(products);
    renderCart();
  } catch (e) {
    document.getElementById("products").textContent =
      "Errore nel caricamento dei prodotti.";
    console.error(e);
  }
}
init();
