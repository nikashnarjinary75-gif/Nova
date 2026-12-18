// Store Settings Manager (Theme, Currency, Tax, Shipping, Promo)
const SETTINGS_KEY = "novamart_settings_v1";

const DEFAULT_SETTINGS = {
  storeName: "NovaMart",
  currency: "INR",
  theme: "dark",
  accent: "#10b981",
  taxRate: 5,
  freeShipThreshold: 999,
  shippingFee: 79,
  promoCode: "SAVE10",
  promoPercent: 10
};

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY));
    return { ...DEFAULT_SETTINGS, ...(saved || {}) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  applySettingsToDOM(settings);
}

function applySettingsToDOM(settings) {
  document.documentElement.setAttribute("data-theme", settings.theme);
  document.documentElement.style.setProperty("--accent", settings.accent);

  const nameEls = ["storeNameText", "footerStoreName"];
  nameEls.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = settings.storeName;
  });

  const promoHint = document.getElementById("promoHintCode");
  if (promoHint) promoHint.textContent = settings.promoCode || "NONE";

  const freeHint = document.getElementById("freeShipHint");
  if (freeHint) freeHint.textContent = formatPrice(settings.freeShipThreshold, settings) + "+";

  const toggle = document.getElementById("themeToggle");
  if (toggle) toggle.textContent = settings.theme === "dark" ? "🌙" : "☀️";
}

function formatPrice(inrAmount, settings = loadSettings()) {
  const cur = CURRENCY_MAP[settings.currency] || CURRENCY_MAP.INR;
  const converted = inrAmount * cur.rate;
  return settings.currency === "USD"
    ? `${cur.symbol}${converted.toFixed(2)}`
    : `${cur.symbol}${Math.round(converted).toLocaleString("en-IN")}`;
}
