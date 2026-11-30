import { readFile, readdir } from "node:fs/promises";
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
    const directory = resolve(process.cwd(), "db/migrations");
    const files = (await readdir(directory))
      .filter((file) => /^\d{4}_[a-z0-9_]+\.sql$/.test(file))
      .sort();

    for (const file of files) {
      const version = file.replace(/\.sql$/, "");
      const existing = await client.query("SELECT version FROM app_schema_migrations WHERE version = $1", [version]);
      if (existing.rowCount !== 0) {
        process.stdout.write(`Migration ${version} already applied\n`);
        continue;
      }

      const sql = await readFile(resolve(directory, file), "utf8");
      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query("INSERT INTO app_schema_migrations (version) VALUES ($1)", [version]);
        await client.query("COMMIT");
        process.stdout.write(`Applied migration ${version}\n`);
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    }
  } finally {
    client.release();
  }
} finally {
  await pool.end();
}
