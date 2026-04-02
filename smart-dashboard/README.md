# 📊 Smart Dashboard — PWA

Персональный дашборд: задачи, заметки, трекер привычек. Авторизация через MS SQL.

---

## 🚀 Быстрый старт (без Docker)

### 1. Установка зависимостей
```bash
npm install
```

### 2. Настройка базы данных
Создай базу данных `smart_dashboard` в MS SQL Server, затем заполни `.env`:
```env
PORT=4000
DB_HOST=localhost
DB_PORT=1433
DB_USER=sa
DB_PASSWORD=YourStrong@Passw0rd
DB_NAME=smart_dashboard
```
> Таблицы создадутся автоматически при первом запуске.

### 3. Запуск backend
```bash
node server/server.js
```
Сервер стартует на `http://localhost:4000`

### 4. Запуск frontend
Открой `public/index.html` через Live Server (VS Code расширение) или любой HTTP-сервер.

---

## 🐳 Запуск через Docker

```bash
# Создай .env из примера
cp .env.example .env
# Заполни DB_HOST, DB_USER, DB_PASSWORD (внешний MS SQL или раскомментируй mssql в docker-compose)

docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000

> Если нет внешнего MS SQL — раскомментируй сервис `mssql` в `docker-compose.yml`

---

## 📁 Структура проекта

```
smart-dashboard/
├── server/
│   ├── server.js        # Express сервер (порт 4000)
│   ├── db.js            # Подключение к MS SQL + инициализация таблиц
│   ├── authRoutes.js    # POST /api/auth/register, /api/auth/login
│   └── dataRoutes.js    # CRUD /api/data/tasks|notes|tracker
├── src/
│   ├── core/
│   │   ├── authService.js   # Работа с API авторизации
│   │   ├── router.js        # SPA маршрутизация
│   │   └── uiContainer.js   # Инициализация UI
│   ├── modules/
│   │   ├── tasks.js         # Модуль задач
│   │   ├── notes.js         # Модуль заметок
│   │   └── tracker.js       # Трекер привычек
│   └── serviceWorker.js     # Кэширование + offline
├── public/
│   ├── index.html
│   ├── offline.html
│   ├── main.js
│   └── manifest.json
├── nginx/nginx.conf          # Proxy /api/ → backend
├── docker/Dockerfile
├── docker-compose.yml
├── tests/
│   ├── router.test.js
│   ├── tasks.test.js
│   └── tracker.test.js
└── .github/workflows/
    ├── test.yml
    ├── lint.yml
    └── deploy.yml
```

---

## 🧪 Тесты

```bash
npm test
```

---

## 🔌 API эндпоинты

### Авторизация (без токена)
| Метод | URL | Тело |
|-------|-----|------|
| POST | `/api/auth/register` | `{ email, password }` |
| POST | `/api/auth/login` | `{ email, password }` |

### Данные (нужен Bearer токен в заголовке)
| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/data/tasks` | Список задач |
| POST | `/api/data/tasks` | Создать задачу |
| PUT | `/api/data/tasks/:id` | Обновить задачу |
| DELETE | `/api/data/tasks/:id` | Удалить задачу |
| GET | `/api/data/notes` | Список заметок |
| POST | `/api/data/notes` | Создать заметку |
| PUT | `/api/data/notes/:id` | Обновить заметку |
| DELETE | `/api/data/notes/:id` | Удалить заметку |
| GET | `/api/data/tracker` | Список привычек |
| POST | `/api/data/tracker` | Добавить привычку |
| POST | `/api/data/tracker/:id/check` | Отметить выполнение |
| DELETE | `/api/data/tracker/:id` | Удалить привычку |

---

## 🎯 Проверка в DevTools
```js
// Регистрация
await fetch('/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'test@test.com', password: '123456' })
}).then(r => r.json())

// Логин
await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'test@test.com', password: '123456' })
}).then(r => r.json())
```

---

## 💡 Offline & PWA
- Service Worker кэширует все статические файлы
- При отсутствии сети — показывает `offline.html`
- Данные дублируются в `localStorage` как offline-кэш
- Проверка: DevTools → Application → Service Workers → Offline
