import { getMainContainer } from '../../core/uiContainer.js';
import { getNotes, addNote, deleteNote } from './notes.js';

export function renderNotesUI() {
  const container = getMainContainer();
  container.innerHTML = '';

  const title = document.createElement('h2');
  title.textContent = 'Заметки';
  container.appendChild(title);

  const form = document.createElement('div');
  form.innerHTML = `
    <input type="text" id="note-title" placeholder="Заголовок" />
    <textarea id="note-content" placeholder="Текст заметки"></textarea>
    <button id="add-note-btn">Добавить заметку</button>
  `;
  container.appendChild(form);

  const list = document.createElement('div');
  list.id = 'notes-list';
  container.appendChild(list);

  function renderNotes() {
    const notes = getNotes();
    list.innerHTML = notes.map(note => `
      <div class="note-item" data-id="${note.id}" style="border:1px solid #ccc; margin:8px 0; padding:8px;">
        <h3>${note.title}</h3>
        <p>${note.content}</p>
        <small>${note.date}</small>
        <button class="delete-note">Удалить</button>
      </div>
    `).join('');
  }

  document.getElementById('add-note-btn').addEventListener('click', () => {
    const titleInput = document.getElementById('note-title');
    const contentInput = document.getElementById('note-content');
    addNote({ title: titleInput.value, content: contentInput.value });
    titleInput.value = '';
    contentInput.value = '';
    renderNotes();
  });

  list.addEventListener('click', (e) => {
    if (e.target.classList.contains('delete-note')) {
      const id = Number(e.target.closest('.note-item').dataset.id);
      deleteNote(id);
      renderNotes();
    }
  });

  renderNotes();
}
