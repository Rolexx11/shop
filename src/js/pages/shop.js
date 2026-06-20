import {
  filterProducts,
  getAllSizes,
  getCategories,
  getCategoryById,
  getProducts
} from "../services/catalog.js";
import { productGrid } from "../ui/components.js";

let shopState = {
  search: "",
  sort: "featured",
  subcategoryId: "all",
  size: "all"
};

let currentRoute = null;

function getFilteredProducts(route) {
  const products = getProducts();
  const category = route.categoryId ? getCategoryById(route.categoryId) : null;
  const categoryId = category?.id || "all";
  return filterProducts(products, { ...shopState, categoryId });
}

function updateSubcategoryChips() {
  document.querySelectorAll(".shop-chip-scroll [data-subcategory-id]").forEach((button) => {
    button.classList.toggle("active", button.dataset.subcategoryId === shopState.subcategoryId);
  });
}

export function refreshShopView(route = currentRoute) {
  if (!route || route.name !== "shop") return;

  currentRoute = route;
  const filteredProducts = getFilteredProducts(route);
  const resultsEl = document.getElementById("shop-results");
  const countEl = document.querySelector(".shop-count");

  if (resultsEl) {
    resultsEl.innerHTML = productGrid(filteredProducts);
  }

  if (countEl) {
    countEl.textContent = ` · ${filteredProducts.length} product${filteredProducts.length === 1 ? "" : "s"}`;
  }

  updateSubcategoryChips();
}

export function renderShop(route) {
  currentRoute = route;
  const products = getProducts();
  const categories = getCategories();
  const category = route.categoryId ? getCategoryById(route.categoryId) : null;
  const filteredProducts = getFilteredProducts(route);
  const sizes = getAllSizes(products);
  const subcategories = category
    ? category.subcategories
    : categories.flatMap((item) => item.subcategories.map((sub) => ({ ...sub, categoryName: item.name })));

  const pageTitle = category?.name || "All Products";

  return `
    <section class="section shop-page">
      <div class="container">
        <div class="shop-head">
          <p class="shop-breadcrumb muted"><a href="#/">Home</a> / ${pageTitle}</p>
          <h1 class="shop-title">${pageTitle}<span class="shop-count"> · ${filteredProducts.length} product${filteredProducts.length === 1 ? "" : "s"}</span></h1>
        </div>

        <div class="shop-toolbar">
          <input id="shop-search" type="search" placeholder="Search products" value="${shopState.search}" aria-label="Search products" autocomplete="off" />
          <div class="chip-row shop-chip-scroll">
            <button class="chip ${shopState.subcategoryId === "all" ? "active" : ""}" type="button" data-action="filter-subcategory" data-subcategory-id="all">
              All
            </button>
            ${subcategories
              .map(
                (sub) => `
                  <button class="chip ${shopState.subcategoryId === sub.id ? "active" : ""}" type="button" data-action="filter-subcategory" data-subcategory-id="${sub.id}">
                    ${sub.name}
                  </button>
                `
              )
              .join("")}
          </div>
          <div class="shop-filter-controls">
            <select id="shop-size" aria-label="Filter by size">
              <option value="all">All sizes</option>
              ${sizes.map((size) => `<option value="${size}" ${shopState.size === size ? "selected" : ""}>${size}</option>`).join("")}
            </select>
            <select id="shop-sort" aria-label="Sort products">
              <option value="featured" ${shopState.sort === "featured" ? "selected" : ""}>Featured</option>
              <option value="price-low" ${shopState.sort === "price-low" ? "selected" : ""}>Price low to high</option>
              <option value="price-high" ${shopState.sort === "price-high" ? "selected" : ""}>Price high to low</option>
              <option value="discount" ${shopState.sort === "discount" ? "selected" : ""}>Best discount</option>
            </select>
          </div>
        </div>

        <div id="shop-results">${productGrid(filteredProducts)}</div>
      </div>
    </section>
  `;
}

export function mountShop(route) {
  currentRoute = route;

  document.getElementById("shop-search")?.addEventListener("input", (event) => {
    shopState.search = event.target.value;
    refreshShopView(route);
  });

  document.getElementById("shop-size")?.addEventListener("change", (event) => {
    shopState.size = event.target.value;
    refreshShopView(route);
  });

  document.getElementById("shop-sort")?.addEventListener("change", (event) => {
    shopState.sort = event.target.value;
    refreshShopView(route);
  });
}

export function setShopSubcategory(subcategoryId) {
  shopState.subcategoryId = subcategoryId;
}

export function resetShopSubcategory() {
  shopState.subcategoryId = "all";
}
