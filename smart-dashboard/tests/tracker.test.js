// tests/tracker.test.js — юнит-тесты логики трекера (стрики, очки)

function createTrackerStore() {
  let habits = [];

  function addHabit(name) {
    if (!name || !name.trim()) throw new Error("Название привычки обязательно");
    const habit = {
      id: Date.now(),
      habit: name.trim(),
      points: 0,
      streak: 0,
      last_checked: null,
    };
    habits.unshift(habit);
    return habit;
  }

  function checkHabit(id, now = new Date()) {
    const habit = habits.find((h) => h.id === id);
    if (!habit) throw new Error("Привычка не найдена");

    const last = habit.last_checked ? new Date(habit.last_checked) : null;
    const isConsecutive =
      last &&
      now.getDate() - last.getDate() === 1 &&
      now.getMonth() === last.getMonth() &&
      now.getFullYear() === last.getFullYear();

    habit.streak = isConsecutive ? habit.streak + 1 : 1;
    habit.points += 10 + (habit.streak >= 7 ? 20 : 0);
    habit.last_checked = now.toISOString();
    return { ...habit };
  }

  function deleteHabit(id) {
    const before = habits.length;
    habits = habits.filter((h) => h.id !== id);
    return habits.length < before;
  }

  function getHabits() {
    return [...habits];
  }

  function getTotalPoints() {
    return habits.reduce((s, h) => s + h.points, 0);
  }

  return { addHabit, checkHabit, deleteHabit, getHabits, getTotalPoints };
}

// ─── Тесты ───────────────────────────────────────────────────────────────────

describe("Tracker Store", () => {
  let store;

  beforeEach(() => {
    store = createTrackerStore();
  });

  test("addHabit добавляет привычку", () => {
    const h = store.addHabit("Медитация");
    expect(h.habit).toBe("Медитация");
    expect(h.points).toBe(0);
    expect(h.streak).toBe(0);
  });

  test("addHabit с пустым именем бросает ошибку", () => {
    expect(() => store.addHabit("")).toThrow();
    expect(() => store.addHabit("  ")).toThrow();
  });

  test("checkHabit начисляет 10 очков", () => {
    const h = store.addHabit("Бег");
    const updated = store.checkHabit(h.id);
    expect(updated.points).toBe(10);
  });

  test("checkHabit устанавливает стрик = 1 при первом выполнении", () => {
    const h = store.addHabit("Чтение");
    const updated = store.checkHabit(h.id);
    expect(updated.streak).toBe(1);
  });

  test("checkHabit увеличивает стрик при последовательных днях", () => {
    const h = store.addHabit("Зарядка");
    const day1 = new Date(2025, 0, 1);
    const day2 = new Date(2025, 0, 2);
    store.checkHabit(h.id, day1);
    const updated = store.checkHabit(h.id, day2);
    expect(updated.streak).toBe(2);
  });

  test("checkHabit сбрасывает стрик при пропуске дня", () => {
    const h = store.addHabit("Прогулка");
    const day1 = new Date(2025, 0, 1);
    const day3 = new Date(2025, 0, 3); // пропустили день 2
    store.checkHabit(h.id, day1);
    const updated = store.checkHabit(h.id, day3);
    expect(updated.streak).toBe(1);
  });

  test("checkHabit начисляет бонус +20 за 7-дневный стрик", () => {
    const h = store.addHabit("Тест стрика");
    // Симулируем 6 дней подряд
    for (let i = 1; i <= 6; i++) {
      store.checkHabit(h.id, new Date(2025, 0, i));
    }
    const before = store.getHabits()[0].points;
    // 7й день — должен быть бонус
    store.checkHabit(h.id, new Date(2025, 0, 7));
    const after = store.getHabits()[0].points;
    expect(after - before).toBe(30); // 10 + 20 бонус
  });

  test("getTotalPoints суммирует очки всех привычек", () => {
    const h1 = store.addHabit("Привычка 1");
    const h2 = store.addHabit("Привычка 2");
    store.checkHabit(h1.id);
    store.checkHabit(h2.id);
    expect(store.getTotalPoints()).toBe(20);
  });

  test("deleteHabit удаляет привычку", () => {
    const h = store.addHabit("Удалить");
    const result = store.deleteHabit(h.id);
    expect(result).toBe(true);
    expect(store.getHabits()).toHaveLength(0);
  });
});
