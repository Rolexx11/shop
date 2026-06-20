import { getCurrentUser } from "../services/auth.js";
import {
  buildWhatsAppUrl,
  buildWhatsAppMessage,
  clearLastOrder,
  getCart,
  getCartTotals,
  getLastOrder,
  placeOrder,
  removeFromCart,
  updateQuantity
} from "../state/cartStore.js";
import { formatPrice, renderBreadcrumb } from "../ui/components.js";
import { showToast } from "../ui/toast.js";

export function renderCart() {
  const cart = getCart();
  const lastOrder = getLastOrder();
  const totals = getCartTotals(cart);
  const user = getCurrentUser();

  return `
    ${renderBreadcrumb("Cart")}
    <section class="section tight">
      <div class="container">
        <div class="section-header">
          <div>
            <p class="section-kicker">Checkout</p>
            <h1 style="font-size: clamp(2.2rem, 5vw, 4.4rem);">Your Bag</h1>
          </div>
          <a class="button" href="#/shop">Continue shopping</a>
        </div>

        <div class="split">
          <div class="panel">
            <div class="panel-header">
              <h2>Items</h2>
            </div>
            <div class="panel-body">
              ${
                cart.length
                  ? cart.map(lineItem).join("")
                  : lastOrder
                    ? orderConfirmation(lastOrder)
                    : `<div class="empty-state">Your bag is empty. Add a few products and come back here.</div>`
              }
            </div>
          </div>

          <aside class="panel">
            <div class="panel-header">
              <h2>Order Summary</h2>
            </div>
            <div class="panel-body">
              ${lastOrder && !cart.length ? placedSummaryRows(lastOrder) : summaryRows(totals)}
              ${
                lastOrder && !cart.length
                  ? `
                    <div class="actions-row" style="margin-top: 20px;">
                      <a class="button primary" href="${buildWhatsAppUrl(lastOrder)}" target="_blank" rel="noopener noreferrer">Open WhatsApp</a>
                      <button class="button warning" type="button" data-action="open-whatsapp-same-tab">Open in same tab</button>
                      <button class="button" type="button" data-action="copy-whatsapp-link">Copy link</button>
                      <button class="button" type="button" data-action="copy-order-message">Copy message</button>
                      <button class="button" type="button" data-action="start-new-order">Start new order</button>
                    </div>
                    <div class="field" style="margin-top: 16px;">
                      <label for="order-message-preview">Order message</label>
                      <textarea id="order-message-preview" rows="9" readonly>${buildWhatsAppMessage(lastOrder)}</textarea>
                    </div>
                  `
                  : `
              <form id="checkout-form" class="form-grid" style="margin-top: 20px;">
                <div class="field full">
                  <label for="checkout-name">Name</label>
                  <input id="checkout-name" name="name" value="${user?.name || ""}" required />
                </div>
                <div class="field full">
                  <label for="checkout-phone">Phone</label>
                  <input id="checkout-phone" name="phone" value="${user?.phone || ""}" required />
                </div>
                <div class="field full">
                  <label for="checkout-address">Address</label>
                  <textarea id="checkout-address" name="address" rows="3" required>${user?.address || ""}</textarea>
                </div>
                <div class="field">
                  <label for="checkout-city">City</label>
                  <input id="checkout-city" name="city" value="${user?.city || ""}" />
                </div>
                <div class="field">
                  <label for="checkout-pin">PIN code</label>
                  <input id="checkout-pin" name="pinCode" value="${user?.pinCode || ""}" />
                </div>
                <div class="field full">
                  <label for="checkout-note">Note</label>
                  <textarea id="checkout-note" name="note" rows="2" placeholder="Color preference, delivery time, or anything else"></textarea>
                </div>
                <div class="field full">
                  <button class="button primary" type="submit" ${cart.length ? "" : "disabled"}>Place order on WhatsApp</button>
                </div>
              </form>
                  `
              }
              <p class="muted">WhatsApp number is temporary and can be changed in config.</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  `;
}

export function mountCart(renderRoute) {
  document.querySelectorAll("[data-action='qty-minus']").forEach((button) => {
    button.addEventListener("click", () => {
      updateQuantity(button.dataset.productId, button.dataset.size, Number(button.dataset.quantity) - 1);
      renderRoute();
    });
  });

  document.querySelectorAll("[data-action='qty-plus']").forEach((button) => {
    button.addEventListener("click", () => {
      updateQuantity(button.dataset.productId, button.dataset.size, Number(button.dataset.quantity) + 1);
      renderRoute();
    });
  });

  document.querySelectorAll("[data-action='remove-line']").forEach((button) => {
    button.addEventListener("click", () => {
      removeFromCart(button.dataset.productId, button.dataset.size);
      showToast("Item removed.", "success");
      renderRoute();
    });
  });

  document.getElementById("checkout-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const customer = {
      name: form.get("name"),
      phone: form.get("phone"),
      address: form.get("address"),
      city: form.get("city"),
      pinCode: form.get("pinCode")
    };

    try {
      const order = placeOrder(customer, form.get("note"));
      const url = buildWhatsAppUrl(order);
      const opened = window.open(url, "_blank", "noopener,noreferrer");
      if (!opened) {
        // Popup blocked: update UI first, show feedback, then redirect after a short delay.
        showToast("Order saved. Popup blocked, opening WhatsApp in this tab.", "success");
        renderRoute();
        window.setTimeout(() => {
          window.location.href = url;
        }, 500);
        return;
      }
      showToast("Order saved. Opening WhatsApp.", "success");
      renderRoute();
    } catch (error) {
      showToast(error.message, "error");
    }
  });

  document.querySelector("[data-action='start-new-order']")?.addEventListener("click", () => {
    clearLastOrder();
    showToast("Ready for a new order.", "success");
    window.location.hash = "#/shop";
  });

  document.querySelector("[data-action='open-whatsapp-same-tab']")?.addEventListener("click", () => {
    const order = getLastOrder();
    if (!order) return;
    window.location.href = buildWhatsAppUrl(order);
  });

  document.querySelector("[data-action='copy-whatsapp-link']")?.addEventListener("click", async () => {
    const order = getLastOrder();
    if (!order) return;
    await copyText(buildWhatsAppUrl(order));
    showToast("WhatsApp link copied.", "success");
  });

  document.querySelector("[data-action='copy-order-message']")?.addEventListener("click", async () => {
    const order = getLastOrder();
    if (!order) return;
    await copyText(buildWhatsAppMessage(order));
    showToast("Order message copied.", "success");
  });
}

function lineItem(item) {
  return `
    <div class="line-item">
      <img src="${item.image}" alt="${item.name}" />
      <div>
        <h3>${item.name}</h3>
        <p class="muted">Size ${item.size} / ${formatPrice(item.price)}</p>
        <div class="quantity">
          <button type="button" data-action="qty-minus" data-product-id="${item.productId}" data-size="${item.size}" data-quantity="${item.quantity}" aria-label="Decrease quantity">-</button>
          <strong>${item.quantity}</strong>
          <button type="button" data-action="qty-plus" data-product-id="${item.productId}" data-size="${item.size}" data-quantity="${item.quantity}" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <div class="actions-row">
        <strong>${formatPrice(item.price * item.quantity)}</strong>
        <button class="button small ghost" type="button" data-action="remove-line" data-product-id="${item.productId}" data-size="${item.size}">Remove</button>
      </div>
    </div>
  `;
}

function summaryRows(totals) {
  return `
    <div class="summary-row"><span>Items</span><strong>${totals.itemCount}</strong></div>
    <div class="summary-row"><span>Subtotal</span><strong>${formatPrice(totals.subtotal)}</strong></div>
    <div class="summary-row"><span>You save</span><strong>${formatPrice(totals.savings)}</strong></div>
    <div class="summary-row"><span>Delivery</span><strong>${totals.delivery ? formatPrice(totals.delivery) : "Free"}</strong></div>
    <div class="summary-row total"><span>Total</span><strong>${formatPrice(totals.total)}</strong></div>
  `;
}

function placedSummaryRows(order) {
  return `
    <div class="summary-row"><span>Order ID</span><strong>${order.id}</strong></div>
    <div class="summary-row"><span>Items</span><strong>${order.totals.itemCount}</strong></div>
    <div class="summary-row"><span>Subtotal</span><strong>${formatPrice(order.totals.subtotal)}</strong></div>
    <div class="summary-row"><span>Delivery</span><strong>${order.totals.delivery ? formatPrice(order.totals.delivery) : "Free"}</strong></div>
    <div class="summary-row total"><span>Total</span><strong>${formatPrice(order.totals.total)}</strong></div>
  `;
}

function orderConfirmation(order) {
  return `
    <div>
      <div class="panel" style="box-shadow: none; margin-bottom: 16px;">
        <div class="panel-body">
          <p class="section-kicker">Order placed</p>
          <h2 style="margin-bottom: 10px;">Your order is saved</h2>
          <p class="muted">If WhatsApp did not open automatically, use the Open WhatsApp button on this page.</p>
        </div>
      </div>
      ${order.items.map(orderLineItem).join("")}
    </div>
  `;
}

function orderLineItem(item) {
  return `
    <div class="line-item">
      <img src="${item.image}" alt="${item.name}" />
      <div>
        <h3>${item.name}</h3>
        <p class="muted">Size ${item.size} / Qty ${item.quantity} / ${formatPrice(item.price)}</p>
      </div>
      <div class="actions-row">
        <strong>${formatPrice(item.price * item.quantity)}</strong>
      </div>
    </div>
  `;
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}
