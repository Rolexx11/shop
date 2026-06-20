import { SHOP_CONFIG } from "../config.js";
import { getCategories, getSubcategoryName } from "../services/catalog.js";
import { getCurrentUser, isAdmin } from "../services/auth.js";
import { getCartTotals } from "../state/cartStore.js";

export function formatPrice(value) {
  return `${SHOP_CONFIG.currency}${Number(value || 0).toLocaleString("en-IN")}`;
}

export function renderShell(route) {
  const cartCount = getCartTotals().itemCount;
  const active = route.name;
  const user = getCurrentUser();
  const adminLink = isAdmin()
    ? `<a href="#/admin" class="${active === "admin" ? "active" : ""}">Admin</a>`
    : "";
  const logoutButton = user
    ? `<button class="button small" type="button" data-action="logout">Logout</button>`
    : "";
  const profileLabel = user ? `${user.name || "Profile"} profile` : "Login or profile";
  const profileContent = user?.avatar
    ? `<img src="${user.avatar}" alt="${profileLabel}" />`
    : `<span aria-hidden="true">Me</span>`;

  return `
    <div class="top-strip">
      <div class="ticker">
        <span>Free delivery above ${formatPrice(SHOP_CONFIG.freeShippingFrom)}</span>
        <span>WhatsApp checkout enabled</span>
        <span>Demo admin included</span>
        <span>Add sections from admin</span>
        <span>Free delivery above ${formatPrice(SHOP_CONFIG.freeShippingFrom)}</span>
        <span>WhatsApp checkout enabled</span>
        <span>Demo admin included</span>
        <span>Add sections from admin</span>
      </div>
    </div>
    <header class="site-header">
      <div class="header-inner">
        <a class="brand" href="#/">
          <span class="brand-mark">SC</span>
          <span>${SHOP_CONFIG.shopName}</span>
        </a>
        <nav class="nav" id="main-nav">
          <a href="#/" class="${active === "home" ? "active" : ""}">Home</a>
          <a href="#/shop/men" class="${active === "shop" && route.categoryId === "men" ? "active" : ""}">Men</a>
          <a href="#/shop/women" class="${active === "shop" && route.categoryId === "women" ? "active" : ""}">Women</a>
          <a href="#/shop/kids" class="${active === "shop" && route.categoryId === "kids" ? "active" : ""}">Kids</a>
          <a href="#/shop/sportswear" class="${active === "shop" && route.categoryId === "sportswear" ? "active" : ""}">Sports</a>
          <a href="#/shop/new-arrivals" class="${active === "shop" && route.categoryId === "new-arrivals" ? "active" : ""}">New</a>
          <a href="#/cart" class="${active === "cart" ? "active" : ""}">Cart</a>
          ${adminLink}
        </nav>
        <div class="header-actions">
          ${logoutButton}
          <a class="profile-button ${active === "account" ? "active" : ""}" href="#/account" aria-label="${profileLabel}" title="${profileLabel}">
            ${profileContent}
          </a>
          <a class="icon-button" href="#/cart" aria-label="Cart" title="Cart">
            <span aria-hidden="true">Bag</span>
            <span class="cart-count" id="cart-count">${cartCount}</span>
          </a>
          <button class="icon-button menu-button" type="button" data-action="toggle-menu" aria-label="Menu" title="Menu">
            Menu
          </button>
        </div>
      </div>
    </header>
    <main id="app" class="page"></main>
    ${renderFooter()}
  `;
}

export function renderFooter() {
  const categories = getCategories();
  return `
    <footer class="footer">
      <div class="footer-inner">
        <div>
          <a class="brand" href="#/">
            <span class="brand-mark">SC</span>
            <span>${SHOP_CONFIG.shopName}</span>
          </a>
          <p style="margin-top: 14px; max-width: 560px;">A ready-to-customize clothing store with demo data today and Firebase upgrade path for tomorrow.</p>
        </div>
        <div>
          <h3>Sections</h3>
          <div class="chip-row">
            ${categories.map((category) => `<a class="chip" href="#/shop/${category.id}">${category.name}</a>`).join("")}
          </div>
          <p style="margin-top: 16px;">Orders go to ${SHOP_CONFIG.whatsappDisplayNumber}</p>
        </div>
      </div>
    </footer>
  `;
}

export function productCard(product) {
  const categoryName = getCategories().find((category) => category.id === product.categoryId)?.name || "Collection";
  const subcategoryName = getSubcategoryName(product.categoryId, product.subcategoryId);
  return `
    <article class="product-card" data-product-card data-product-id="${product.id}">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy" />
        <span class="badge">${product.badge || "New"}</span>
      </div>
      <div class="product-info">
        <div class="product-title-row">
          <div>
            <h3>${product.name}</h3>
            <p class="muted" style="margin-bottom: 0;">${categoryName} / ${subcategoryName}</p>
          </div>
          <button class="icon-button" type="button" data-action="quick-view" data-product-id="${product.id}" aria-label="Quick view ${product.name}" title="Quick view">
            View
          </button>
        </div>
        <p class="muted product-desc">${product.description}</p>
        <div class="product-title-row">
          <div>
            <span class="price">${formatPrice(product.price)}</span>
            <span class="mrp">${formatPrice(product.mrp)}</span>
          </div>
          <span class="discount">${product.discount}% off</span>
        </div>
        <div class="product-meta">
          <select class="size-select" aria-label="Choose size for ${product.name}" data-size-for="${product.id}">
            ${product.sizes.map((size) => `<option value="${size}">${size}</option>`).join("")}
          </select>
          <button class="button primary small" type="button" data-action="add-to-cart" data-product-id="${product.id}">
            Add
          </button>
        </div>
      </div>
    </article>
  `;
}

export function productGrid(products) {
  if (!products.length) {
    return `<div class="empty-state panel">No products found. Try another section or clear the search.</div>`;
  }

  return `<div class="product-grid">${products.map(productCard).join("")}</div>`;
}

export function quickViewModal(product) {
  return `
    <div class="modal-backdrop" data-action="close-modal">
      <section class="modal" role="dialog" aria-modal="true" aria-label="${product.name}">
        <div class="modal-layout">
          <img src="${product.image}" alt="${product.name}" />
          <div class="modal-content">
            <div class="close-row">
              <button class="icon-button" type="button" data-action="close-modal" aria-label="Close" title="Close">X</button>
            </div>
            <p class="section-kicker">${product.badge || "New"}</p>
            <h2>${product.name}</h2>
            <p class="muted">${product.description}</p>
            <div class="summary-row">
              <span>Price</span>
              <strong>${formatPrice(product.price)}</strong>
            </div>
            <div class="summary-row">
              <span>MRP</span>
              <span class="mrp">${formatPrice(product.mrp)}</span>
            </div>
            <div class="summary-row">
              <span>Color</span>
              <strong>${product.color}</strong>
            </div>
            <div class="summary-row">
              <span>Stock</span>
              <strong>${product.stock} pieces</strong>
            </div>
            <div class="field" style="margin: 16px 0;">
              <label for="quick-size">Size</label>
              <select id="quick-size" data-size-for="${product.id}">
                ${product.sizes.map((size) => `<option value="${size}">${size}</option>`).join("")}
              </select>
            </div>
            <button class="button primary" type="button" data-action="add-to-cart" data-product-id="${product.id}">
              Add to cart
            </button>
          </div>
        </div>
      </section>
    </div>
  `;
}

export function renderBreadcrumb(label) {
  return `
    <div class="container section tight">
      <p class="muted" style="margin-bottom: 0;"><a href="#/">Home</a> / ${label}</p>
    </div>
  `;
}
