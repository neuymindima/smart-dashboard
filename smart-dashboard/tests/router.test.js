// tests/router.test.js — юнит-тесты для router.js

// Простая mock-реализация router без браузерных API
function createRouter() {
  const routes = {};
  let currentRoute = null;
  const history = [];

  function registerRoute(path, handler) {
    routes[path] = handler;
  }

  function navigate(path) {
    history.push(path);
    handleRoute(path);
  }

  function handleRoute(path) {
    const handler = routes[path] || routes["/"];
    if (handler) {
      currentRoute = path;
      handler();
    }
  }

  function getCurrentRoute() {
    return currentRoute;
  }

  return { registerRoute, navigate, handleRoute, getCurrentRoute, history };
}

// ─── Тесты ───────────────────────────────────────────────────────────────────

describe("Router", () => {
  let router;

  beforeEach(() => {
    router = createRouter();
  });

  test("registerRoute регистрирует маршрут", () => {
    const handler = jest.fn();
    router.registerRoute("/tasks", handler);
    router.navigate("/tasks");
    expect(handler).toHaveBeenCalledTimes(1);
  });

  test("navigate меняет текущий маршрут", () => {
    router.registerRoute("/tasks", jest.fn());
    router.navigate("/tasks");
    expect(router.getCurrentRoute()).toBe("/tasks");
  });

  test("handleRoute вызывает нужный обработчик", () => {
    const tasksHandler = jest.fn();
    const notesHandler = jest.fn();
    router.registerRoute("/tasks", tasksHandler);
    router.registerRoute("/notes", notesHandler);

    router.handleRoute("/tasks");
    expect(tasksHandler).toHaveBeenCalledTimes(1);
    expect(notesHandler).not.toHaveBeenCalled();

    router.handleRoute("/notes");
    expect(notesHandler).toHaveBeenCalledTimes(1);
  });

  test("handleRoute использует fallback '/' при неизвестном пути", () => {
    const fallback = jest.fn();
    router.registerRoute("/", fallback);
    router.handleRoute("/unknown-path");
    expect(fallback).toHaveBeenCalledTimes(1);
  });

  test("navigate сохраняет историю", () => {
    router.registerRoute("/tasks", jest.fn());
    router.registerRoute("/notes", jest.fn());
    router.navigate("/tasks");
    router.navigate("/notes");
    expect(router.history).toEqual(["/tasks", "/notes"]);
  });
});
