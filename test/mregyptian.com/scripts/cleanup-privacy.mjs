import nextEnv from "@next/env";
import { Client } from "pg";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

if (!process.env.DATABASE_URL) {
  throw new Error("Set DATABASE_URL before cleaning retained login data.");
}

const client = new Client({ connectionString: process.env.DATABASE_URL });
let inTransaction = false;

try {
  await client.connect();
  await client.query("BEGIN");
  inTransaction = true;
  const logins = await client.query(
    `DELETE FROM logins
     WHERE login_timestamp < NOW() - INTERVAL '30 days'`,
  );
  const ipHistory = await client.query(
    `DELETE FROM user_ip_history
     WHERE last_seen_at < NOW() - INTERVAL '30 days'`,
  );
  const failedAttempts = await client.query(
    `DELETE FROM admin_login_attempts
     WHERE attempted_at < NOW() - INTERVAL '30 days'`,
  );
  const contactRateLimits = await client.query(
    `DELETE FROM contact_rate_limits
     WHERE window_started_at < NOW() - INTERVAL '1 day'`,
  );
  const userAgents = await client.query(
    `UPDATE users
     SET last_login_useragent = NULL
     WHERE last_login_timestamp < NOW() - INTERVAL '30 days'
       AND last_login_useragent IS NOT NULL`,
  );
  const userIps = await client.query(
    `UPDATE users
     SET last_login_ip_address = NULL
     WHERE last_login_timestamp < NOW() - INTERVAL '30 days'
       AND last_login_ip_address IS NOT NULL`,
  );
  await client.query("COMMIT");
  inTransaction = false;
  console.log(
    `Removed ${logins.rowCount} old login records, ${ipHistory.rowCount} old IP records, ${failedAttempts.rowCount} failed sign-in records, and ${contactRateLimits.rowCount} old contact rate-limit records; cleared ${userAgents.rowCount} old user-agent and ${userIps.rowCount} last-login IP values.`,
  );
} catch (error) {
  if (inTransaction) await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
