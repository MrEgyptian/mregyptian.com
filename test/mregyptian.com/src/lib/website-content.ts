import "server-only";
import { revalidatePath } from "next/cache";
import { parseSkillAreas, skillAreas, type SkillArea } from "../data/skills";
import {
  editablePages,
  pageContentDefaults,
  type PageContentKey,
  type PageContentMap,
} from "../data/page-content";
import { getPool } from "./db";
import { getUserIdForSessionToken } from "./admin-session";

type ContentRow = { payload: unknown };

export type WebsiteChange = {
  id: string;
  content_key: string;
  action: string;
  changed_at: Date | string;
  username: string | null;
};

export class ContentValidationError extends Error {}
export class UnauthenticatedContentError extends Error {}

const iconNames = new Set([
  "home",
  "about",
  "projects",
  "focus",
  "services",
  "contact",
  "email",
  "telegram",
  "github",
  "whatsapp",
  "facebook",
  "web",
  "backend",
  "automation",
  "systems",
  "security",
  "problem",
  "build",
  "learn",
  "arrow",
  "menu",
  "close",
]);

function validatePageValue(template: unknown, value: unknown, path: string): void {
  const field = path.split(".").pop();
  if (typeof template === "string") {
    if (typeof value !== "string" || value.length > 10_000) {
      throw new ContentValidationError(`${path} must be a string under 10,000 characters.`);
    }
    if (field === "icon" && !iconNames.has(value)) {
      throw new ContentValidationError(`${path} must use a supported site icon.`);
    }
    if (
      field === "image" &&
      (!/^\/images\/[A-Za-z0-9._/-]+$/.test(value) ||
        value.split("/").includes(".."))
    ) {
      throw new ContentValidationError(`${path} must be a local path under /images/.`);
    }
    if (
      field === "href" &&
      !/^(https?:\/\/|mailto:|tel:|\/(?!\/))/.test(value)
    ) {
      throw new ContentValidationError(`${path} must be a safe web, mail, telephone, or local link.`);
    }
    return;
  }

  if (Array.isArray(template)) {
    if (!Array.isArray(value) || value.length > 100) {
      throw new ContentValidationError(`${path} must be an array with at most 100 entries.`);
    }
    if (template.length > 0) {
      value.forEach((entry, index) =>
        validatePageValue(template[0], entry, `${path}[${index}]`),
      );
    }
    return;
  }

  if (template && typeof template === "object") {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new ContentValidationError(`${path} must be an object.`);
    }
    const expectedKeys = Object.keys(template);
    const actualKeys = Object.keys(value);
    if (
      actualKeys.length !== expectedKeys.length ||
      expectedKeys.some((key) => !Object.hasOwn(value, key))
    ) {
      throw new ContentValidationError(`${path} must contain exactly: ${expectedKeys.join(", ")}.`);
    }
    for (const key of expectedKeys) {
      validatePageValue(
        (template as Record<string, unknown>)[key],
        (value as Record<string, unknown>)[key],
        `${path}.${key}`,
      );
    }
    return;
  }

  if (typeof value !== typeof template) {
    throw new ContentValidationError(`${path} has an invalid value.`);
  }
}

function validatePageContent<K extends PageContentKey>(
  key: K,
  input: unknown,
): PageContentMap[K] {
  validatePageValue(pageContentDefaults[key], input, key);
  return input as PageContentMap[K];
}

export async function getPublishedPageContent<K extends PageContentKey>(
  key: K,
): Promise<PageContentMap[K]> {
  const fallback = pageContentDefaults[key];
  if (!process.env.DATABASE_URL) return fallback;

  const result = await getPool().query<ContentRow>(
    `SELECT payload
     FROM website_content
     WHERE content_key = $1 AND status = 'published'`,
    [`page.${key}`],
  );
  const row = result.rows[0];
  return row ? validatePageContent(key, row.payload) : fallback;
}

export async function getAdminPageEditorData() {
  if (!process.env.DATABASE_URL) {
    return editablePages.map((page) => ({
      ...page,
      payload: pageContentDefaults[page.key],
    }));
  }

  const result = await getPool().query<{
    content_key: string;
    payload: unknown;
  }>(
    `SELECT content_key, payload
     FROM website_content
     WHERE content_type = 'page' AND status = 'published'`,
  );
  const savedContent = new Map(
    result.rows.map((row) => [row.content_key, row.payload]),
  );
  return editablePages.map((page) => ({
    ...page,
    payload: validatePageContent(
      page.key,
      savedContent.get(`page.${page.key}`) ?? pageContentDefaults[page.key],
    ),
  }));
}

export async function getPublishedSkillAreas(): Promise<SkillArea[]> {
  if (!process.env.DATABASE_URL) return skillAreas;

  const result = await getPool().query<ContentRow>(
    `SELECT payload
     FROM website_content
     WHERE content_key = 'skills.areas' AND status = 'published'`,
  );
  const row = result.rows[0];
  if (!row) {
    throw new Error("Published Skills content is missing from website_content.");
  }
  return parseSkillAreas(row.payload);
}

export async function getAdminWorkspaceData() {
  const pool = getPool();
  const [contentResult, activityResult] = await Promise.all([
    pool.query<ContentRow>(
      `SELECT payload
       FROM website_content
       WHERE content_key = 'skills.areas' AND status = 'published'`,
    ),
    pool.query<WebsiteChange>(
      `SELECT h.id, h.content_key, h.action, h.changed_at, u.username
       FROM website_change_history AS h
       LEFT JOIN users AS u ON u.id = h.changed_by
       ORDER BY h.changed_at DESC
       LIMIT 8`,
    ),
  ]);
  const content = contentResult.rows[0];
  if (!content) throw new Error("Published Skills content is missing from website_content.");

  return {
    skills: parseSkillAreas(content.payload),
    activity: activityResult.rows.map((row) => ({
      ...row,
      changed_at:
        row.changed_at instanceof Date ? row.changed_at.toISOString() : row.changed_at,
    })),
  };
}

export async function saveSkillAreasForSession(input: unknown, token: string | undefined) {
  const userId = await getUserIdForSessionToken(token);
  if (userId === null) throw new UnauthenticatedContentError("Your admin session has expired.");

  let areas: SkillArea[];
  try {
    areas = parseSkillAreas(input);
  } catch (error) {
    if (error instanceof Error) throw new ContentValidationError(error.message);
    throw error;
  }

  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const currentResult = await client.query<{ id: string; payload: unknown }>(
      `SELECT id, payload
       FROM website_content
       WHERE content_key = 'skills.areas' AND status = 'published'
       FOR UPDATE`,
    );
    const current = currentResult.rows[0];
    if (!current) throw new Error("Published Skills content is missing from website_content.");

    const nextPayload = JSON.stringify(areas);
    await client.query(
      `UPDATE website_content
       SET payload = $1::jsonb,
           version = version + 1,
           updated_by = $2,
           updated_at = NOW()
       WHERE id = $3`,
      [nextPayload, userId, current.id],
    );
    await client.query(
      `INSERT INTO website_change_history
         (content_id, content_key, action, before_payload, after_payload, changed_by)
       VALUES ($1, 'skills.areas', 'update', $2::jsonb, $3::jsonb, $4)`,
      [current.id, JSON.stringify(current.payload), nextPayload, userId],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  revalidatePath("/skills");
  revalidatePath("/admin");
  return areas;
}

export async function savePageContentForSession(
  key: PageContentKey,
  serializedPayload: string,
  token: string | undefined,
) {
  const userId = await getUserIdForSessionToken(token);
  if (userId === null) {
    throw new UnauthenticatedContentError("Your admin session has expired.");
  }
  if (!editablePages.some((page) => page.key === key)) {
    throw new ContentValidationError("That page cannot be edited.");
  }
  if (serializedPayload.length > 200_000) {
    throw new ContentValidationError("Page content must be under 200 KB.");
  }

  let payload: PageContentMap[PageContentKey];
  try {
    payload = validatePageContent(key, JSON.parse(serializedPayload));
  } catch (error) {
    if (error instanceof ContentValidationError) throw error;
    if (error instanceof SyntaxError) {
      throw new ContentValidationError("Page content must be valid JSON.");
    }
    throw error;
  }

  const definition = editablePages.find((page) => page.key === key);
  if (!definition) throw new ContentValidationError("That page cannot be edited.");

  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(7319624004)");
    const currentResult = await client.query<{
      id: string;
      payload: unknown;
    }>(
      `SELECT id, payload
       FROM website_content
       WHERE content_key = $1
       FOR UPDATE`,
      [`page.${key}`],
    );
    const current = currentResult.rows[0];
    let contentId: string;
    let action: "create" | "update";
    if (current) {
      contentId = current.id;
      action = "update";
      await client.query(
        `UPDATE website_content
         SET title = $1,
             payload = $2::jsonb,
             status = 'published',
             version = version + 1,
             updated_by = $3,
             updated_at = NOW()
         WHERE id = $4`,
        [definition.title, JSON.stringify(payload), userId, contentId],
      );
    } else {
      action = "create";
      const inserted = await client.query<{ id: string }>(
        `INSERT INTO website_content
           (content_key, content_type, slug, title, payload, status, created_by, updated_by)
         VALUES ($1, 'page', $2, $3, $4::jsonb, 'published', $5, $5)
         RETURNING id`,
        [`page.${key}`, key, definition.title, JSON.stringify(payload), userId],
      );
      contentId = inserted.rows[0].id;
    }

    await client.query(
      `INSERT INTO website_change_history
         (content_id, content_key, action, before_payload, after_payload, changed_by)
       VALUES ($1, $2, $3, $4::jsonb, $5::jsonb, $6)`,
      [
        contentId,
        `page.${key}`,
        action,
        current ? JSON.stringify(current.payload) : null,
        JSON.stringify(payload),
        userId,
      ],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  revalidatePath(definition.path);
  revalidatePath("/admin/pages");
  return payload;
}
