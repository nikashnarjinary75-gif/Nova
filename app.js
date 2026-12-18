// Main UI Controller
let settings = loadSettings();
let activeCategory = "All";
let searchQuery = "";
let sortMode = "featured";
let appliedPromo = false;

const el = (id) => document.getElementById(id);

function showToast(msg) {
  const t = el("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2200);
}

function openOverlay(id) {
  el(id).classList.add("open");
  el("backdrop").classList.add("open");
}

function closeAllOverlays() {
  document.querySelectorAll(".drawer, .modal").forEach((node) => node.classList.remove("open"));
  el("backdrop").classList.remove("open");
}

function renderCategories() {
  const products = Store.getProducts();
  const cats = ["All", ...new Set(products.map((p) => p.category))];
  el("categoryChips").innerHTML = cats
    .map(
      (cat) =>
        `<button class="chip ${cat === activeCategory ? "active" : ""}" data-cat="${cat}">${cat}</button>`
    )
    .join("");
}

function renderProducts() {
  let list = [...Store.getProducts()];
  const wish = Store.getWishlist();

  if (activeCategory !== "All") {
    list = list.filter((p) => p.category === activeCategory);
  }
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    list = list.filter(
      (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    );
  }

  if (sortMode === "price-asc") list.sort((a, b) => a.price - b.price);
  if (sortMode === "price-desc") list.sort((a, b) => b.price - a.price);
  if (sortMode === "rating-desc") list.sort((a, b) => b.rating - a.rating);

  el("productGrid").innerHTML = list.length
    ? list
        .map((p) => {
          const isWished = wish.includes(p.id);
          return `
        <article class="product-card">
          <div class="product-media">
            <span>${p.emoji}</span>
            <button class="wish-btn" data-wish="${p.id}" title="Toggle Wishlist">${isWished ? "❤️" : "🤍"}</button>
          </div>
          <div class="product-body">
            <div class="product-meta">
              <span>${p.category}</span>
              <span>⭐ ${p.rating}</span>
            </div>
            <div class="product-title">${p.name}</div>
            <div class="product-price">${formatPrice(p.price, settings)}</div>
            <button class="btn btn-primary btn-block" data-add="${p.id}">Add to Cart</button>
          </div>
        </article>`;
        })
        .join("")
    : `<p style="color: var(--muted);">No matching products found.</p>`;
}

function updateCounts() {
  const cart = Store.getCart();
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  el("cartCount").textContent = totalQty;
  el("wishlistCount").textContent = Store.getWishlist().length;
}

function renderCart() {
  const cart = Store.getCart();
  const products = Store.getProducts();
  const container = el("cartItems");

  if (!cart.length) {
    container.innerHTML = `<p style="color: var(--muted);">Your cart is empty.</p>`;
  } else {
    container.innerHTML = cart
      .map((item) => {
        const p = products.find((x) => x.id === item.id);
        if (!p) return "";
        return `
        <div class="cart-item">
          <div class="cart-item-icon">${p.emoji}</div>
          <div class="cart-item-info">
            <strong>${p.name}</strong>
            <div style="color: var(--muted); font-size: 0.85rem;">${formatPrice(p.price, settings)}</div>
          </div>
          <div class="qty-controls">
            <button data-dec="${p.id}">-</button>
            <span>${item.qty}</span>
            <button data-inc="${p.id}">+</button>
          </div>
        </div>`;
      })
      .join("");
  }

  const subtotal = cart.reduce((sum, item) => {
    const p = products.find((x) => x.id === item.id);
    return sum + (p ? p.price * item.qty : 0);
  }, 0);

  const discount = appliedPromo ? subtotal * (settings.promoPercent / 100) : 0;
  const afterDisc = subtotal - discount;
  const shipping = subtotal === 0 || afterDisc >= settings.freeShipThreshold ? 0 : settings.shippingFee;
  const tax = afterDisc * (settings.taxRate / 100);
  const total = afterDisc + shipping + tax;

  el("cartSubtotal").textContent = formatPrice(subtotal, settings);
  el("cartDiscount").textContent = "-" + formatPrice(discount, settings);
  el("cartShipping").textContent = shipping === 0 ? "Free" : formatPrice(shipping, settings);
  el("cartTotal").textContent = formatPrice(total, settings);
  updateCounts();
}

function renderWishlist() {
  const wish = Store.getWishlist();
  const products = Store.getProducts();
  const container = el("wishlistItems");
  if (!wish.length) {
    container.innerHTML = `<p style="color: var(--muted);">No saved items yet.</p>`;
    return;
  }
  container.innerHTML = wish
    .map((id) => {
      const p = products.find((x) => x.id === id);
      if (!p) return "";
      return `
      <div class="cart-item">
        <div class="cart-item-icon">${p.emoji}</div>
        <div class="cart-item-info">
          <strong>${p.name}</strong>
          <div style="color: var(--muted); font-size: 0.85rem;">${formatPrice(p.price, settings)}</div>
        </div>
        <button class="btn btn-primary" data-add="${p.id}">Add</button>
      </div>`;
    })
    .join("");
}

function renderAuthUI() {
  const user = Store.getCurrentUser();
  const btn = el("openAuthBtn");
  btn.textContent = user ? user.name.split(" ")[0] : "Login";

  const body = el("authBody");
  if (user) {
    const orders = Store.getOrders().filter((o) => o.email === user.email);
    body.innerHTML = `
      <p>Logged in as <strong>${user.name}</strong> (${user.email})</p>
      <hr class="divider" />
      <h3>Order History (${orders.length})</h3>
      ${
        orders.length
          ? orders
              .map(
                (o) =>
                  `<div class="cart-item">
                    <div class="cart-item-info">
                      <strong>${o.id}</strong> — ${o.payment}<br/>
                      <span style="color:var(--muted);font-size:0.82rem;">${o.date} • ${o.items} items</span>
                    </div>
                    <strong>${o.totalText}</strong>
                  </div>`
              )
              .join("")
          : `<p style="color:var(--muted);">No orders placed yet.</p>`
      }
      <button class="btn btn-danger btn-block" id="logoutBtn">Logout</button>
    `;
    el("logoutBtn").onclick = () => {
      Store.setCurrentUser(null);
      renderAuthUI();
      showToast("Logged out");
      closeAllOverlays();
    };
  } else {
    body.innerHTML = `
      <div class="form-group">
        <label for="authName">Full Name (for Register)</label>
        <input type="text" id="authName" placeholder="Your Name" />
      </div>
      <div class="form-group">
        <label for="authEmail">Email</label>
        <input type="email" id="authEmail" placeholder="you@example.com" />
      </div>
      <div class="form-group">
        <label for="authPass">Password</label>
        <input type="password" id="authPass" placeholder="••••••••" />
      </div>
      <div style="display:flex; gap:10px;">
        <button class="btn btn-primary" style="flex:1" id="doLoginBtn">Login</button>
        <button class="btn btn-outline" style="flex:1" id="doRegBtn">Register</button>
      </div>
    `;
    el("doRegBtn").onclick = () => {
      const name = el("authName").value.trim() || "Customer";
      const email = el("authEmail").value.trim();
      const pass = el("authPass").value.trim();
      if (!email || !pass) return showToast("Enter email & password");
      const users = Store.getUsers();
      users.push({ name, email, pass });
      localStorage.setItem(STORE_KEYS.users, JSON.stringify(users));
      Store.setCurrentUser({ name, email });
      renderAuthUI();
      showToast("Account created!");
      closeAllOverlays();
    };
    el("doLoginBtn").onclick = () => {
      const email = el("authEmail").value.trim();
      const pass = el("authPass").value.trim();
      const user = Store.getUsers().find((u) => u.email === email && u.pass === pass);
      if (!user) return showToast("Invalid credentials");
      Store.setCurrentUser({ name: user.name, email: user.email });
      renderAuthUI();
      showToast("Welcome back!");
      closeAllOverlays();
    };
  }
}

function fillSettingsForm() {
  el("setStoreName").value = settings.storeName;
  el("setCurrency").value = settings.currency;
  el("setTheme").value = settings.theme;
  el("setAccent").value = settings.accent;
  el("setTaxRate").value = settings.taxRate;
  el("setFreeShip").value = settings.freeShipThreshold;
  el("setShippingFee").value = settings.shippingFee;
  el("setPromoCode").value = settings.promoCode;
}

// Event Listeners
document.addEventListener("click", (e) => {
  const catBtn = e.target.closest("[data-cat]");
  if (catBtn) {
    activeCategory = catBtn.dataset.cat;
    renderCategories();
    renderProducts();
  }

  const addBtn = e.target.closest("[data-add]");
  if (addBtn) {
    const id = addBtn.dataset.add;
    const cart = Store.getCart();
    const existing = cart.find((x) => x.id === id);
    if (existing) existing.qty += 1;
    else cart.push({ id, qty: 1 });
    Store.saveCart(cart);
    renderCart();
    showToast("Added to cart");
  }

  const wishBtn = e.target.closest("[data-wish]");
  if (wishBtn) {
    const id = wishBtn.dataset.wish;
    let wish = Store.getWishlist();
    if (wish.includes(id)) wish = wish.filter((x) => x !== id);
    else wish.push(id);
    Store.saveWishlist(wish);
    renderProducts();
    renderWishlist();
    updateCounts();
  }

  const incBtn = e.target.closest("[data-inc]");
  if (incBtn) {
    const cart = Store.getCart();
    const item = cart.find((x) => x.id === incBtn.dataset.inc);
    if (item) item.qty += 1;
    Store.saveCart(cart);
    renderCart();
  }

  const decBtn = e.target.closest("[data-dec]");
  if (decBtn) {
    let cart = Store.getCart();
    const item = cart.find((x) => x.id === decBtn.dataset.dec);
    if (item) {
      item.qty -= 1;
      if (item.qty <= 0) cart = cart.filter((x) => x.id !== item.id);
    }
    Store.saveCart(cart);
    renderCart();
  }

  const closeBtn = e.target.closest("[data-close]");
  if (closeBtn) closeAllOverlays();
});

el("backdrop").onclick = closeAllOverlays;
el("searchInput").oninput = (e) => {
  searchQuery = e.target.value;
  renderProducts();
};
el("sortSelect").onchange = (e) => {
  sortMode = e.target.value;
  renderProducts();
};

el("themeToggle").onclick = () => {
  settings.theme = settings.theme === "dark" ? "light" : "dark";
  saveSettings(settings);
};

el("openCartBtn").onclick = () => { renderCart(); openOverlay("cartDrawer"); };
el("openWishlistBtn").onclick = () => { renderWishlist(); openOverlay("wishlistDrawer"); };
el("openSettingsBtn").onclick = () => { fillSettingsForm(); openOverlay("settingsModal"); };
el("heroSettingsBtn").onclick = () => { fillSettingsForm(); openOverlay("settingsModal"); };
el("openAuthBtn").onclick = () => { renderAuthUI(); openOverlay("authModal"); };

el("applyPromoBtn").onclick = () => {
  const code = el("promoInput").value.trim().toUpperCase();
  if (code && code === settings.promoCode.toUpperCase()) {
    appliedPromo = true;
    renderCart();
    showToast(`Promo ${code} applied!`);
  } else {
    appliedPromo = false;
    renderCart();
    showToast("Invalid promo code");
  }
};

el("saveSettingsBtn").onclick = () => {
  settings = {
    ...settings,
    storeName: el("setStoreName").value.trim() || "NovaMart",
    currency: el("setCurrency").value,
    theme: el("setTheme").value,
    accent: el("setAccent").value,
    taxRate: Number(el("setTaxRate").value) || 0,
    freeShipThreshold: Number(el("setFreeShip").value) || 0,
    shippingFee: Number(el("setShippingFee").value) || 0,
    promoCode: el("setPromoCode").value.trim().toUpperCase() || "SAVE10"
  };
  saveSettings(settings);
  renderProducts();
  renderCart();
  showToast("Settings saved!");
  closeAllOverlays();
};

el("addProductBtn").onclick = () => {
  const name = el("newProdName").value.trim();
  const category = el("newProdCat").value.trim() || "General";
  const price = Number(el("newProdPrice").value);
  const emoji = el("newProdEmoji").value.trim() || "📦";
  if (!name || !price) return showToast("Enter product name & price");
  Store.addProduct({ name, category, price, emoji });
  el("newProdName").value = "";
  el("newProdCat").value = "";
  el("newProdPrice").value = "";
  el("newProdEmoji").value = "";
  renderCategories();
  renderProducts();
  showToast("Product added!");
};

el("resetStoreBtn").onclick = () => {
  Store.resetAll();
  settings = loadSettings();
  appliedPromo = false;
  applySettingsToDOM(settings);
  renderCategories();
  renderProducts();
  renderCart();
  renderAuthUI();
  showToast("Store reset to defaults");
  closeAllOverlays();
};

el("checkoutBtn").onclick = () => {
  if (!Store.getCart().length) return showToast("Cart is empty");
  closeAllOverlays();
  openOverlay("checkoutModal");
};

el("placeOrderBtn").onclick = () => {
  const name = el("coName").value.trim();
  const phone = el("coPhone").value.trim();
  const address = el("coAddress").value.trim();
  const payment = el("coPayment").value;
  if (!name || !phone || !address) return showToast("Fill all delivery details");

  const cart = Store.getCart();
  const user = Store.getCurrentUser();
  Store.addOrder({
    id: "ORD-" + Math.floor(100000 + Math.random() * 900000),
    email: user ? user.email : "guest",
    name,
    payment,
    items: cart.reduce((s, i) => s + i.qty, 0),
    totalText: el("cartTotal").textContent,
    date: new Date().toLocaleDateString()
  });
  Store.saveCart([]);
  appliedPromo = false;
  renderCart();
  closeAllOverlays();
  showToast("Order placed successfully!");
};

// Initialize
applySettingsToDOM(settings);
renderCategories();
renderProducts();
renderCart();
renderAuthUI();
