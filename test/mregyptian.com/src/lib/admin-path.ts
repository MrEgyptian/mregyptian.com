import "server-only";
import { getPool } from "./db";
import { getUserIdForSessionToken } from "./admin-session";

const defaultAdminPath = "/admin";
const cacheDurationMs = 2000;
const reservedPaths = new Set([
  "/about",
  "/blog",
  "/contact",
  "/opengraph-image",
  "/privacy",
  "/projects",
  "/robots.txt",
  "/services",
  "/sitemap.xml",
  "/skills",
]);

export type AdminPathSettings = {
  path: string;
  envDefaultPath: string;
  isOverride: boolean;
};

export class AdminPathValidationError extends Error {}
export class UnauthenticatedAdminPathError extends Error {}

let cachedSettings: AdminPathSettings | undefined;
let cachedUntil = 0;

export function validateAdminPath(value: string) {
  const path = value.trim();
  const segments = path.startsWith("/") ? path.slice(1).split("/") : [];

  if (
    path.length > 200 ||
    segments.length === 0 ||
    segments.length > 8 ||
    segments.some((segment) => !/^[A-Za-z0-9][A-Za-z0-9_-]{0,62}$/.test(segment)) ||
    (segments[0] === "admin" && path !== defaultAdminPath) ||
    segments[0] === "api" ||
    segments[0] === "_next" ||
    reservedPaths.has(path)
  ) {
    throw new AdminPathValidationError(
      "Use a path like /control-panel or /private/admin. It cannot overlap a reserved site route.",
    );
  }

  return path;
}

function getEnvDefaultPath() {
  const configuredPath = process.env.ADMIN_PATH?.trim() || defaultAdminPath;
  return validateAdminPath(configuredPath);
}

function cacheSettings(settings: AdminPathSettings) {
  cachedSettings = settings;
  cachedUntil = Date.now() + cacheDurationMs;
  return settings;
}

export async function getAdminPathSettings(): Promise<AdminPathSettings> {
  if (cachedSettings && Date.now() < cachedUntil) return cachedSettings;

  const envDefaultPath = getEnvDefaultPath();
  if (!process.env.DATABASE_URL) {
    return cacheSettings({ path: envDefaultPath, envDefaultPath, isOverride: false });
  }

  try {
    const result = await getPool().query<{ setting_value: string }>(
      `SELECT setting_value
       FROM site_settings
       WHERE setting_key = 'admin_path'`,
    );
    const override = result.rows[0]?.setting_value;
    return cacheSettings({
      path: override ? validateAdminPath(override) : envDefaultPath,
      envDefaultPath,
      isOverride: Boolean(override),
    });
  } catch (error) {
    console.error("Could not load the admin path from PostgreSQL; using ADMIN_PATH.", error);
    return cacheSettings({ path: envDefaultPath, envDefaultPath, isOverride: false });
  }
}

export async function saveAdminPathForSession(input: string, token: string | undefined) {
  const userId = await getUserIdForSessionToken(token);
  if (userId === null) {
    throw new UnauthenticatedAdminPathError("Your admin session has expired.");
  }

  const envDefaultPath = getEnvDefaultPath();
  const requestedPath = input.trim();
  const newOverride = requestedPath ? validateAdminPath(requestedPath) : null;
  const path = newOverride ?? envDefaultPath;
  const client = await getPool().connect();

  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(7319624002)");
    const currentResult = await client.query<{ setting_value: string }>(
      `SELECT setting_value
       FROM site_settings
       WHERE setting_key = 'admin_path'
       FOR UPDATE`,
    );
    const currentOverride = currentResult.rows[0]?.setting_value ?? null;
    const previousPath = currentOverride ? validateAdminPath(currentOverride) : envDefaultPath;

    if (newOverride === null) {
      await client.query("DELETE FROM site_settings WHERE setting_key = 'admin_path'");
    } else {
      await client.query(
        `INSERT INTO site_settings (setting_key, setting_value, updated_by, updated_at)
         VALUES ('admin_path', $1, $2, NOW())
         ON CONFLICT (setting_key)
         DO UPDATE SET setting_value = EXCLUDED.setting_value,
                       updated_by = EXCLUDED.updated_by,
                       updated_at = NOW()`,
        [newOverride, userId],
      );
    }

    if (previousPath !== path) {
      await client.query(
        `INSERT INTO website_change_history
           (content_key, action, before_payload, after_payload, changed_by)
         VALUES (
           'site_settings.admin_path',
           'update',
           $1::jsonb,
           $2::jsonb,
           $3
         )`,
        [JSON.stringify(previousPath), JSON.stringify(path), userId],
      );
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  cacheSettings({
    path,
    envDefaultPath,
    isOverride: newOverride !== null,
  });
  return { path, envDefaultPath, isOverride: newOverride !== null };
}
