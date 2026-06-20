import { getCategories, getProducts } from "../services/catalog.js";
import { productGrid } from "../ui/components.js";

export function renderHome() {
  const categories = getCategories();
  const products = getProducts();
  const featured = products.slice(0, 8);

  return `
    <section class="hero">
      <img src="assets/brand/hero-shop-collection.png" alt="Shop Collection clothing display" />
      <div class="hero-content">
        <p class="section-kicker">Clothing store starter</p>
        <h1>Shop Collection</h1>
        <p>Clean everyday fashion, simple WhatsApp checkout, and a built-in admin flow so you can start with demo products and replace them with your real catalog.</p>
        <div class="hero-actions">
          <a class="button primary" href="#/shop">Shop all</a>
          <a class="button secondary" href="#/admin">Open admin</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <p class="section-kicker">Sections</p>
            <h2>Build your catalog by section</h2>
          </div>
          <a class="button" href="#/shop">View all products</a>
        </div>
        <div class="category-grid">
          ${categories
            .map(
              (category) => `
                <a class="category-tile" style="--tile-accent: ${category.accent};" href="#/shop/${category.id}">
                  <h3>${category.name}</h3>
                  <p>${category.summary}</p>
                  <div class="chip-row">
                    ${category.subcategories
                      .slice(0, 4)
                      .map((sub) => `<span class="chip">${sub.name}</span>`)
                      .join("")}
                  </div>
                </a>
              `
            )
            .join("")}
        </div>
      </div>
    </section>

    <section class="section tight">
      <div class="container">
        <div class="section-header">
          <div>
            <p class="section-kicker">Featured</p>
            <h2>Ready demo products</h2>
          </div>
          <a class="button" href="#/shop/new-arrivals">New arrivals</a>
        </div>
        ${productGrid(featured)}
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="split">
          <div>
            <p class="section-kicker">Owner flow</p>
            <h2>Add products and new sections from admin</h2>
            <p class="muted">The admin panel lets you add a product, create a new section, create subsections, edit inventory, and reset demo data. Your later Firebase upgrade can keep the same product structure.</p>
          </div>
          <div class="panel">
            <div class="panel-header">
              <h3>Demo admin login</h3>
            </div>
            <div class="panel-body">
              <p><strong>Email:</strong> admin@shopcollection.local</p>
              <p><strong>Password:</strong> admin12345</p>
              <a class="button primary" href="#/admin">Manage store</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}
