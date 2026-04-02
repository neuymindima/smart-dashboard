// tests/tasks.test.js — юнит-тесты для логики задач

// Чистая логика без fetch/DOM
function createTasksStore() {
  let tasks = [];

  function addTask(title, priority = "medium") {
    if (!title || !title.trim()) throw new Error("Название обязательно");
    const task = {
      id: Date.now(),
      title: title.trim(),
      done: false,
      priority,
      created_at: new Date().toISOString(),
    };
    tasks.unshift(task);
    return task;
  }

  function toggleTask(id, done) {
    const task = tasks.find((t) => t.id === id);
    if (!task) throw new Error("Задача не найдена");
    task.done = done;
    return task;
  }

  function deleteTask(id) {
    const before = tasks.length;
    tasks = tasks.filter((t) => t.id !== id);
    return tasks.length < before;
  }

  function getTasks() {
    return [...tasks];
  }

  function getCompleted() {
    return tasks.filter((t) => t.done);
  }

  return { addTask, toggleTask, deleteTask, getTasks, getCompleted };
}

// ─── Тесты ───────────────────────────────────────────────────────────────────

describe("Tasks Store", () => {
  let store;

  beforeEach(() => {
    store = createTasksStore();
  });

  test("addTask добавляет задачу", () => {
    const task = store.addTask("Купить молоко");
    expect(task.title).toBe("Купить молоко");
    expect(task.done).toBe(false);
    expect(store.getTasks()).toHaveLength(1);
  });

  test("addTask с пустым названием бросает ошибку", () => {
    expect(() => store.addTask("")).toThrow("Название обязательно");
    expect(() => store.addTask("   ")).toThrow("Название обязательно");
  });

  test("addTask присваивает приоритет", () => {
    const task = store.addTask("Важная задача", "high");
    expect(task.priority).toBe("high");
  });

  test("toggleTask помечает задачу выполненной", () => {
    const task = store.addTask("Тест");
    const updated = store.toggleTask(task.id, true);
    expect(updated.done).toBe(true);
  });

  test("toggleTask снимает отметку", () => {
    const task = store.addTask("Тест");
    store.toggleTask(task.id, true);
    const updated = store.toggleTask(task.id, false);
    expect(updated.done).toBe(false);
  });

  test("deleteTask удаляет задачу", () => {
    const task = store.addTask("Удалить меня");
    const result = store.deleteTask(task.id);
    expect(result).toBe(true);
    expect(store.getTasks()).toHaveLength(0);
  });

  test("deleteTask несуществующей задачи возвращает false", () => {
    const result = store.deleteTask(99999);
    expect(result).toBe(false);
  });

  test("getCompleted возвращает только выполненные", () => {
    const t1 = store.addTask("Задача 1");
    store.addTask("Задача 2");
    store.toggleTask(t1.id, true);
    expect(store.getCompleted()).toHaveLength(1);
  });
});
