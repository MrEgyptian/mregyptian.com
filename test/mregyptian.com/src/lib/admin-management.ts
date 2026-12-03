import "server-only";
import { hashPassword } from "./password-hash.mjs";
import { getPool } from "./db";
import { getUserIdForSessionToken } from "./admin-session";

export class AdminManagementValidationError extends Error {}

export async function getAdminOverviewData() {
  const result = await getPool().query<{
    total_users: number;
    active_users: number;
    active_sessions: number;
    published_content: number;
  }>(`
    SELECT
      (SELECT COUNT(*)::INTEGER FROM users) AS total_users,
      (SELECT COUNT(*)::INTEGER FROM users WHERE is_active = TRUE) AS active_users,
      (SELECT COUNT(*)::INTEGER FROM logins
       WHERE revoked_at IS NULL AND session_expiry_timestamp > NOW()) AS active_sessions,
      (SELECT COUNT(*)::INTEGER FROM website_content
       WHERE status = 'published') AS published_content
  `);
  return result.rows[0];
}

export async function getAdminUsers() {
  const result = await getPool().query<{
    id: number;
    username: string;
    is_active: boolean;
    created_at: Date | string;
    last_login_timestamp: Date | string | null;
    last_login_ip_address: string | null;
  }>(`
    SELECT id, username, is_active, created_at, last_login_timestamp,
           last_login_ip_address::TEXT AS last_login_ip_address
    FROM users
    ORDER BY id
  `);
  return result.rows.map((row) => ({
    ...row,
    created_at: new Date(row.created_at).toISOString(),
    last_login_timestamp: row.last_login_timestamp
      ? new Date(row.last_login_timestamp).toISOString()
      : null,
  }));
}

export async function getAdminChangeActivity() {
  const result = await getPool().query<{
    id: string;
    content_key: string;
    action: string;
    changed_at: Date | string;
    username: string | null;
  }>(`
    SELECT h.id, h.content_key, h.action, h.changed_at, u.username
    FROM website_change_history AS h
    LEFT JOIN users AS u ON u.id = h.changed_by
    ORDER BY h.changed_at DESC
    LIMIT 100
  `);
  return result.rows.map((row) => ({
    ...row,
    changed_at: new Date(row.changed_at).toISOString(),
  }));
}

export async function getAdminLogs() {
  const pool = getPool();
  const [loginResult, failedResult, ipResult, auditResult] = await Promise.all([
    pool.query<{
      id: string;
      username: string;
      ip_address: string | null;
      useragent: string;
      login_timestamp: Date | string;
      session_expiry_timestamp: Date | string;
      revoked_at: Date | string | null;
    }>(`
      SELECT l.id, u.username,
             l.login_ip_address::TEXT AS ip_address,
             l.useragent, l.login_timestamp, l.session_expiry_timestamp, l.revoked_at
      FROM logins AS l
      JOIN users AS u ON u.id = l.user_id
      ORDER BY l.login_timestamp DESC
      LIMIT 100
    `),
    pool.query<{
      id: string;
      username: string;
      ip_address: string | null;
      useragent: string;
      failure_reason: string;
      attempted_at: Date | string;
    }>(`
      SELECT id, username, ip_address::TEXT AS ip_address,
             useragent, failure_reason, attempted_at
      FROM admin_login_attempts
      ORDER BY attempted_at DESC
      LIMIT 100
    `),
    pool.query<{
      id: string;
      username: string;
      ip_address: string;
      first_seen_at: Date | string;
      last_seen_at: Date | string;
    }>(`
      SELECT h.id, u.username, h.ip_address::TEXT AS ip_address,
             h.first_seen_at, h.last_seen_at
      FROM user_ip_history AS h
      JOIN users AS u ON u.id = h.user_id
      ORDER BY h.last_seen_at DESC
      LIMIT 100
    `),
    pool.query<{
      id: string;
      actor: string | null;
      target: string | null;
      action: string;
      details: Record<string, unknown>;
      created_at: Date | string;
    }>(`
      SELECT a.id, actor.username AS actor, target.username AS target,
             a.action, a.details, a.created_at
      FROM admin_audit_log AS a
      LEFT JOIN users AS actor ON actor.id = a.actor_user_id
      LEFT JOIN users AS target ON target.id = a.target_user_id
      ORDER BY a.created_at DESC
      LIMIT 100
    `),
  ]);
  return {
    logins: loginResult.rows.map((row) => ({
      ...row,
      login_timestamp: new Date(row.login_timestamp).toISOString(),
      session_expiry_timestamp: new Date(row.session_expiry_timestamp).toISOString(),
      revoked_at: row.revoked_at ? new Date(row.revoked_at).toISOString() : null,
    })),
    failedAttempts: failedResult.rows.map((row) => ({
      ...row,
      attempted_at: new Date(row.attempted_at).toISOString(),
    })),
    ipHistory: ipResult.rows.map((row) => ({
      ...row,
      first_seen_at: new Date(row.first_seen_at).toISOString(),
      last_seen_at: new Date(row.last_seen_at).toISOString(),
    })),
    audit: auditResult.rows.map((row) => ({
      ...row,
      created_at: new Date(row.created_at).toISOString(),
    })),
  };
}

async function getActorId(token: string | undefined) {
  const actorId = await getUserIdForSessionToken(token);
  if (actorId === null) {
    throw new AdminManagementValidationError("Your admin session has expired.");
  }
  return actorId;
}

export async function createAdminUserForSession(
  usernameInput: string,
  password: string,
  token: string | undefined,
) {
  const actorId = await getActorId(token);
  const username = usernameInput.trim().toLowerCase();
  if (username.length < 3 || username.length > 20) {
    throw new AdminManagementValidationError("Username must be between 3 and 20 characters.");
  }
  if (password.length < 12 || password.length > 1024) {
    throw new AdminManagementValidationError("Password must be between 12 and 1024 characters.");
  }

  const passwordHash = await hashPassword(password);
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await client.query<{ id: number; username: string }>(
      `INSERT INTO users (username, password_hash)
       VALUES ($1, $2)
       RETURNING id, username`,
      [username, passwordHash],
    );
    const user = result.rows[0];
    await client.query(
      `INSERT INTO admin_audit_log (actor_user_id, target_user_id, action, details)
       VALUES ($1, $2, 'user.created', $3::jsonb)`,
      [actorId, user.id, JSON.stringify({ username: user.username })],
    );
    await client.query("COMMIT");
    return user;
  } catch (error) {
    await client.query("ROLLBACK");
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new AdminManagementValidationError("That username is already in use.");
    }
    throw error;
  } finally {
    client.release();
  }
}

export async function setAdminUserActiveForSession(
  targetUserId: number,
  isActive: boolean,
  token: string | undefined,
) {
  const actorId = await getActorId(token);
  if (!Number.isSafeInteger(targetUserId) || targetUserId < 1) {
    throw new AdminManagementValidationError("Choose a valid user.");
  }
  if (targetUserId === actorId && !isActive) {
    throw new AdminManagementValidationError("You cannot deactivate your own account.");
  }

  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(7319624003)");
    const currentResult = await client.query<{ id: number; username: string }>(
      `SELECT id, username FROM users WHERE id = $1 FOR UPDATE`,
      [targetUserId],
    );
    const target = currentResult.rows[0];
    if (!target) throw new AdminManagementValidationError("That user no longer exists.");

    if (!isActive) {
      const activeUsers = await client.query<{ count: number }>(
        `SELECT COUNT(*)::INTEGER AS count FROM users WHERE is_active = TRUE`,
      );
      if (activeUsers.rows[0].count <= 1) {
        throw new AdminManagementValidationError("At least one active admin account must remain.");
      }
      await client.query(
        `UPDATE logins SET revoked_at = NOW()
         WHERE user_id = $1 AND revoked_at IS NULL`,
        [targetUserId],
      );
    }
    await client.query(`UPDATE users SET is_active = $2 WHERE id = $1`, [
      targetUserId,
      isActive,
    ]);
    await client.query(
      `INSERT INTO admin_audit_log (actor_user_id, target_user_id, action, details)
       VALUES ($1, $2, $3, $4::jsonb)`,
      [
        actorId,
        targetUserId,
        isActive ? "user.activated" : "user.deactivated",
        JSON.stringify({ username: target.username }),
      ],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function resetAdminUserPasswordForSession(
  targetUserId: number,
  password: string,
  token: string | undefined,
) {
  const actorId = await getActorId(token);
  if (!Number.isSafeInteger(targetUserId) || targetUserId < 1) {
    throw new AdminManagementValidationError("Choose a valid user.");
  }
  if (password.length < 12 || password.length > 1024) {
    throw new AdminManagementValidationError("Password must be between 12 and 1024 characters.");
  }

  const passwordHash = await hashPassword(password);
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const targetResult = await client.query<{ username: string }>(
      `SELECT username FROM users WHERE id = $1 FOR UPDATE`,
      [targetUserId],
    );
    const target = targetResult.rows[0];
    if (!target) throw new AdminManagementValidationError("That user no longer exists.");
    await client.query(
      `UPDATE users SET password_hash = $2 WHERE id = $1`,
      [targetUserId, passwordHash],
    );
    await client.query(
      `UPDATE logins SET revoked_at = NOW()
       WHERE user_id = $1 AND revoked_at IS NULL`,
      [targetUserId],
    );
    await client.query(
      `INSERT INTO admin_audit_log (actor_user_id, target_user_id, action, details)
       VALUES ($1, $2, 'user.password_reset', $3::jsonb)`,
      [actorId, targetUserId, JSON.stringify({ username: target.username })],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
