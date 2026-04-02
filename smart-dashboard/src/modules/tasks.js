// tasks.js — модуль задач (CRUD)

import { apiFetch } from "../core/authService.js";
import { renderContent } from "../core/uiContainer.js";

let tasks = [];

export async function initTasks() {
  await loadTasks();
  renderTasks();
}

async function loadTasks() {
  try {
    const data = await apiFetch("/tasks");
    tasks = Array.isArray(data) ? data : [];
    // Сохраняем в localStorage как offline-кэш
    localStorage.setItem("tasks_cache", JSON.stringify(tasks));
  } catch {
    // offline — берём из кэша
    const cached = localStorage.getItem("tasks_cache");
    tasks = cached ? JSON.parse(cached) : [];
  }
}

function renderTasks() {
  const priorities = { high: "🔴", medium: "🟡", low: "🟢" };

  renderContent(`
    <div class="module tasks-module">
      <div class="module-header">
        <h2>📋 Задачи</h2>
        <div class="add-form">
          <input id="task-input" type="text" placeholder="Новая задача..." />
          <select id="task-priority">
            <option value="medium">🟡 Средний</option>
            <option value="high">🔴 Высокий</option>
            <option value="low">🟢 Низкий</option>
          </select>
          <button onclick="window._addTask()">Добавить</button>
        </div>
      </div>
      <ul class="task-list">
        ${tasks.length === 0 ? '<li class="empty">Задач нет 🎉</li>' : ""}
        ${tasks.map(t => `
          <li class="task-item ${t.done ? "done" : ""}" data-id="${t.id}">
            <span class="priority">${priorities[t.priority] || "🟡"}</span>
            <input type="checkbox" ${t.done ? "checked" : ""}
              onchange="window._toggleTask(${t.id}, this.checked)" />
            <span class="task-title">${escHtml(t.title)}</span>
            <button class="btn-delete" onclick="window._deleteTask(${t.id})">✕</button>
          </li>
        `).join("")}
      </ul>
      <p class="stats">Выполнено: ${tasks.filter(t => t.done).length} / ${tasks.length}</p>
    </div>
  `);

  window._addTask = async () => {
    const input = document.getElementById("task-input");
    const priority = document.getElementById("task-priority").value;
    const title = input.value.trim();
    if (!title) return;

    const task = await apiFetch("/tasks", {
      method: "POST",
      body: JSON.stringify({ title, priority }),
    });
    tasks.unshift(task);
    localStorage.setItem("tasks_cache", JSON.stringify(tasks));
    renderTasks();
  };

  window._toggleTask = async (id, done) => {
    const updated = await apiFetch(`/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify({ done }),
    });
    tasks = tasks.map(t => (t.id === id ? updated : t));
    localStorage.setItem("tasks_cache", JSON.stringify(tasks));
    renderTasks();
  };

  window._deleteTask = async (id) => {
    await apiFetch(`/tasks/${id}`, { method: "DELETE" });
    tasks = tasks.filter(t => t.id !== id);
    localStorage.setItem("tasks_cache", JSON.stringify(tasks));
    renderTasks();
  };
}

function escHtml(str) {
  return str.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
