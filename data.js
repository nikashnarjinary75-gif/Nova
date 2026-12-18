// Default product catalog & currency conversion rates
const CURRENCY_MAP = {
  INR: { symbol: "₹", rate: 1 },
  BTN: { symbol: "Nu. ", rate: 1 },
  USD: { symbol: "$", rate: 0.012 }
};

const DEFAULT_PRODUCTS = [
  { id: "p1", name: "Nova Wireless Earbuds Pro", category: "Electronics", price: 2499, rating: 4.8, emoji: "🎧", tag: "Bestseller" },
  { id: "p2", name: "Chrono Smart Watch X", category: "Electronics", price: 3999, rating: 4.7, emoji: "⌚", tag: "New" },
  { id: "p3", name: "Classic Leather Sneakers", category: "Fashion", price: 2199, rating: 4.6, emoji: "👟", tag: "Trending" },
  { id: "p4", name: "Minimalist Backpack 24L", category: "Fashion", price: 1499, rating: 4.8, emoji: "🎒", tag: "Popular" },
  { id: "p5", name: "Sprite Chilled Pack (6x250ml)", category: "Beverages", price: 215, rating: 4.9, emoji: "🥤", tag: "Ice Cold" },
  { id: "p6", name: "Fresh Mango Juice (1L)", category: "Beverages", price: 140, rating: 4.7, emoji: "🥭", tag: "Fresh" },
  { id: "p7", name: "Studio Mechanical Keyboard", category: "Electronics", price: 3299, rating: 4.9, emoji: "⌨️", tag: "Pro" },
  { id: "p8", name: "Polarized Aviator Sunglasses", category: "Fashion", price: 899, rating: 4.5, emoji: "🕶️", tag: "Sale" },
  { id: "p9", name: "Insulated Steel Flask 1L", category: "Lifestyle", price: 699, rating: 4.8, emoji: "🧴", tag: "Eco" },
  { id: "p10", name: "Aromatic Desk Lamp LED", category: "Lifestyle", price: 1299, rating: 4.6, emoji: "💡", tag: "Warm" },
  { id: "p11", name: "Lime Mint Cooler (Pack of 4)", category: "Beverages", price: 180, rating: 4.8, emoji: "🍋", tag: "Zesty" },
  { id: "p12", name: "Fast GaN Charger 65W", category: "Electronics", price: 1799, rating: 4.8, emoji: "🔌", tag: "Fast" }
];
