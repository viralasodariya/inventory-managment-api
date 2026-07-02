const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  connectionTimeoutMillis: 10000,
  idleTimeoutMillis: 30000,
});

// Prevent unhandled error events from crashing the app
pool.on("error", (err) => {
  console.error("Unexpected pool error:", err.message);
});

module.exports = pool;
