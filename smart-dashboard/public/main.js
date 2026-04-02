// main.js — точка входа PWA

import { initUI } from "./src/core/uiContainer.js";
import { initRouter, registerRoute, navigate } from "./src/core/router.js";
import { isLoggedIn, loginUser, registerUser, saveSession } from "./src/core/authService.js";
import { initTasks } from "./src/modules/tasks.js";
import { initNotes } from "./src/modules/notes.js";
import { initTracker } from "./src/modules/tracker.js";

document.addEventListener("DOMContentLoaded", () => {
  initUI();

  if (!isLoggedIn()) {
    setupAuthHandlers();
    return;
  }

  registerRoutes();
  initRouter();
});

function registerRoutes() {
  registerRoute("/", () => navigate("/tasks"));
  registerRoute("/tasks", initTasks);
  registerRoute("/notes", initNotes);
  registerRoute("/tracker", initTracker);
}

function setupAuthHandlers() {
  window._doLogin = async () => {
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;
    const result = await loginUser(email, password);
    if (result.error) {
      document.getElementById("login-error").textContent = result.error;
    } else {
      saveSession(result.token, result.user);
      location.reload();
    }
  };

  window._doRegister = async () => {
    const email = document.getElementById("reg-email").value;
    const password = document.getElementById("reg-password").value;
    const result = await registerUser(email, password);
    if (result.error) {
      document.getElementById("reg-error").textContent = result.error;
    } else {
      saveSession(result.token, result.user);
      location.reload();
    }
  };
}

// Service Worker регистрация
if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("/src/serviceWorker.js")
    .then(() => console.log("✅ Service Worker registered"))
    .catch(console.error);
}
