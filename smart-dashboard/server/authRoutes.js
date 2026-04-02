import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getPool, sql } from "./db.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key-change-in-prod";

// Регистрация
router.post("/register", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "Email и пароль обязательны" });

  try {
    const db = await getPool();

    // Проверяем, существует ли пользователь
    const existing = await db
      .request()
      .input("email", sql.NVarChar, email)
      .query("SELECT id FROM users WHERE email = @email");

    if (existing.recordset.length > 0)
      return res.status(400).json({ error: "Пользователь уже существует" });

    const hash = await bcrypt.hash(password, 10);

    const result = await db
      .request()
      .input("email", sql.NVarChar, email)
      .input("hash", sql.NVarChar, hash)
      .query(
        "INSERT INTO users (email, password_hash) OUTPUT INSERTED.id, INSERTED.email VALUES (@email, @hash)"
      );

    const user = result.recordset[0];
    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "7d",
    });

    res.json({ user, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Ошибка сервера" });
  }
});

// Логин
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "Email и пароль обязательны" });

  try {
    const db = await getPool();

    const result = await db
      .request()
      .input("email", sql.NVarChar, email)
      .query("SELECT id, email, password_hash FROM users WHERE email = @email");

    const user = result.recordset[0];
    if (!user) return res.status(400).json({ error: "Неверный email или пароль" });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(400).json({ error: "Неверный email или пароль" });

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "7d",
    });

    res.json({ user: { id: user.id, email: user.email }, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Ошибка сервера" });
  }
});

// Проверка токена (для защищённых роутов)
export function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer "))
    return res.status(401).json({ error: "Не авторизован" });

  const token = auth.split(" ")[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Недействительный токен" });
  }
}

export default router;
