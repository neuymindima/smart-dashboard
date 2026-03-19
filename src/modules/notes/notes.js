import { notesDummy } from './notesDummyData.js';

let notes = [...notesDummy];

export function getNotes() {
  return notes;
}

export function addNote(note) {
  const newNote = {
    id: Date.now(),
    title: note.title || 'Без названия',
    content: note.content || '',
    date: new Date().toISOString().slice(0, 10)
  };
  notes.push(newNote);
  return newNote;
}

export function updateNote(id, updatedFields) {
  const index = notes.findIndex(n => n.id === id);
  if (index !== -1) {
    notes[index] = { ...notes[index], ...updatedFields };
  }
  return notes[index];
}

export function deleteNote(id) {
  notes = notes.filter(n => n.id !== id);
}
