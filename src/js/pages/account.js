import { PROFILE_AVATARS } from "../config.js";
import { getCurrentUser, signIn, signUp, updateProfile } from "../services/auth.js";
import { getOrders } from "../state/cartStore.js";
import { formatPrice, renderBreadcrumb } from "../ui/components.js";
import { showToast } from "../ui/toast.js";

let authMode = "login";
let selectedAvatar = "";

export function renderAccount() {
  const user = getCurrentUser();
  selectedAvatar = user?.avatar || selectedAvatar || PROFILE_AVATARS[0];
  return `
    ${renderBreadcrumb("Account")}
    <section class="section tight">
      <div class="container">
        <div class="section-header">
          <div>
            <p class="section-kicker">Customer</p>
            <h1 style="font-size: clamp(2.2rem, 5vw, 4.4rem);">${user ? "Your Profile" : "Login"}</h1>
          </div>
          ${user ? `<button class="button" type="button" data-action="logout">Logout</button>` : `<a class="button" href="#/admin">Admin login</a>`}
        </div>
        ${user ? renderProfile(user) : renderAuth()}
      </div>
    </section>
  `;
}

export function mountAccount(renderRoute) {
  document.querySelectorAll("[data-auth-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      authMode = button.dataset.authMode;
      renderRoute();
    });
  });

  document.getElementById("auth-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    try {
      if (authMode === "signup") {
        signUp({
          name: form.get("name"),
          email: form.get("email"),
          password: form.get("password")
        });
      } else {
        signIn({
          email: form.get("email"),
          password: form.get("password")
        });
      }
      showToast("Logged in successfully.", "success");
      renderRoute();
    } catch (error) {
      showToast(error.message, "error");
    }
  });

  document.getElementById("profile-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      updateProfile({
        name: form.get("name"),
        phone: form.get("phone"),
        address: form.get("address"),
        city: form.get("city"),
        pinCode: form.get("pinCode"),
        avatar: form.get("avatar")
      });
      showToast("Profile saved.", "success");
      renderRoute();
    } catch (error) {
      showToast(error.message, "error");
    }
  });

  document.querySelectorAll("[data-action='select-avatar']").forEach((button) => {
    button.addEventListener("click", () => {
      selectedAvatar = button.dataset.avatar;
      document.getElementById("profile-avatar").value = selectedAvatar;
      document.querySelectorAll("[data-action='select-avatar']").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
    });
  });
}

function renderAuth() {
  return `
    <div class="split">
      <div>
        <p class="muted">Create a local demo account or login as the demo admin. Firebase Authentication can replace this later without changing the storefront layout.</p>
        <div class="panel" style="margin-top: 20px;">
          <div class="panel-header">
            <h3>Demo admin</h3>
          </div>
          <div class="panel-body">
            <p><strong>Email:</strong> admin@shopcollection.local</p>
            <p><strong>Password:</strong> admin12345</p>
          </div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-header">
          <div class="auth-tabs">
            <button type="button" class="${authMode === "login" ? "active" : ""}" data-auth-mode="login">Login</button>
            <button type="button" class="${authMode === "signup" ? "active" : ""}" data-auth-mode="signup">Sign up</button>
          </div>
        </div>
        <div class="panel-body">
          <form id="auth-form" class="form-grid">
            ${
              authMode === "signup"
                ? `
                  <div class="field full">
                    <label for="auth-name">Name</label>
                    <input id="auth-name" name="name" autocomplete="name" required />
                  </div>
                `
                : ""
            }
            <div class="field full">
              <label for="auth-email">Email</label>
              <input id="auth-email" type="email" name="email" autocomplete="email" required />
            </div>
            <div class="field full">
              <label for="auth-password">Password</label>
              <input id="auth-password" type="password" name="password" autocomplete="current-password" required />
            </div>
            <div class="field full">
              <button class="button primary" type="submit">${authMode === "signup" ? "Create account" : "Login"}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;
}

function renderProfile(user) {
  const orders = getOrders();
  return `
    <div class="split">
      <div class="panel">
        <div class="panel-header">
          <h2>Profile</h2>
        </div>
        <div class="panel-body">
          <form id="profile-form" class="form-grid">
            <input id="profile-avatar" type="hidden" name="avatar" value="${selectedAvatar}" />
            <div class="field full">
              <label>Profile image</label>
              <div class="avatar-choices">
                ${PROFILE_AVATARS.map(
                  (avatar) => `
                    <button class="avatar-choice ${selectedAvatar === avatar ? "active" : ""}" type="button" data-action="select-avatar" data-avatar="${avatar}" aria-label="Choose profile image">
                      <img src="${avatar}" alt="Profile option" />
                    </button>
                  `
                ).join("")}
              </div>
            </div>
            <div class="field full">
              <label for="profile-name">Name</label>
              <input id="profile-name" name="name" value="${user.name || ""}" required />
            </div>
            <div class="field full">
              <label for="profile-email">Email</label>
              <input id="profile-email" value="${user.email}" disabled />
            </div>
            <div class="field">
              <label for="profile-phone">Phone</label>
              <input id="profile-phone" name="phone" value="${user.phone || ""}" />
            </div>
            <div class="field">
              <label for="profile-pin">PIN code</label>
              <input id="profile-pin" name="pinCode" value="${user.pinCode || ""}" />
            </div>
            <div class="field full">
              <label for="profile-address">Address</label>
              <textarea id="profile-address" name="address" rows="3">${user.address || ""}</textarea>
            </div>
            <div class="field full">
              <label for="profile-city">City</label>
              <input id="profile-city" name="city" value="${user.city || ""}" />
            </div>
            <div class="field full">
              <div class="actions-row">
                <button class="button primary" type="submit">Save profile</button>
                <button class="button" type="button" data-action="logout">Logout</button>
              </div>
            </div>
          </form>
        </div>
      </div>
      <div class="panel">
        <div class="panel-header">
          <h2>Order History</h2>
        </div>
        <div class="panel-body">
          ${
            orders.length
              ? orders.map(orderCard).join("")
              : `<div class="empty-state">Your WhatsApp orders will appear here after checkout.</div>`
          }
        </div>
      </div>
    </div>
  `;
}

function orderCard(order) {
  return `
    <div class="panel" style="box-shadow: none; margin-bottom: 12px;">
      <div class="panel-body">
        <strong>${order.id}</strong>
        <p class="muted">${new Date(order.createdAt).toLocaleString()}</p>
        <p>${order.items.length} line item${order.items.length === 1 ? "" : "s"} / ${formatPrice(order.totals.total)}</p>
        <span class="chip">${order.status}</span>
      </div>
    </div>
  `;
}
