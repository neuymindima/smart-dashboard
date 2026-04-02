import sql from "mssql";
import dotenv from "dotenv";

dotenv.config();

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT) || 1433,
  database: process.env.DB_NAME,
  options: {
    encrypt: false,           // true если Azure
    trustServerCertificate: true,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

let pool = null;

export async function getPool() {
  if (!pool) {
    pool = await sql.connect(config);
    console.log("✅ Connected to MS SQL");
  }
  return pool;
}

// Инициализация таблиц при старте
export async function initDB() {
  const db = await getPool();
  await db.request().query(`
    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='users' AND xtype='U')
    CREATE TABLE users (
      id INT IDENTITY(1,1) PRIMARY KEY,
      email NVARCHAR(255) UNIQUE NOT NULL,
      password_hash NVARCHAR(255) NOT NULL,
      created_at DATETIME DEFAULT GETDATE()
    )
  `);

  await db.request().query(`
    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='tasks' AND xtype='U')
    CREATE TABLE tasks (
      id INT IDENTITY(1,1) PRIMARY KEY,
      user_id INT REFERENCES users(id),
      title NVARCHAR(500) NOT NULL,
      done BIT DEFAULT 0,
      priority NVARCHAR(10) DEFAULT 'medium',
      created_at DATETIME DEFAULT GETDATE()
    )
  `);

  await db.request().query(`
    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='notes' AND xtype='U')
    CREATE TABLE notes (
      id INT IDENTITY(1,1) PRIMARY KEY,
      user_id INT REFERENCES users(id),
      title NVARCHAR(255) NOT NULL,
      content NVARCHAR(MAX),
      created_at DATETIME DEFAULT GETDATE()
    )
  `);

  await db.request().query(`
    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='tracker' AND xtype='U')
    CREATE TABLE tracker (
      id INT IDENTITY(1,1) PRIMARY KEY,
      user_id INT REFERENCES users(id),
      habit NVARCHAR(255) NOT NULL,
      points INT DEFAULT 0,
      streak INT DEFAULT 0,
      last_checked DATETIME,
      created_at DATETIME DEFAULT GETDATE()
    )
  `);

  console.log("✅ Database tables ready");
}

export { sql };
