// router.js — SPA маршрутизация

const routes = {};
let currentRoute = null;

export function registerRoute(path, handler) {
  routes[path] = handler;
}

export function navigate(path) {
  history.pushState({}, "", path);
  handleRoute(path);
}

export function handleRoute(path) {
  const handler = routes[path] || routes["/"];
  if (handler) {
    currentRoute = path;
    handler();
  }
}

export function initRouter() {
  window.addEventListener("popstate", () => handleRoute(location.pathname));
  handleRoute(location.pathname);
}

export function getCurrentRoute() {
  return currentRoute;
}
