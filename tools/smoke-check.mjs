import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const required = [
  "index.html",
  "src/js/app.js",
  "src/js/config.js",
  "src/js/data/categories.js",
  "src/js/data/products.js",
  "src/styles/styles.css",
  "assets/brand/hero-shop-collection.png"
];

const missing = required.filter((file) => !existsSync(join(root, file)));
const productImages = existsSync(join(root, "assets/products"))
  ? readdirSync(join(root, "assets/products")).filter((file) => file.endsWith(".png"))
  : [];
const avatarImages = existsSync(join(root, "assets/avatars"))
  ? readdirSync(join(root, "assets/avatars")).filter((file) => file.endsWith(".png"))
  : [];

const index = readFileSync(join(root, "index.html"), "utf8");
const app = readFileSync(join(root, "src/js/app.js"), "utf8");

if (missing.length) {
  throw new Error(`Missing required files: ${missing.join(", ")}`);
}

if (productImages.length < 12) {
  throw new Error(`Expected at least 12 product images, found ${productImages.length}`);
}

if (avatarImages.length < 6) {
  throw new Error(`Expected at least 6 avatar images, found ${avatarImages.length}`);
}

if (!index.includes('type="module"')) {
  throw new Error("index.html is not loading the module app.");
}

if (!app.includes("addToCart") || !app.includes("quickViewModal")) {
  throw new Error("Core storefront actions are not wired.");
}

console.log("Smoke check passed.");
