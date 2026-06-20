const localData = new Map();

globalThis.window = {
  localStorage: {
    getItem: (key) => localData.get(key) || null,
    setItem: (key, value) => localData.set(key, value),
    removeItem: (key) => localData.delete(key)
  },
  dispatchEvent: () => {},
  addEventListener: () => {},
  CustomEvent: class CustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  }
};

globalThis.CustomEvent = globalThis.window.CustomEvent;

const auth = await import("../src/js/services/auth.js");
const catalog = await import("../src/js/services/catalog.js");
const cart = await import("../src/js/state/cartStore.js");
const components = await import("../src/js/ui/components.js");

catalog.resetCategories();
catalog.resetProducts();

auth.signIn({ email: "admin@shopcollection.local", password: "admin12345" });
if (!auth.isAdmin()) throw new Error("Demo admin login failed.");

const category = catalog.addCategory("Sportswear");
catalog.addSubcategory(category.id, "Track Pants");

const product = catalog.upsertProduct({
  name: "Test Track Pant",
  categoryId: category.id,
  subcategoryId: "track-pants",
  price: 999,
  mrp: 1499,
  stock: 8,
  sizes: "M, L",
  image: "assets/products/easy-chinos.png"
});

cart.addToCart(product.id, "M");
const totals = cart.getCartTotals();
if (totals.itemCount !== 1 || totals.subtotal !== 999) throw new Error("Cart totals are wrong.");

const order = cart.placeOrder(
  {
    name: "Demo Customer",
    phone: "9999999999",
    address: "Demo address",
    city: "Delhi",
    pinCode: "110001"
  },
  "Logic check"
);

const whatsAppUrl = cart.buildWhatsAppUrl(order);
if (!whatsAppUrl.startsWith("https://wa.me/")) throw new Error("WhatsApp URL was not generated.");

const renderedCard = components.productCard(product);
if (!renderedCard.includes("Test Track Pant")) throw new Error("Product card render failed.");

console.log("Logic check passed.");
