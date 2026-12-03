import "server-only";
import { Pool } from "pg";

const globalForPostgres = globalThis as typeof globalThis & {
  mregyptianPostgresPool?: Pool;
};

export function getPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL must be configured to use PostgreSQL.");
  }

  if (!globalForPostgres.mregyptianPostgresPool) {
    globalForPostgres.mregyptianPostgresPool = new Pool({
      connectionString,
      max: 5,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 30000,
    });
  }

  return globalForPostgres.mregyptianPostgresPool;
}
