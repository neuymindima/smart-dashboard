// tracker.js — модуль привычек (стрики и очки)

import { apiFetch } from "../core/authService.js";
import { renderContent } from "../core/uiContainer.js";

let habits = [];

export async function initTracker() {
  await loadHabits();
  renderTracker();
}

async function loadHabits() {
  try {
    const data = await apiFetch("/tracker");
    habits = Array.isArray(data) ? data : [];
    localStorage.setItem("tracker_cache", JSON.stringify(habits));
  } catch {
    const cached = localStorage.getItem("tracker_cache");
    habits = cached ? JSON.parse(cached) : [];
  }
}

function renderTracker() {
  const totalPoints = habits.reduce((s, h) => s + (h.points || 0), 0);
  const maxStreak = habits.reduce((m, h) => Math.max(m, h.streak || 0), 0);

  renderContent(`
    <div class="module tracker-module">
      <div class="module-header">
        <h2>🔥 Трекер привычек</h2>
        <div class="stats-bar">
          <span>⭐ Очков: <b>${totalPoints}</b></span>
          <span>🔥 Макс. стрик: <b>${maxStreak}</b> дней</span>
        </div>
      </div>
      <div class="add-form">
        <input id="habit-input" type="text" placeholder="Новая привычка..." />
        <button onclick="window._addHabit()">Добавить</button>
      </div>
      <div class="habits-list">
        ${habits.length === 0 ? '<p class="empty">Добавь первую привычку! 💪</p>' : ""}
        ${habits.map(h => `
          <div class="habit-card" data-id="${h.id}">
            <div class="habit-info">
              <span class="habit-name">${escHtml(h.habit)}</span>
              <div class="habit-stats">
                <span>🔥 ${h.streak || 0} дней</span>
                <span>⭐ ${h.points || 0} очков</span>
              </div>
            </div>
            <div class="habit-actions">
              <button class="btn-check" onclick="window._checkHabit(${h.id})">✅ Выполнено!</button>
              <button class="btn-delete" onclick="window._deleteHabit(${h.id})">✕</button>
            </div>
            ${h.streak >= 7 ? '<div class="badge">🏆 Недельный стрик!</div>' : ""}
            ${h.streak >= 30 ? '<div class="badge">👑 30 дней!</div>' : ""}
          </div>
        `).join("")}
      </div>
    </div>
  `);

  window._addHabit = async () => {
    const input = document.getElementById("habit-input");
    const habit = input.value.trim();
    if (!habit) return;
    const created = await apiFetch("/tracker", {
      method: "POST",
      body: JSON.stringify({ habit }),
    });
    habits.unshift(created);
    localStorage.setItem("tracker_cache", JSON.stringify(habits));
    renderTracker();
  };

  window._checkHabit = async (id) => {
    const updated = await apiFetch(`/tracker/${id}/check`, { method: "POST" });
    habits = habits.map(h => (h.id === id ? updated : h));
    localStorage.setItem("tracker_cache", JSON.stringify(habits));
    // Анимация награды
    showReward(updated);
    renderTracker();
  };

  window._deleteHabit = async (id) => {
    if (!confirm("Удалить привычку?")) return;
    await apiFetch(`/tracker/${id}`, { method: "DELETE" });
    habits = habits.filter(h => h.id !== id);
    localStorage.setItem("tracker_cache", JSON.stringify(habits));
    renderTracker();
  };
}

function showReward(habit) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `🎉 +10 очков! Стрик: ${habit.streak} дней 🔥`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function escHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
