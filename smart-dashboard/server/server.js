import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import authRoutes from "./authRoutes.js";
import dataRoutes from "./dataRoutes.js";
import { initDB } from "./db.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(bodyParser.json());

// Роуты
app.use("/api/auth", authRoutes);
app.use("/api/data", dataRoutes);

// Healthcheck
app.get("/health", (_, res) => res.json({ status: "ok" }));

const PORT = process.env.PORT || 4000;

initDB()
  .then(() => {
    app.listen(PORT, () =>
      console.log(`🚀 Auth server running on port ${PORT}`)
    );
  })
  .catch((err) => {
    console.error("❌ DB init failed:", err.message);
    process.exit(1);
  });
