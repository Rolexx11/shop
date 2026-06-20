import { SHOP_CONFIG } from "../config.js";
import { PROFILE_AVATARS } from "../config.js";
import { makeId, readData, removeData, writeData } from "./storage.js";

const USERS_KEY = "users";
const SESSION_KEY = "session";

export function getCurrentUser() {
  return readData(SESSION_KEY, null);
}

export function getUsers() {
  return readData(USERS_KEY, []);
}

export function signUp({ name, email, password }) {
  const users = getUsers();
  const cleanEmail = normalizeEmail(email);
  if (!cleanEmail) throw new Error("Email is required.");
  if (!password || password.length < 6) throw new Error("Password should be at least 6 characters.");
  if (users.some((user) => user.email === cleanEmail)) throw new Error("Account already exists.");

  const user = {
    id: makeId("user"),
    name: String(name || "Customer").trim(),
    email: cleanEmail,
    password,
    phone: "",
    address: "",
    city: "",
    pinCode: "",
    avatar: PROFILE_AVATARS[0],
    role: isConfiguredAdmin(cleanEmail) ? "admin" : "customer"
  };

  users.push(user);
  writeData(USERS_KEY, users);
  return setSession(safeUser(user));
}

export function signIn({ email, password }) {
  const users = getUsers();
  const cleanEmail = normalizeEmail(email);
  let user = users.find((item) => item.email === cleanEmail);

  if (!user && isConfiguredAdmin(cleanEmail) && password === SHOP_CONFIG.demoAdminPassword) {
    user = {
      id: "demo-admin",
      name: "Shop Owner",
      email: cleanEmail,
      password,
      phone: "",
      address: "",
      city: "",
      pinCode: "",
      avatar: PROFILE_AVATARS[0],
      role: "admin"
    };
    users.push(user);
    writeData(USERS_KEY, users);
  }

  if (!user || user.password !== password) throw new Error("Invalid email or password.");
  return setSession(safeUser(user));
}

export function signOut() {
  removeData(SESSION_KEY);
}

export function updateProfile(updates) {
  const session = getCurrentUser();
  if (!session) throw new Error("Please login first.");

  const users = getUsers();
  const index = users.findIndex((user) => user.id === session.id);
  if (index === -1) throw new Error("User record not found.");

  users[index] = {
    ...users[index],
    name: String(updates.name || users[index].name).trim(),
    phone: String(updates.phone || "").trim(),
    address: String(updates.address || "").trim(),
    city: String(updates.city || "").trim(),
    pinCode: String(updates.pinCode || "").trim(),
    avatar: PROFILE_AVATARS.includes(updates.avatar) ? updates.avatar : users[index].avatar || PROFILE_AVATARS[0]
  };

  writeData(USERS_KEY, users);
  return setSession(safeUser(users[index]));
}

export function isAdmin(user = getCurrentUser()) {
  return Boolean(user?.role === "admin" || isConfiguredAdmin(user?.email));
}

function setSession(user) {
  writeData(SESSION_KEY, user);
  window.dispatchEvent(new CustomEvent("auth:changed", { detail: user }));
  return user;
}

function safeUser(user) {
  const { password, ...safe } = user;
  safe.avatar = safe.avatar || PROFILE_AVATARS[0];
  return safe;
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function isConfiguredAdmin(email) {
  return SHOP_CONFIG.adminEmails.includes(normalizeEmail(email));
}
