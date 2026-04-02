// authService.js — фронтенд слой для работы с API авторизации

const API_URL = window.location.hostname === "localhost"
  ? "http://localhost:4000/api"
  : "/api";

// ─── AUTH ────────────────────────────────────────────────────────────────────

export async function registerUser(email, password) {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return res.json();
}

export async function loginUser(email, password) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return res.json();
}

export function saveSession(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

export function getToken() {
  return localStorage.getItem("token");
}

export function getUser() {
  const u = localStorage.getItem("user");
  return u ? JSON.parse(u) : null;
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.reload();
}

export function isLoggedIn() {
  return !!getToken();
}

// ─── API HELPER ──────────────────────────────────────────────────────────────

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_URL}/data${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (res.status === 401) {
    logout();
    throw new Error("Сессия истекла, войдите снова");
  }

  return res.json();
}
