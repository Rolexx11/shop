import { addToCart, getCartTotals } from "./state/cartStore.js";
import { getProductById } from "./services/catalog.js";
import { signOut } from "./services/auth.js";
import { renderAdmin, mountAdmin } from "./pages/admin.js";
import { renderAccount, mountAccount } from "./pages/account.js";
import { renderCart, mountCart } from "./pages/cart.js";
import { renderHome } from "./pages/home.js";
import { mountShop, refreshShopView, renderShop, resetShopSubcategory, setShopSubcategory } from "./pages/shop.js";
import { quickViewModal, renderShell } from "./ui/components.js";
import { showToast } from "./ui/toast.js";

const shell = document.getElementById("shell");
let lastCategoryId = "";

function parseRoute() {
  const hash = window.location.hash.replace(/^#\/?/, "");
  const parts = hash.split("/").filter(Boolean);
  const first = parts[0] || "";

  if (!first) return { name: "home" };
  if (first === "shop") return { name: "shop", categoryId: parts[1] || "" };
  if (first === "cart") return { name: "cart" };
  if (first === "account") return { name: "account" };
  if (first === "admin") return { name: "admin" };

  return { name: "home" };
}

function renderRoute() {
  const route = parseRoute();
  if (route.name === "shop" && route.categoryId !== lastCategoryId) {
    resetShopSubcategory();
    lastCategoryId = route.categoryId || "";
  }

  shell.innerHTML = renderShell(route);
  const app = document.getElementById("app");

  if (route.name === "shop") {
    app.innerHTML = renderShop(route);
    mountShop(route);
  } else if (route.name === "cart") {
    app.innerHTML = renderCart();
    mountCart(renderRoute);
  } else if (route.name === "account") {
    app.innerHTML = renderAccount();
    mountAccount(renderRoute);
  } else if (route.name === "admin") {
    app.innerHTML = renderAdmin();
    mountAdmin(renderRoute);
  } else {
    app.innerHTML = renderHome();
  }

  updateCartCount();
  window.scrollTo({ top: 0, behavior: "auto" });
}

function updateCartCount() {
  const count = document.getElementById("cart-count");
  if (count) count.textContent = String(getCartTotals().itemCount);
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;

  const action = target.dataset.action;

  if (action === "toggle-menu") {
    document.getElementById("main-nav")?.classList.toggle("open");
  }

  if (action === "logout") {
    signOut();
    showToast("Logged out.", "success");
    renderRoute();
  }

  if (action === "filter-subcategory") {
    setShopSubcategory(target.dataset.subcategoryId);
    const route = parseRoute();
    if (route.name === "shop") {
      refreshShopView(route);
      return;
    }
    renderRoute();
    return;
  }

  if (action === "add-to-cart") {
    const productId = target.dataset.productId;
    const scope = target.closest(".product-card, .modal");
    const size = scope?.querySelector(`[data-size-for="${productId}"]`)?.value;
    try {
      addToCart(productId, size);
      showToast("Added to cart.", "success");
      updateCartCount();
    } catch (error) {
      showToast(error.message, "error");
    }
  }

  if (action === "quick-view") {
    const product = getProductById(target.dataset.productId);
    if (!product) return;
    document.body.insertAdjacentHTML("beforeend", quickViewModal(product));
  }

  if (action === "close-modal") {
    const backdrop = target.classList.contains("modal-backdrop") ? target : target.closest(".modal-backdrop");
    backdrop?.remove();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    document.querySelector(".modal-backdrop")?.remove();
  }
});

window.addEventListener("hashchange", renderRoute);
window.addEventListener("cart:changed", updateCartCount);
window.addEventListener("auth:changed", renderRoute);

if (!window.location.hash) {
  window.location.hash = "#/";
} else {
  renderRoute();
}
