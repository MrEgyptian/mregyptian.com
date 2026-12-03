import "server-only";
import { createHash } from "node:crypto";
import { getPool } from "./db";
import { getUserIdForSessionToken } from "./admin-session";

const contactRateLimit = 8;
const contactRateWindowMs = 8 * 60 * 60 * 1000;
const telegramDeliveryConcurrency = 10;

export type ContactTelegramBotInput = {
  id: number | null;
  token: string;
  chatId: string;
};

type ContactTelegramBot = {
  id: number;
  bot_token: string;
  chat_id: string;
};

export type ContactTelegramBotSettings = {
  id: number;
  chatId: string;
  hasToken: true;
};

export class ContactSettingsValidationError extends Error {}

function validateBots(input: unknown): ContactTelegramBotInput[] {
  if (!Array.isArray(input)) {
    throw new ContactSettingsValidationError("Telegram destinations must be a list.");
  }

  const seenIds = new Set<number>();
  const bots: ContactTelegramBotInput[] = [];
  for (const [index, item] of input.entries()) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new ContactSettingsValidationError(`Telegram destination ${index + 1} is invalid.`);
    }

    const row = item as Record<string, unknown>;
    const id = row.id === null ? null : row.id;
    const token = typeof row.token === "string" ? row.token.trim() : "";
    const chatId = typeof row.chatId === "string" ? row.chatId.trim() : "";

    if (id === null && !token && !chatId) continue;
    if (id !== null && (!Number.isSafeInteger(id) || (id as number) < 1)) {
      throw new ContactSettingsValidationError(`Telegram destination ${index + 1} is invalid.`);
    }
    if (id !== null && seenIds.has(id as number)) {
      throw new ContactSettingsValidationError("A Telegram destination was included more than once.");
    }
    if (id !== null) seenIds.add(id as number);
    if (token.length > 256 || (token && !/^\d{6,}:[A-Za-z0-9_-]{20,}$/.test(token))) {
      throw new ContactSettingsValidationError(
        `Enter a valid Telegram bot token for destination ${index + 1}.`,
      );
    }
    if (
      !chatId ||
      chatId.length > 64 ||
      !(/^-?\d{1,20}$/.test(chatId) || /^@[A-Za-z0-9_]{5,32}$/.test(chatId))
    ) {
      throw new ContactSettingsValidationError(
        `Enter a numeric chat ID or @channel username for destination ${index + 1}.`,
      );
    }

    bots.push({ id: id as number | null, token, chatId });
  }

  return bots;
}

export async function getContactTelegramBotSettings(): Promise<ContactTelegramBotSettings[]> {
  const result = await getPool().query<{ id: number; chat_id: string }>(
    `SELECT id, chat_id FROM contact_telegram_bots ORDER BY id`,
  );
  return result.rows.map((row) => ({ id: row.id, chatId: row.chat_id, hasToken: true }));
}

export async function saveContactTelegramBotsForSession(
  input: unknown,
  sessionToken: string | undefined,
) {
  const actorId = await getUserIdForSessionToken(sessionToken);
  if (actorId === null) {
    throw new ContactSettingsValidationError("Your admin session has expired.");
  }

  const requestedBots = validateBots(input);
  const client = await getPool().connect();

  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(7319624005)");
    const existingResult = await client.query<ContactTelegramBot>(
      `SELECT id, bot_token, chat_id FROM contact_telegram_bots FOR UPDATE`,
    );
    const existingBots = new Map(existingResult.rows.map((bot) => [bot.id, bot]));
    const resolvedBots = requestedBots.map((requested, index) => {
      const existing = requested.id === null ? undefined : existingBots.get(requested.id);
      if (requested.id !== null && !existing) {
        throw new ContactSettingsValidationError(
          `Telegram destination ${index + 1} no longer exists. Reload the page and try again.`,
        );
      }
      const token = requested.token || existing?.bot_token;
      if (!token) {
        throw new ContactSettingsValidationError(
          `Enter a bot token for Telegram destination ${index + 1}.`,
        );
      }
      return { token, chatId: requested.chatId };
    });

    await client.query("DELETE FROM contact_telegram_bots");
    const savedBots: ContactTelegramBotSettings[] = [];
    for (const bot of resolvedBots) {
      const result = await client.query<{ id: number; chat_id: string }>(
        `INSERT INTO contact_telegram_bots (bot_token, chat_id, created_by)
         VALUES ($1, $2, $3)
         RETURNING id, chat_id`,
        [bot.token, bot.chatId, actorId],
      );
      savedBots.push({
        id: result.rows[0].id,
        chatId: result.rows[0].chat_id,
        hasToken: true,
      });
    }

    await client.query(
      `INSERT INTO admin_audit_log (actor_user_id, action, details)
       VALUES ($1, 'contact.telegram_bots.updated', $2::jsonb)`,
      [actorId, JSON.stringify({ destinationCount: savedBots.length })],
    );
    await client.query("COMMIT");
    return savedBots;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function recordContactSubmission(ipAddress: string | null) {
  const ipHash = createHash("sha256")
    .update(ipAddress ?? "unattributed-contact-client")
    .digest("hex");
  const result = await getPool().query<{
    message_count: number;
    window_started_at: Date | string;
  }>(
    `INSERT INTO contact_rate_limits (ip_hash, window_started_at, message_count)
     VALUES ($1, NOW(), 1)
     ON CONFLICT (ip_hash) DO UPDATE
     SET window_started_at = CASE
           WHEN contact_rate_limits.window_started_at <= NOW() - INTERVAL '8 hours'
             THEN NOW()
           ELSE contact_rate_limits.window_started_at
         END,
         message_count = CASE
           WHEN contact_rate_limits.window_started_at <= NOW() - INTERVAL '8 hours'
             THEN 1
           ELSE contact_rate_limits.message_count + 1
         END
     RETURNING message_count, window_started_at`,
    [ipHash],
  );
  const row = result.rows[0];
  const retryAt = new Date(row.window_started_at).getTime() + contactRateWindowMs;
  return {
    allowed: row.message_count <= contactRateLimit,
    retryAfterSeconds: Math.max(1, Math.ceil((retryAt - Date.now()) / 1000)),
  };
}

export type ContactMessage = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export async function deliverContactMessage(message: ContactMessage) {
  const result = await getPool().query<ContactTelegramBot>(
    `SELECT id, bot_token, chat_id FROM contact_telegram_bots ORDER BY id`,
  );
  const bots = result.rows;
  if (bots.length === 0) return { delivered: 0, failed: 0 };

  const text = [
    "New website contact",
    `Name: ${message.name}`,
    `Email: ${message.email}`,
    `Subject: ${message.subject}`,
    "",
    message.message,
  ].join("\n");

  const outcomes: boolean[] = [];
  let nextBotIndex = 0;
  async function deliverNext() {
    while (nextBotIndex < bots.length) {
      const bot = bots[nextBotIndex];
      nextBotIndex += 1;
      try {
        const response = await fetch(
          `https://api.telegram.org/bot${bot.bot_token}/sendMessage`,
          {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ chat_id: bot.chat_id, text }),
            cache: "no-store",
            signal: AbortSignal.timeout(10_000),
          },
        );
        const payload: unknown = await response.json();
        const delivered =
          response.ok &&
          typeof payload === "object" &&
          payload !== null &&
          "ok" in payload &&
          payload.ok === true;
        if (!delivered) {
          console.error("Telegram contact delivery was rejected for destination", bot.id);
        }
        outcomes.push(delivered);
      } catch (error) {
        console.error(
          "Telegram contact delivery failed for destination",
          bot.id,
          error instanceof Error ? error.name : "Unknown error",
        );
        outcomes.push(false);
      }
    }
  }

  await Promise.all(
    Array.from(
      { length: Math.min(telegramDeliveryConcurrency, bots.length) },
      () => deliverNext(),
    ),
  );

  const delivered = outcomes.filter(Boolean).length;
  if (delivered > 0 && delivered < bots.length) {
    console.error(`Contact message delivered to ${delivered} of ${bots.length} destinations.`);
  }
  return { delivered, failed: bots.length - delivered };
}
