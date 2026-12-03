import "server-only";
import { createHash } from "node:crypto";
import { getPool } from "./db";
import { getUserIdForSessionToken } from "./admin-session";

const contactRateLimit = 8;
const contactRateWindowMs = 8 * 60 * 60 * 1000;
const telegramDeliveryConcurrency = 10;

type ContactTelegramTokenInput = {
  id: number | null;
  name: string;
  token: string;
};

type ContactTelegramToken = {
  id: number;
  name: string;
  bot_token: string;
};

type ContactTelegramDestination = {
  id: number;
  chat_id: string;
};

export type ContactTelegramBotSettings = {
  id: number;
  name: string;
  hasToken: true;
};

export type ContactTelegramAdminSettings = {
  bots: ContactTelegramBotSettings[];
  chatIds: string[];
  selectedBotId: number | null;
};

export class ContactSettingsValidationError extends Error {}

function validateTokens(input: unknown): ContactTelegramTokenInput[] {
  if (!Array.isArray(input)) {
    throw new ContactSettingsValidationError("Telegram bots must be a list.");
  }

  const seenIds = new Set<number>();
  const tokens: ContactTelegramTokenInput[] = [];
  for (const [index, item] of input.entries()) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new ContactSettingsValidationError(`Telegram bot ${index + 1} is invalid.`);
    }

    const row = item as Record<string, unknown>;
    const id = row.id === null ? null : row.id;
    const name = typeof row.name === "string" ? row.name.trim() : "";
    const token = typeof row.token === "string" ? row.token.trim() : "";

    if (id === null && !name && !token) continue;
    if (id !== null && (!Number.isSafeInteger(id) || (id as number) < 1)) {
      throw new ContactSettingsValidationError(`Telegram bot ${index + 1} is invalid.`);
    }
    if (id !== null && seenIds.has(id as number)) {
      throw new ContactSettingsValidationError("A Telegram bot was included more than once.");
    }
    if (id !== null) seenIds.add(id as number);
    if (!name || name.length > 80) {
      throw new ContactSettingsValidationError(
        `Enter a name of 1–80 characters for Telegram bot ${index + 1}.`,
      );
    }
    if (token.length > 256 || (token && !/^\d{6,}:[A-Za-z0-9_-]{20,}$/.test(token))) {
      throw new ContactSettingsValidationError(
        `Enter a valid Telegram bot token for bot ${index + 1}.`,
      );
    }
    if (id === null && !token) {
      throw new ContactSettingsValidationError(
        `Enter a bot token for Telegram bot ${index + 1}.`,
      );
    }

    tokens.push({ id: id as number | null, name, token });
  }

  return tokens;
}

function validateChatIds(input: unknown) {
  if (typeof input !== "string") {
    throw new ContactSettingsValidationError("Chat IDs must be provided as text.");
  }

  const chatIds = [
    ...new Set(
      input
        .trim()
        .split(/[,\r\n]+/)
        .map((chatId) => chatId.trim())
        .filter(Boolean),
    ),
  ];
  if (
    chatIds.some(
      (chatId) =>
        chatId.length > 64 ||
        !(/^-?\d{1,20}$/.test(chatId) || /^@[A-Za-z0-9_]{5,32}$/.test(chatId)),
    )
  ) {
    throw new ContactSettingsValidationError(
      "Use numeric chat IDs or @channel usernames, one per line or separated by commas.",
    );
  }
  return chatIds;
}

function validateSelectedBotId(input: unknown): number | null {
  if (input === null) return null;
  if (!Number.isSafeInteger(input) || (input as number) < 1) {
    throw new ContactSettingsValidationError("Select a valid Telegram bot.");
  }
  return input as number;
}

export async function getContactTelegramSettings(): Promise<ContactTelegramAdminSettings> {
  const pool = getPool();
  const [bots, chatIds, settings] = await Promise.all([
    pool.query<{ id: number; name: string }>(
      `SELECT id, name FROM contact_telegram_tokens ORDER BY id`,
    ),
    pool.query<{ chat_id: string }>(
      `SELECT chat_id FROM contact_telegram_chat_ids ORDER BY id`,
    ),
    pool.query<{ selected_bot_id: number | null }>(
      `SELECT selected_bot_id FROM contact_telegram_settings WHERE singleton = TRUE`,
    ),
  ]);
  return {
    bots: bots.rows.map((bot) => ({ ...bot, hasToken: true })),
    chatIds: chatIds.rows.map((row) => row.chat_id),
    selectedBotId: settings.rows[0]?.selected_bot_id ?? null,
  };
}

export async function saveContactTelegramTokensForSession(
  input: unknown,
  sessionToken: string | undefined,
) {
  const actorId = await getUserIdForSessionToken(sessionToken);
  if (actorId === null) {
    throw new ContactSettingsValidationError("Your admin session has expired.");
  }

  const requestedTokens = validateTokens(input);
  const client = await getPool().connect();

  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(7319624006)");
    const existingResult = await client.query<ContactTelegramToken>(
      `SELECT id, name, bot_token FROM contact_telegram_tokens FOR UPDATE`,
    );
    const existingBots = new Map(existingResult.rows.map((bot) => [bot.id, bot]));
    const resolvedTokens = requestedTokens.map((requested, index) => {
      const existing = requested.id === null ? undefined : existingBots.get(requested.id);
      if (requested.id !== null && !existing) {
        throw new ContactSettingsValidationError(
          `Telegram bot ${index + 1} no longer exists. Reload the page and try again.`,
        );
      }
      const token = requested.token || existing?.bot_token;
      if (!token) {
        throw new ContactSettingsValidationError(
          `Enter a bot token for Telegram bot ${index + 1}.`,
        );
      }
      return { ...requested, token };
    });

    const seenTokens = new Set<string>();
    for (const [index, bot] of resolvedTokens.entries()) {
      if (seenTokens.has(bot.token)) {
        throw new ContactSettingsValidationError(
          `Telegram bot token ${index + 1} duplicates another configured token.`,
        );
      }
      seenTokens.add(bot.token);
    }

    const retainedIds = resolvedTokens
      .map((bot) => bot.id)
      .filter((id): id is number => id !== null);
    for (const bot of resolvedTokens) {
      if (bot.id === null) {
        await client.query(
          `INSERT INTO contact_telegram_tokens (name, bot_token, created_by)
           VALUES ($1, $2, $3)`,
          [bot.name, bot.token, actorId],
        );
      } else {
        await client.query(
          `UPDATE contact_telegram_tokens
           SET name = $2, bot_token = $3, updated_at = NOW()
           WHERE id = $1`,
          [bot.id, bot.name, bot.token],
        );
      }
    }
    await client.query(
      `DELETE FROM contact_telegram_tokens WHERE NOT (id = ANY($1::INTEGER[]))`,
      [retainedIds],
    );
    const savedBots = await client.query<{ id: number; name: string }>(
      `SELECT id, name FROM contact_telegram_tokens ORDER BY id`,
    );
    const selectedBot = await client.query<{ selected_bot_id: number | null }>(
      `SELECT selected_bot_id FROM contact_telegram_settings WHERE singleton = TRUE`,
    );

    await client.query(
      `INSERT INTO admin_audit_log (actor_user_id, action, details)
       VALUES ($1, 'contact.telegram_bots.updated', $2::jsonb)`,
      [actorId, JSON.stringify({ botCount: savedBots.rows.length })],
    );
    await client.query("COMMIT");
    return {
      bots: savedBots.rows.map((bot) => ({ ...bot, hasToken: true as const })),
      selectedBotId: selectedBot.rows[0]?.selected_bot_id ?? null,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function saveContactTelegramChatIdsForSession(
  input: unknown,
  selectedBotIdInput: unknown,
  sessionToken: string | undefined,
) {
  const actorId = await getUserIdForSessionToken(sessionToken);
  if (actorId === null) {
    throw new ContactSettingsValidationError("Your admin session has expired.");
  }

  const chatIds = validateChatIds(input);
  const selectedBotId = validateSelectedBotId(selectedBotIdInput);
  if (chatIds.length > 0 && selectedBotId === null) {
    throw new ContactSettingsValidationError("Select the bot that should send to these chat IDs.");
  }

  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(7319624007)");
    if (selectedBotId !== null) {
      const bot = await client.query(
        `SELECT 1 FROM contact_telegram_tokens WHERE id = $1`,
        [selectedBotId],
      );
      if (bot.rowCount !== 1) {
        throw new ContactSettingsValidationError(
          "The selected Telegram bot no longer exists. Choose another bot and try again.",
        );
      }
    }

    await client.query(
      `UPDATE contact_telegram_settings
       SET selected_bot_id = $1
       WHERE singleton = TRUE`,
      [selectedBotId],
    );
    await client.query("DELETE FROM contact_telegram_chat_ids");
    for (const chatId of chatIds) {
      await client.query(
        `INSERT INTO contact_telegram_chat_ids (chat_id, created_by)
         VALUES ($1, $2)`,
        [chatId, actorId],
      );
    }
    await client.query(
      `INSERT INTO admin_audit_log (actor_user_id, action, details)
       VALUES ($1, 'contact.telegram_chat_ids.updated', $2::jsonb)`,
      [actorId, JSON.stringify({ chatIdCount: chatIds.length, selectedBotId })],
    );
    await client.query("COMMIT");
    return { chatIds, selectedBotId };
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
  const result = await getPool().query<ContactTelegramDestination & { bot_token: string }>(
    `SELECT chat_ids.id, tokens.bot_token, chat_ids.chat_id
     FROM contact_telegram_settings AS settings
     JOIN contact_telegram_tokens AS tokens ON tokens.id = settings.selected_bot_id
     CROSS JOIN contact_telegram_chat_ids AS chat_ids
     WHERE settings.singleton = TRUE
     ORDER BY chat_ids.id`,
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
