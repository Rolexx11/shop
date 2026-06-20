import { DEMO_ASSETS } from "../config.js";
import { getCurrentUser, isAdmin, signIn } from "../services/auth.js";
import {
  addCategory,
  addSubcategory,
  getCategories,
  getProducts,
  removeProduct,
  resetCategories,
  resetProducts,
  upsertProduct
} from "../services/catalog.js";
import { getOrders } from "../state/cartStore.js";
import { formatPrice, renderBreadcrumb } from "../ui/components.js";
import { showToast } from "../ui/toast.js";

let editingProductId = "";
let selectedAsset = DEMO_ASSETS[0];

export function renderAdmin() {
  const user = getCurrentUser();
  if (!user) {
    return `
      ${renderBreadcrumb("Admin")}
      <section class="section tight">
        <div class="container">
          <div class="split">
            <div>
              <p class="section-kicker">Owner</p>
              <h1 style="font-size: clamp(2.2rem, 5vw, 4.4rem);">Admin Login</h1>
              <p class="muted">Login with the demo owner account now. Later, Firebase can protect this route with real authentication.</p>
            </div>
            <div class="panel">
              <div class="panel-header"><h2>Login</h2></div>
              <div class="panel-body">
                <form id="admin-login-form" class="form-grid">
                  <div class="field full">
                    <label for="admin-email">Email</label>
                    <input id="admin-email" name="email" type="email" value="admin@shopcollection.local" required />
                  </div>
                  <div class="field full">
                    <label for="admin-password">Password</label>
                    <input id="admin-password" name="password" type="password" value="admin12345" required />
                  </div>
                  <div class="field full">
                    <button class="button primary" type="submit">Login as owner</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (!isAdmin(user)) {
    return `
      ${renderBreadcrumb("Admin")}
      <section class="section tight">
        <div class="container">
          <div class="empty-state panel">This account is not an admin. Login with the configured owner email.</div>
        </div>
      </section>
    `;
  }

  const products = getProducts();
  const categories = getCategories();
  const orders = getOrders();
  const editingProduct = products.find((product) => product.id === editingProductId);
  selectedAsset = editingProduct?.image || selectedAsset;

  return `
    ${renderBreadcrumb("Admin")}
    <section class="section tight">
      <div class="container">
        <div class="section-header">
          <div>
            <p class="section-kicker">Owner dashboard</p>
            <h1 style="font-size: clamp(2.2rem, 5vw, 4.4rem);">Manage Store</h1>
          </div>
          <div class="actions-row">
            <button class="button" type="button" data-action="reset-demo">Reset demo</button>
            <a class="button" href="#/shop">View shop</a>
          </div>
        </div>

        <div class="metric-grid">
          <div class="metric"><span>Products</span><strong>${products.length}</strong></div>
          <div class="metric"><span>Sections</span><strong>${categories.length}</strong></div>
          <div class="metric"><span>Orders</span><strong>${orders.length}</strong></div>
        </div>

        <div class="admin-grid">
          ${renderProductForm(categories, editingProduct)}
          <div>
            ${renderCategoryStudio(categories)}
            ${renderProductTable(products, categories)}
          </div>
        </div>
      </div>
    </section>
  `;
}

export function mountAdmin(renderRoute) {
  document.getElementById("admin-login-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      signIn({ email: form.get("email"), password: form.get("password") });
      showToast("Owner login successful.", "success");
      renderRoute();
    } catch (error) {
      showToast(error.message, "error");
    }
  });

  document.getElementById("product-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      upsertProduct({
        id: form.get("id"),
        name: form.get("name"),
        categoryId: form.get("categoryId"),
        subcategoryId: form.get("subcategoryId"),
        price: form.get("price"),
        mrp: form.get("mrp"),
        stock: form.get("stock"),
        color: form.get("color"),
        badge: form.get("badge"),
        sizes: form.get("sizes"),
        image: form.get("image"),
        description: form.get("description")
      });
      editingProductId = "";
      showToast("Product saved.", "success");
      renderRoute();
    } catch (error) {
      showToast(error.message, "error");
    }
  });

  document.getElementById("category-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      addCategory(form.get("categoryName"));
      showToast("Section created.", "success");
      renderRoute();
    } catch (error) {
      showToast(error.message, "error");
    }
  });

  document.getElementById("subcategory-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      addSubcategory(form.get("categoryId"), form.get("subcategoryName"));
      showToast("Subsection created.", "success");
      renderRoute();
    } catch (error) {
      showToast(error.message, "error");
    }
  });

  document.getElementById("product-category")?.addEventListener("change", renderSubcategoryOptions);

  document.querySelectorAll("[data-action='select-asset']").forEach((button) => {
    button.addEventListener("click", () => {
      selectedAsset = button.dataset.asset;
      document.getElementById("product-image").value = selectedAsset;
      document.querySelectorAll("[data-action='select-asset']").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
    });
  });

  document.querySelectorAll("[data-action='edit-product']").forEach((button) => {
    button.addEventListener("click", () => {
      editingProductId = button.dataset.productId;
      renderRoute();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  document.querySelectorAll("[data-action='delete-product']").forEach((button) => {
    button.addEventListener("click", () => {
      if (!window.confirm("Delete this product?")) return;
      removeProduct(button.dataset.productId);
      showToast("Product deleted.", "success");
      renderRoute();
    });
  });

  document.querySelector("[data-action='cancel-edit']")?.addEventListener("click", () => {
    editingProductId = "";
    renderRoute();
  });

  document.querySelector("[data-action='reset-demo']")?.addEventListener("click", () => {
    if (!window.confirm("Reset demo categories and products?")) return;
    resetCategories();
    resetProducts();
    editingProductId = "";
    showToast("Demo data reset.", "success");
    renderRoute();
  });
}

function renderProductForm(categories, product) {
  const firstCategory = categories[0];
  const currentCategoryId = product?.categoryId || firstCategory?.id || "";
  const currentCategory = categories.find((category) => category.id === currentCategoryId) || firstCategory;
  const currentSubcategoryId = product?.subcategoryId || currentCategory?.subcategories?.[0]?.id || "";

  return `
    <div class="panel">
      <div class="panel-header">
        <h2>${product ? "Edit product" : "Add product"}</h2>
      </div>
      <div class="panel-body">
        <form id="product-form" class="form-grid">
          <input type="hidden" name="id" value="${product?.id || ""}" />
          <div class="field full">
            <label for="product-name">Product name</label>
            <input id="product-name" name="name" value="${product?.name || ""}" required />
          </div>
          <div class="field">
            <label for="product-category">Section</label>
            <select id="product-category" name="categoryId" required>
              ${categories
                .map(
                  (category) => `<option value="${category.id}" ${currentCategoryId === category.id ? "selected" : ""}>${category.name}</option>`
                )
                .join("")}
            </select>
          </div>
          <div class="field">
            <label for="product-subcategory">Subsection</label>
            <select id="product-subcategory" name="subcategoryId" data-current="${currentSubcategoryId}" required>
              ${currentCategory.subcategories
                .map(
                  (sub) => `<option value="${sub.id}" ${currentSubcategoryId === sub.id ? "selected" : ""}>${sub.name}</option>`
                )
                .join("")}
            </select>
          </div>
          <div class="field">
            <label for="product-price">Selling price</label>
            <input id="product-price" name="price" type="number" min="1" value="${product?.price || ""}" required />
          </div>
          <div class="field">
            <label for="product-mrp">MRP</label>
            <input id="product-mrp" name="mrp" type="number" min="1" value="${product?.mrp || ""}" required />
          </div>
          <div class="field">
            <label for="product-stock">Stock</label>
            <input id="product-stock" name="stock" type="number" min="0" value="${product?.stock || 10}" />
          </div>
          <div class="field">
            <label for="product-color">Color</label>
            <input id="product-color" name="color" value="${product?.color || ""}" />
          </div>
          <div class="field">
            <label for="product-badge">Badge</label>
            <input id="product-badge" name="badge" value="${product?.badge || "New"}" />
          </div>
          <div class="field">
            <label for="product-sizes">Sizes</label>
            <input id="product-sizes" name="sizes" value="${product?.sizes?.join(", ") || "S, M, L"}" />
          </div>
          <div class="field full">
            <label for="product-image">Image path</label>
            <input id="product-image" name="image" value="${product?.image || selectedAsset}" />
          </div>
          <div class="field full">
            <label>Demo image choices</label>
            <div class="asset-choices">
              ${DEMO_ASSETS.map(
                (asset) => `
                  <button type="button" class="${(product?.image || selectedAsset) === asset ? "active" : ""}" data-action="select-asset" data-asset="${asset}">
                    <img src="${asset}" alt="Demo asset" />
                  </button>
                `
              ).join("")}
            </div>
          </div>
          <div class="field full">
            <label for="product-description">Description</label>
            <textarea id="product-description" name="description" rows="3">${product?.description || ""}</textarea>
          </div>
          <div class="field full">
            <div class="actions-row">
              <button class="button primary" type="submit">${product ? "Save changes" : "Add product"}</button>
              ${product ? `<button class="button" type="button" data-action="cancel-edit">Cancel</button>` : ""}
            </div>
          </div>
        </form>
      </div>
    </div>
  `;
}

function renderCategoryStudio(categories) {
  return `
    <div class="panel" style="margin-bottom: 20px;">
      <div class="panel-header"><h2>Section Studio</h2></div>
      <div class="panel-body">
        <div class="form-grid">
          <form id="category-form" class="field">
            <label for="category-name">New section</label>
            <input id="category-name" name="categoryName" placeholder="Example: Sportswear" required />
            <button class="button small primary" type="submit">Create section</button>
          </form>
          <form id="subcategory-form" class="field">
            <label for="subcategory-parent">New subsection</label>
            <select id="subcategory-parent" name="categoryId">
              ${categories.map((category) => `<option value="${category.id}">${category.name}</option>`).join("")}
            </select>
            <input name="subcategoryName" placeholder="Example: Track Pants" required />
            <button class="button small primary" type="submit">Create subsection</button>
          </form>
        </div>
      </div>
    </div>
  `;
}

function renderProductTable(products, categories) {
  const categoryMap = Object.fromEntries(categories.map((category) => [category.id, category.name]));
  return `
    <div class="panel">
      <div class="panel-header"><h2>Products</h2></div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Section</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${products
              .map(
                (product) => `
                  <tr>
                    <td>
                      <strong>${product.name}</strong>
                      <p class="muted" style="margin-bottom: 0;">${product.id}</p>
                    </td>
                    <td>${categoryMap[product.categoryId] || product.categoryId}</td>
                    <td>${formatPrice(product.price)}</td>
                    <td>${product.stock}</td>
                    <td>
                      <div class="actions-row">
                        <button class="button small" type="button" data-action="edit-product" data-product-id="${product.id}">Edit</button>
                        <button class="button small danger" type="button" data-action="delete-product" data-product-id="${product.id}">Delete</button>
                      </div>
                    </td>
                  </tr>
                `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderSubcategoryOptions() {
  const categories = getCategories();
  const categoryId = document.getElementById("product-category").value;
  const subcategorySelect = document.getElementById("product-subcategory");
  const category = categories.find((item) => item.id === categoryId);
  subcategorySelect.innerHTML = category.subcategories
    .map((sub) => `<option value="${sub.id}">${sub.name}</option>`)
    .join("");
}
