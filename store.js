// Local State Store: Products, Cart, Wishlist, Auth & Order History
const STORE_KEYS = {
  products: "novamart_products_v1",
  cart: "novamart_cart_v1",
  wishlist: "novamart_wishlist_v1",
  users: "novamart_users_v1",
  currentUser: "novamart_current_user_v1",
  orders: "novamart_orders_v1"
};

function readJSON(key, fallback) {
  try {
    const val = JSON.parse(localStorage.getItem(key));
    return val ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

const Store = {
  getProducts() {
    return readJSON(STORE_KEYS.products, DEFAULT_PRODUCTS);
  },
  addProduct(product) {
    const list = this.getProducts();
    list.unshift({ id: "p" + Date.now(), rating: 4.9, tag: "New", ...product });
    writeJSON(STORE_KEYS.products, list);
  },
  getCart() {
    return readJSON(STORE_KEYS.cart, []);
  },
  saveCart(cart) {
    writeJSON(STORE_KEYS.cart, cart);
  },
  getWishlist() {
    return readJSON(STORE_KEYS.wishlist, []);
  },
  saveWishlist(list) {
    writeJSON(STORE_KEYS.wishlist, list);
  },
  getUsers() {
    return readJSON(STORE_KEYS.users, []);
  },
  getCurrentUser() {
    return readJSON(STORE_KEYS.currentUser, null);
  },
  setCurrentUser(user) {
    writeJSON(STORE_KEYS.currentUser, user);
  },
  getOrders() {
    return readJSON(STORE_KEYS.orders, []);
  },
  addOrder(order) {
    const list = this.getOrders();
    list.unshift(order);
    writeJSON(STORE_KEYS.orders, list);
  },
  resetAll() {
    Object.values(STORE_KEYS).forEach((k) => localStorage.removeItem(k));
    localStorage.removeItem(SETTINGS_KEY);
  }
};
