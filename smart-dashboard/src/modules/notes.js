// notes.js — модуль заметок (CRUD)

import { apiFetch } from "../core/authService.js";
import { renderContent } from "../core/uiContainer.js";

let notes = [];
let editingId = null;

export async function initNotes() {
  await loadNotes();
  renderNotes();
}

async function loadNotes() {
  try {
    const data = await apiFetch("/notes");
    notes = Array.isArray(data) ? data : [];
    localStorage.setItem("notes_cache", JSON.stringify(notes));
  } catch {
    const cached = localStorage.getItem("notes_cache");
    notes = cached ? JSON.parse(cached) : [];
  }
}

function renderNotes() {
  renderContent(`
    <div class="module notes-module">
      <div class="module-header">
        <h2>📝 Заметки</h2>
      </div>
      <div class="notes-editor">
        <input id="note-title" type="text" placeholder="Заголовок..." />
        <textarea id="note-content" placeholder="Текст заметки..."></textarea>
        <button onclick="window._saveNote()">${editingId ? "💾 Сохранить" : "➕ Добавить"}</button>
        ${editingId ? `<button onclick="window._cancelEdit()">Отмена</button>` : ""}
      </div>
      <div class="notes-list">
        ${notes.length === 0 ? '<p class="empty">Заметок нет ✏️</p>' : ""}
        ${notes.map(n => `
          <div class="note-card" data-id="${n.id}">
            <div class="note-header">
              <h3>${escHtml(n.title)}</h3>
              <div>
                <button onclick="window._editNote(${n.id})">✏️</button>
                <button onclick="window._deleteNote(${n.id})">🗑️</button>
              </div>
            </div>
            <p>${escHtml(n.content || "")}</p>
            <small>${new Date(n.created_at).toLocaleDateString("ru")}</small>
          </div>
        `).join("")}
      </div>
    </div>
  `);

  // Восстановить данные при редактировании
  if (editingId) {
    const note = notes.find(n => n.id === editingId);
    if (note) {
      document.getElementById("note-title").value = note.title;
      document.getElementById("note-content").value = note.content || "";
    }
  }

  window._saveNote = async () => {
    const title = document.getElementById("note-title").value.trim();
    const content = document.getElementById("note-content").value.trim();
    if (!title) return;

    if (editingId) {
      const updated = await apiFetch(`/notes/${editingId}`, {
        method: "PUT",
        body: JSON.stringify({ title, content }),
      });
      notes = notes.map(n => (n.id === editingId ? updated : n));
      editingId = null;
    } else {
      const note = await apiFetch("/notes", {
        method: "POST",
        body: JSON.stringify({ title, content }),
      });
      notes.unshift(note);
    }
    localStorage.setItem("notes_cache", JSON.stringify(notes));
    renderNotes();
  };

  window._editNote = (id) => {
    editingId = id;
    renderNotes();
  };

  window._cancelEdit = () => {
    editingId = null;
    renderNotes();
  };

  window._deleteNote = async (id) => {
    if (!confirm("Удалить заметку?")) return;
    await apiFetch(`/notes/${id}`, { method: "DELETE" });
    notes = notes.filter(n => n.id !== id);
    localStorage.setItem("notes_cache", JSON.stringify(notes));
    renderNotes();
  };
}

function escHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
