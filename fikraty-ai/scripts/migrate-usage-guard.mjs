import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required to run database migrations");

const pool = new Pool({
  connectionString,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: true } : undefined,
  max: 1,
});

try {
  const client = await pool.connect();
  try {
    await client.query("CREATE TABLE IF NOT EXISTS app_schema_migrations (version TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW())");
    const version = "0001_usage_guard";
    const existing = await client.query("SELECT version FROM app_schema_migrations WHERE version = $1", [version]);
    if (existing.rowCount === 0) {
      const sql = await readFile(resolve(process.cwd(), "db/migrations/0001_usage_guard.sql"), "utf8");
      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query("INSERT INTO app_schema_migrations (version) VALUES ($1)", [version]);
        await client.query("COMMIT");
        process.stdout.write(`Applied migration ${version}\\n`);
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    } else {
      process.stdout.write(`Migration ${version} already applied\\n`);
    }
  } finally {
    client.release();
  }
} finally {
  await pool.end();
}
