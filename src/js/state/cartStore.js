import { SHOP_CONFIG } from "../config.js";
import { getProductById } from "../services/catalog.js";
import { getCurrentUser } from "../services/auth.js";
import { makeId, readData, writeData } from "../services/storage.js";

const CART_KEY = "cart";
const ORDERS_KEY = "orders";
const LAST_ORDER_KEY = "last-order";

export function getCart() {
  return readData(CART_KEY, []);
}

export function saveCart(items) {
  writeData(CART_KEY, items);
  window.dispatchEvent(new CustomEvent("cart:changed", { detail: items }));
  return items;
}

export function addToCart(productId, size) {
  const product = getProductById(productId);
  if (!product) throw new Error("Product not found.");

  const selectedSize = size || product.sizes[0];
  const cart = getCart();
  const existing = cart.find((item) => item.productId === product.id && item.size === selectedSize);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      mrp: product.mrp,
      image: product.image,
      size: selectedSize,
      quantity: 1
    });
  }

  return saveCart(cart);
}

export function updateQuantity(productId, size, quantity) {
  const nextQuantity = Number(quantity);
  const cart = getCart()
    .map((item) =>
      item.productId === productId && item.size === size ? { ...item, quantity: nextQuantity } : item
    )
    .filter((item) => item.quantity > 0);
  return saveCart(cart);
}

export function removeFromCart(productId, size) {
  return saveCart(getCart().filter((item) => !(item.productId === productId && item.size === size)));
}

export function clearCart() {
  return saveCart([]);
}

export function getCartTotals(cart = getCart()) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const savings = cart.reduce((sum, item) => sum + Math.max(0, item.mrp - item.price) * item.quantity, 0);
  const delivery = subtotal === 0 || subtotal >= SHOP_CONFIG.freeShippingFrom ? 0 : SHOP_CONFIG.deliveryFee;
  return {
    itemCount: cart.reduce((sum, item) => sum + item.quantity, 0),
    subtotal,
    savings,
    delivery,
    total: subtotal + delivery
  };
}

export function getOrders() {
  const user = getCurrentUser();
  const orders = readData(ORDERS_KEY, []);
  if (!user) return [];
  return orders.filter((order) => order.userId === user.id || order.email === user.email);
}

export function getLastOrder() {
  return readData(LAST_ORDER_KEY, null);
}

export function clearLastOrder() {
  writeData(LAST_ORDER_KEY, null);
}

export function placeOrder(customer, note = "") {
  const cart = getCart();
  if (!cart.length) throw new Error("Your cart is empty.");

  const user = getCurrentUser();
  const totals = getCartTotals(cart);
  const order = {
    id: makeId("order"),
    userId: user?.id || "guest",
    email: user?.email || customer.email || "",
    customer,
    note: String(note || "").trim(),
    items: cart,
    totals,
    status: "WhatsApp pending",
    createdAt: new Date().toISOString()
  };

  const orders = readData(ORDERS_KEY, []);
  orders.unshift(order);
  writeData(ORDERS_KEY, orders);
  writeData(LAST_ORDER_KEY, order);
  clearCart();
  return order;
}

export function buildWhatsAppUrl(order) {
  const phone = SHOP_CONFIG.whatsappNumber.replace(/\D/g, "");
  return `https://wa.me/${phone}?text=${encodeURIComponent(buildWhatsAppMessage(order))}`;
}

export function buildWhatsAppMessage(order) {
  const lines = [
    `New order from ${SHOP_CONFIG.shopName}`,
    `Order ID: ${order.id}`,
    "",
    "Customer:",
    `${order.customer.name}`,
    `Phone: ${order.customer.phone || "Not added"}`,
    `Address: ${order.customer.address || "Not added"}`,
    `${order.customer.city || ""} ${order.customer.pinCode || ""}`.trim(),
    "",
    "Items:",
    ...order.items.map(
      (item) => `- ${item.name} | Size: ${item.size} | Qty: ${item.quantity} | ${SHOP_CONFIG.currency}${item.price}`
    ),
    "",
    `Subtotal: ${SHOP_CONFIG.currency}${order.totals.subtotal}`,
    `Delivery: ${order.totals.delivery ? `${SHOP_CONFIG.currency}${order.totals.delivery}` : "Free"}`,
    `Total: ${SHOP_CONFIG.currency}${order.totals.total}`,
    order.note ? `Note: ${order.note}` : ""
  ].filter(Boolean);

  return lines.join("\n");
}
