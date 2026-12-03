import nextEnv from "@next/env";
import { Client } from "pg";
import { hashPassword } from "../src/lib/password-hash.mjs";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
const password = process.env.ADMIN_INITIAL_PASSWORD;

if (!process.env.DATABASE_URL) {
  throw new Error("Set DATABASE_URL before creating an administrator.");
}
if (!username || username.length < 3 || username.length > 20) {
  throw new Error("ADMIN_USERNAME must be between 3 and 20 characters.");
}
if (!password || password.length < 12 || password.length > 1024) {
  throw new Error("ADMIN_INITIAL_PASSWORD must be between 12 and 1024 characters.");
}

const passwordHash = await hashPassword(password);
const client = new Client({ connectionString: process.env.DATABASE_URL });

try {
  await client.connect();
  const result = await client.query(
    `INSERT INTO users (username, password_hash)
     VALUES ($1, $2)
     RETURNING id, username`,
    [username, passwordHash],
  );
  console.log(`Created administrator ${result.rows[0].username} (id ${result.rows[0].id}).`);
} finally {
  await client.end();
}
