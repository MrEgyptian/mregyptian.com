import nextEnv from "@next/env";
import { readdir, readFile } from "node:fs/promises";
import { Client } from "pg";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

if (!process.env.DATABASE_URL) {
  throw new Error("Set DATABASE_URL before applying database migrations.");
}

const client = new Client({ connectionString: process.env.DATABASE_URL });
let inTransaction = false;

try {
  await client.connect();
  await client.query("BEGIN");
  inTransaction = true;
  await client.query("SELECT pg_advisory_xact_lock(7319624001)");
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      migration_name TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const migrationDirectory = new URL("../db/migrations/", import.meta.url);
  const migrationFiles = (await readdir(migrationDirectory))
    .filter((name) => /^\d+_[\w-]+\.sql$/.test(name))
    .sort();

  for (const migrationName of migrationFiles) {
    const applied = await client.query(
      "SELECT 1 FROM schema_migrations WHERE migration_name = $1",
      [migrationName],
    );
    if (applied.rowCount > 0) {
      console.log(`${migrationName} is already applied.`);
      continue;
    }

    const migration = await readFile(new URL(migrationName, migrationDirectory), "utf8");
    await client.query(migration);
    await client.query("INSERT INTO schema_migrations (migration_name) VALUES ($1)", [
      migrationName,
    ]);
    console.log(`Applied ${migrationName}.`);
  }
  await client.query("COMMIT");
  inTransaction = false;
} catch (error) {
  if (inTransaction) await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
