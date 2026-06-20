import { defaultCategories } from "../data/categories.js";
import { defaultProducts } from "../data/products.js";
import { makeId, readData, slugify, writeData } from "./storage.js";

const PRODUCT_KEY = "products";
const CATEGORY_KEY = "categories";

export function getCategories() {
  return readData(CATEGORY_KEY, defaultCategories);
}

export function saveCategories(categories) {
  return writeData(CATEGORY_KEY, categories);
}

export function resetCategories() {
  return saveCategories(defaultCategories);
}

export function getProducts() {
  return readData(PRODUCT_KEY, defaultProducts);
}

export function saveProducts(products) {
  return writeData(PRODUCT_KEY, products);
}

export function resetProducts() {
  return saveProducts(defaultProducts);
}

export function getProductById(productId) {
  return getProducts().find((product) => product.id === productId);
}

export function getCategoryById(categoryId) {
  return getCategories().find((category) => category.id === categoryId);
}

export function getSubcategoryName(categoryId, subcategoryId) {
  const category = getCategoryById(categoryId);
  return category?.subcategories?.find((item) => item.id === subcategoryId)?.name || "General";
}

export function filterProducts(products, filters = {}) {
  const search = String(filters.search || "").trim().toLowerCase();
  let filtered = [...products];

  if (filters.categoryId && filters.categoryId !== "all") {
    filtered = filtered.filter((product) => product.categoryId === filters.categoryId);
  }

  if (filters.subcategoryId && filters.subcategoryId !== "all") {
    filtered = filtered.filter((product) => product.subcategoryId === filters.subcategoryId);
  }

  if (filters.size && filters.size !== "all") {
    filtered = filtered.filter((product) => product.sizes.includes(filters.size));
  }

  if (search) {
    filtered = filtered.filter((product) => {
      const haystack = [
        product.name,
        product.description,
        product.color,
        product.badge,
        product.categoryId,
        product.subcategoryId
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(search);
    });
  }

  if (filters.sort === "price-low") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (filters.sort === "price-high") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (filters.sort === "discount") {
    filtered.sort((a, b) => b.discount - a.discount);
  } else {
    filtered.sort((a, b) => Number(b.badge === "New" || b.badge === "New drop") - Number(a.badge === "New" || a.badge === "New drop"));
  }

  return filtered;
}

export function upsertProduct(input) {
  const products = getProducts();
  const normalized = normalizeProduct(input);
  const existingIndex = products.findIndex((product) => product.id === normalized.id);

  if (existingIndex >= 0) {
    products[existingIndex] = normalized;
  } else {
    products.unshift(normalized);
  }

  saveProducts(products);
  return normalized;
}

export function removeProduct(productId) {
  const nextProducts = getProducts().filter((product) => product.id !== productId);
  saveProducts(nextProducts);
}

export function addCategory(name) {
  const categories = getCategories();
  const id = slugify(name);
  if (!id) throw new Error("Enter a valid section name.");
  if (categories.some((category) => category.id === id)) return getCategoryById(id);

  const category = {
    id,
    name: name.trim(),
    summary: `${name.trim()} collection section.`,
    accent: "#007f73",
    subcategories: [{ id: "general", name: "General" }]
  };

  categories.push(category);
  saveCategories(categories);
  return category;
}

export function addSubcategory(categoryId, name) {
  const categories = getCategories();
  const category = categories.find((item) => item.id === categoryId);
  if (!category) throw new Error("Choose a valid section first.");

  const id = slugify(name);
  if (!id) throw new Error("Enter a valid subsection name.");
  if (!category.subcategories.some((item) => item.id === id)) {
    category.subcategories.push({ id, name: name.trim() });
    saveCategories(categories);
  }

  return category.subcategories.find((item) => item.id === id);
}

export function getAllSizes(products = getProducts()) {
  return [...new Set(products.flatMap((product) => product.sizes))].sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true })
  );
}

function normalizeProduct(input) {
  const categoryId = input.categoryId || "new-arrivals";
  const subcategoryId = input.subcategoryId || "weekend";
  const name = String(input.name || "").trim();
  const id = input.id || slugify(name) || makeId("product");
  const price = Number(input.price) || 0;
  const mrp = Number(input.mrp) || price;
  const discount = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : Number(input.discount) || 0;
  const sizes = Array.isArray(input.sizes)
    ? input.sizes
    : String(input.sizes || "Free")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

  if (!name) throw new Error("Product name is required.");
  if (!price) throw new Error("Product price is required.");

  return {
    id,
    name,
    categoryId,
    subcategoryId,
    price,
    mrp,
    discount,
    sizes: sizes.length ? sizes : ["Free"],
    color: String(input.color || "Assorted").trim(),
    stock: Number(input.stock) || 0,
    badge: String(input.badge || "New").trim(),
    image: String(input.image || "assets/products/oversized-tee.png").trim(),
    description: String(input.description || "Comfortable clothing piece from Shop Collection.").trim()
  };
}
