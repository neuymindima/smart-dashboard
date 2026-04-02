// uiContainer.js — инициализация и рендер основного UI

import { navigate } from "./router.js";
import { isLoggedIn, getUser, logout } from "./authService.js";

export function initUI() {
  renderNav();
  renderAuthCheck();
}

function renderNav() {
  const nav = document.getElementById("nav");
  if (!nav) return;

  const user = getUser();

  nav.innerHTML = `
    <div class="nav-brand">📊 Smart Dashboard</div>
    <div class="nav-links">
      <button onclick="window._navigate('/tasks')">📋 Задачи</button>
      <button onclick="window._navigate('/notes')">📝 Заметки</button>
      <button onclick="window._navigate('/tracker')">🔥 Трекер</button>
    </div>
    <div class="nav-user">
      ${user ? `<span>${user.email}</span> <button onclick="window._logout()">Выйти</button>` : ""}
      <button onclick="window._toggleTheme()">🌙</button>
    </div>
  `;
}

function renderAuthCheck() {
  if (!isLoggedIn()) {
    showAuthForm();
  }
}

function showAuthForm() {
  const app = document.getElementById("app");
  if (!app) return;

  app.innerHTML = `
    <div class="auth-container">
      <h2>🔐 Вход в Smart Dashboard</h2>
      <div class="tabs">
        <button class="tab active" onclick="showTab('login')">Войти</button>
        <button class="tab" onclick="showTab('register')">Регистрация</button>
      </div>

      <div id="tab-login" class="tab-content">
        <input id="login-email" type="email" placeholder="Email" />
        <input id="login-password" type="password" placeholder="Пароль" />
        <button onclick="window._doLogin()">Войти</button>
        <p id="login-error" class="error"></p>
      </div>

      <div id="tab-register" class="tab-content" style="display:none">
        <input id="reg-email" type="email" placeholder="Email" />
        <input id="reg-password" type="password" placeholder="Пароль (мин. 6 симв.)" />
        <button onclick="window._doRegister()">Зарегистрироваться</button>
        <p id="reg-error" class="error"></p>
      </div>
    </div>
  `;

  window.showTab = (tab) => {
    document.querySelectorAll(".tab-content").forEach(el => el.style.display = "none");
    document.querySelectorAll(".tab").forEach(el => el.classList.remove("active"));
    document.getElementById(`tab-${tab}`).style.display = "flex";
    event.target.classList.add("active");
  };
}

export function renderContent(html) {
  const app = document.getElementById("app");
  if (app) app.innerHTML = html;
}

// Глобальные хелперы для inline onclick
window._navigate = navigate;
window._logout = logout;
window._toggleTheme = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
};

// Восстановить тему при загрузке
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
}
