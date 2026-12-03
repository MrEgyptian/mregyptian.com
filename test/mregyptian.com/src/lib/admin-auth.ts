import { cookies, headers } from "next/headers";
import { hashPassword, verifyPassword } from "./password-hash.mjs";
import { getPool } from "./db";
import { getClientIpAddress } from "./request-ip";
import {
  adminBrowserCookieName,
  adminSessionCookieName,
  adminSessionDurationSeconds,
  createBrowserId,
  createSessionToken,
  hashSessionToken,
} from "./admin-session";

type LoginResult = "authenticated" | "invalid" | "unavailable";

export function hasAdminConfiguration() {
  return Boolean(process.env.DATABASE_URL);
}

export async function authenticateAdmin(
  username: string,
  password: string,
): Promise<LoginResult> {
  if (!process.env.DATABASE_URL) return "unavailable";
  const normalizedUsername = username.trim().toLowerCase();
  const requestHeaders = await headers();
  const rawUserAgent = requestHeaders.get("user-agent") ?? "unknown";
  const userAgent = rawUserAgent.slice(0, 1024);
  const ipAddress = getClientIpAddress(requestHeaders);
  const recordFailedAttempt = async (reason: "invalid_username" | "invalid_credentials") => {
    await getPool().query(
      `INSERT INTO admin_login_attempts (username, ip_address, useragent, failure_reason)
       VALUES ($1, $2::inet, $3, $4)`,
      [normalizedUsername.slice(0, 20) || "unknown", ipAddress, userAgent, reason],
    );
  };

  if (password.length > 1024) {
    await recordFailedAttempt("invalid_credentials");
    return "invalid";
  }
  if (normalizedUsername.length < 3 || normalizedUsername.length > 20) {
    await hashPassword(password);
    await recordFailedAttempt("invalid_username");
    return "invalid";
  }

  const pool = getPool();
  const result = await pool.query<{ id: number; password_hash: string }>(
    `SELECT id, password_hash
     FROM users
     WHERE username = $1 AND is_active = TRUE`,
    [normalizedUsername],
  );
  const user = result.rows[0];
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    if (!user) await hashPassword(password);
    await recordFailedAttempt("invalid_credentials");
    return "invalid";
  }

  const browserId = createBrowserId();
  const token = createSessionToken();
  const tokenHash = hashSessionToken(token);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query(
      `INSERT INTO logins (browser_id, user_id, login_token_hash, login_ip_address, useragent)
       VALUES ($1, $2, $3, $4::inet, $5)`,
      [browserId, user.id, tokenHash, ipAddress, userAgent],
    );

    const updatedUser = await client.query(
      `UPDATE users
       SET last_login_timestamp = NOW(),
           last_login_useragent = $2,
           last_login_browser_id = $3,
           last_login_ip_address = $4::inet
       WHERE id = $1 AND is_active = TRUE`,
      [user.id, userAgent, browserId, ipAddress],
    );
    if (updatedUser.rowCount !== 1) {
      await client.query("ROLLBACK");
      return "invalid";
    }

    if (ipAddress) {
      await client.query(
        `INSERT INTO user_ip_history (user_id, ip_address)
         VALUES ($1, $2::inet)
         ON CONFLICT (user_id, ip_address)
         DO UPDATE SET last_seen_at = NOW()`,
        [user.id, ipAddress],
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  const cookieStore = await cookies();
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge: adminSessionDurationSeconds,
  };
  cookieStore.set(adminSessionCookieName, token, cookieOptions);
  cookieStore.set(adminBrowserCookieName, browserId, cookieOptions);
  return "authenticated";
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(adminSessionCookieName)?.value;

  const expiredCookie = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge: 0,
  };
  try {
    if (token && process.env.DATABASE_URL) {
      await getPool().query(
        `UPDATE logins SET revoked_at = NOW()
         WHERE login_token_hash = $1 AND revoked_at IS NULL`,
        [hashSessionToken(token)],
      );
    }
  } finally {
    cookieStore.set(adminSessionCookieName, "", expiredCookie);
    cookieStore.set(adminBrowserCookieName, "", expiredCookie);
  }
}
