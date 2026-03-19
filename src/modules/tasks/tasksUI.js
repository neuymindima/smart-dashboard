import { getMainContainer } from '../../core/uiContainer.js';
import { getTasks, addTask, completeTask, deleteTask, getTotalPoints } from './tasks.js';

export function renderTasksUI() {
  const container = getMainContainer();
  container.innerHTML = '';

  const header = document.createElement('h2');
  header.textContent = 'Задачи';
  container.appendChild(header);

  const stats = document.createElement('p');
  stats.id = 'total-points';
  container.appendChild(stats);

  const form = document.createElement('div');
  form.innerHTML = `
    <input type="text" id="task-title" placeholder="Новая задача" />
    <input type="number" id="task-points" value="1" min="1" max="10" />
    <button id="add-task-btn">Добавить</button>
  `;
  container.appendChild(form);

  const list = document.createElement('div');
  list.id = 'tasks-list';
  container.appendChild(list);

  function renderTasks() {
    const tasks = getTasks();
    const points = getTotalPoints();
    stats.textContent = `⭐ Всего очков: ${points}`;

    list.innerHTML = tasks.map(task => `
      <div class="task-item" data-id="${task.id}" style="display: flex; gap: 10px; margin: 8px 0;">
        <span style="flex:1; ${task.completed ? 'text-decoration: line-through; opacity:0.7' : ''}">
          ${task.title} (${task.points} ⭐)
        </span>
        ${!task.completed ? '<button class="complete-task">✓ Выполнить</button>' : ''}
        <button class="delete-task">✗ Удалить</button>
      </div>
    `).join('');
  }

  document.getElementById('add-task-btn').addEventListener('click', () => {
    const titleInput = document.getElementById('task-title');
    const pointsInput = document.getElementById('task-points');
    if (titleInput.value.trim()) {
      addTask({ title: titleInput.value.trim(), points: parseInt(pointsInput.value) || 1 });
      titleInput.value = '';
      pointsInput.value = '1';
      renderTasks();
    }
  });

  list.addEventListener('click', (e) => {
    const taskDiv = e.target.closest('.task-item');
    if (!taskDiv) return;
    const id = Number(taskDiv.dataset.id);

    if (e.target.classList.contains('complete-task')) {
      completeTask(id);
      renderTasks();
    } else if (e.target.classList.contains('delete-task')) {
      deleteTask(id);
      renderTasks();
    }
  });

  renderTasks();
}
