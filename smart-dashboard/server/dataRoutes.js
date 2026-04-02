import express from "express";
import { getPool, sql } from "./db.js";
import { authMiddleware } from "./authRoutes.js";

const router = express.Router();
router.use(authMiddleware);

// ─── TASKS ──────────────────────────────────────────────────────────────────

router.get("/tasks", async (req, res) => {
  const db = await getPool();
  const result = await db
    .request()
    .input("uid", sql.Int, req.user.userId)
    .query("SELECT * FROM tasks WHERE user_id = @uid ORDER BY created_at DESC");
  res.json(result.recordset);
});

router.post("/tasks", async (req, res) => {
  const { title, priority = "medium" } = req.body;
  if (!title) return res.status(400).json({ error: "Название обязательно" });
  const db = await getPool();
  const result = await db
    .request()
    .input("uid", sql.Int, req.user.userId)
    .input("title", sql.NVarChar, title)
    .input("priority", sql.NVarChar, priority)
    .query(
      "INSERT INTO tasks (user_id, title, priority) OUTPUT INSERTED.* VALUES (@uid, @title, @priority)"
    );
  res.json(result.recordset[0]);
});

router.put("/tasks/:id", async (req, res) => {
  const { title, done, priority } = req.body;
  const db = await getPool();
  const result = await db
    .request()
    .input("id", sql.Int, req.params.id)
    .input("uid", sql.Int, req.user.userId)
    .input("title", sql.NVarChar, title)
    .input("done", sql.Bit, done)
    .input("priority", sql.NVarChar, priority)
    .query(`
      UPDATE tasks SET
        title = ISNULL(@title, title),
        done = ISNULL(@done, done),
        priority = ISNULL(@priority, priority)
      OUTPUT INSERTED.*
      WHERE id = @id AND user_id = @uid
    `);
  if (!result.recordset[0]) return res.status(404).json({ error: "Не найдено" });
  res.json(result.recordset[0]);
});

router.delete("/tasks/:id", async (req, res) => {
  const db = await getPool();
  await db
    .request()
    .input("id", sql.Int, req.params.id)
    .input("uid", sql.Int, req.user.userId)
    .query("DELETE FROM tasks WHERE id = @id AND user_id = @uid");
  res.json({ ok: true });
});

// ─── NOTES ──────────────────────────────────────────────────────────────────

router.get("/notes", async (req, res) => {
  const db = await getPool();
  const result = await db
    .request()
    .input("uid", sql.Int, req.user.userId)
    .query("SELECT * FROM notes WHERE user_id = @uid ORDER BY created_at DESC");
  res.json(result.recordset);
});

router.post("/notes", async (req, res) => {
  const { title, content = "" } = req.body;
  if (!title) return res.status(400).json({ error: "Заголовок обязателен" });
  const db = await getPool();
  const result = await db
    .request()
    .input("uid", sql.Int, req.user.userId)
    .input("title", sql.NVarChar, title)
    .input("content", sql.NVarChar, content)
    .query(
      "INSERT INTO notes (user_id, title, content) OUTPUT INSERTED.* VALUES (@uid, @title, @content)"
    );
  res.json(result.recordset[0]);
});

router.put("/notes/:id", async (req, res) => {
  const { title, content } = req.body;
  const db = await getPool();
  const result = await db
    .request()
    .input("id", sql.Int, req.params.id)
    .input("uid", sql.Int, req.user.userId)
    .input("title", sql.NVarChar, title)
    .input("content", sql.NVarChar, content)
    .query(`
      UPDATE notes SET
        title = ISNULL(@title, title),
        content = ISNULL(@content, content)
      OUTPUT INSERTED.*
      WHERE id = @id AND user_id = @uid
    `);
  if (!result.recordset[0]) return res.status(404).json({ error: "Не найдено" });
  res.json(result.recordset[0]);
});

router.delete("/notes/:id", async (req, res) => {
  const db = await getPool();
  await db
    .request()
    .input("id", sql.Int, req.params.id)
    .input("uid", sql.Int, req.user.userId)
    .query("DELETE FROM notes WHERE id = @id AND user_id = @uid");
  res.json({ ok: true });
});

// ─── TRACKER ─────────────────────────────────────────────────────────────────

router.get("/tracker", async (req, res) => {
  const db = await getPool();
  const result = await db
    .request()
    .input("uid", sql.Int, req.user.userId)
    .query("SELECT * FROM tracker WHERE user_id = @uid ORDER BY created_at DESC");
  res.json(result.recordset);
});

router.post("/tracker", async (req, res) => {
  const { habit } = req.body;
  if (!habit) return res.status(400).json({ error: "Название привычки обязательно" });
  const db = await getPool();
  const result = await db
    .request()
    .input("uid", sql.Int, req.user.userId)
    .input("habit", sql.NVarChar, habit)
    .query(
      "INSERT INTO tracker (user_id, habit) OUTPUT INSERTED.* VALUES (@uid, @habit)"
    );
  res.json(result.recordset[0]);
});

// Отметить привычку выполненной сегодня
router.post("/tracker/:id/check", async (req, res) => {
  const db = await getPool();
  const existing = await db
    .request()
    .input("id", sql.Int, req.params.id)
    .input("uid", sql.Int, req.user.userId)
    .query("SELECT * FROM tracker WHERE id = @id AND user_id = @uid");

  const item = existing.recordset[0];
  if (!item) return res.status(404).json({ error: "Не найдено" });

  const today = new Date();
  const last = item.last_checked ? new Date(item.last_checked) : null;
  const isConsecutive =
    last &&
    today.getDate() - last.getDate() === 1 &&
    today.getMonth() === last.getMonth();

  const newStreak = isConsecutive ? item.streak + 1 : 1;
  const newPoints = item.points + 10 + (newStreak >= 7 ? 20 : 0); // бонус за 7 дней стрик

  const result = await db
    .request()
    .input("id", sql.Int, req.params.id)
    .input("uid", sql.Int, req.user.userId)
    .input("streak", sql.Int, newStreak)
    .input("points", sql.Int, newPoints)
    .input("now", sql.DateTime, today)
    .query(`
      UPDATE tracker SET streak = @streak, points = @points, last_checked = @now
      OUTPUT INSERTED.*
      WHERE id = @id AND user_id = @uid
    `);

  res.json(result.recordset[0]);
});

router.delete("/tracker/:id", async (req, res) => {
  const db = await getPool();
  await db
    .request()
    .input("id", sql.Int, req.params.id)
    .input("uid", sql.Int, req.user.userId)
    .query("DELETE FROM tracker WHERE id = @id AND user_id = @uid");
  res.json({ ok: true });
});

export default router;
