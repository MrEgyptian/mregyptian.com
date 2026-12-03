import { createHash, randomBytes, randomUUID } from "node:crypto";
import { getPool } from "./db";

export const adminSessionCookieName = "mregyptian_admin_session";
export const adminBrowserCookieName = "mregyptian_admin_browser";
export const adminSessionDurationSeconds = 7 * 24 * 60 * 60;

export function createSessionToken() {
  return randomBytes(32).toString("base64url");
}

export function createBrowserId() {
  return randomUUID();
}

export function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function getUserIdForSessionToken(token: string | undefined) {
  if (!token || !process.env.DATABASE_URL) return null;

  const tokenHash = hashSessionToken(token);
  const result = await getPool().query<{ user_id: number }>(
    `UPDATE logins AS l
     SET last_seen_timestamp = NOW()
     FROM users AS u
     WHERE l.user_id = u.id
       AND l.login_token_hash = $1
       AND l.revoked_at IS NULL
       AND l.session_expiry_timestamp > NOW()
       AND u.is_active = TRUE
     RETURNING l.user_id`,
    [tokenHash],
  );

  return result.rows[0]?.user_id ?? null;
}
