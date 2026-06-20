const PREFIX = "shop-collection:";

let memoryStore = {};

function hasLocalStorage() {
  try {
    const testKey = `${PREFIX}test`;
    window.localStorage.setItem(testKey, "1");
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

const canUseLocalStorage = typeof window !== "undefined" && hasLocalStorage();

export function readData(key, fallback) {
  const fullKey = `${PREFIX}${key}`;
  const raw = canUseLocalStorage ? window.localStorage.getItem(fullKey) : memoryStore[fullKey];
  if (!raw) return structuredClone(fallback);

  try {
    return JSON.parse(raw);
  } catch {
    return structuredClone(fallback);
  }
}

export function writeData(key, value) {
  const fullKey = `${PREFIX}${key}`;
  const raw = JSON.stringify(value);
  if (canUseLocalStorage) {
    window.localStorage.setItem(fullKey, raw);
  } else {
    memoryStore[fullKey] = raw;
  }
  return value;
}

export function removeData(key) {
  const fullKey = `${PREFIX}${key}`;
  if (canUseLocalStorage) {
    window.localStorage.removeItem(fullKey);
  } else {
    delete memoryStore[fullKey];
  }
}

export function makeId(prefix = "item") {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

export function slugify(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
