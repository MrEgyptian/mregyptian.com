"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import {
  lookupContactTelegramBotUsername,
  saveContactTelegramChatIds,
  saveContactTelegramMessageTemplate,
  saveContactTelegramTokens,
} from "./actions";

type UsernameLookupStatus = "idle" | "checking" | "verified" | "failed";

type TelegramBotEntry = {
  id: number | null;
  name: string;
  username: string | null;
  hasToken: boolean;
  token: string;
  usernameLookupStatus: UsernameLookupStatus;
  usernameLookupError: string;
  key: string;
};

function getBotNameError(name: string) {
  const trimmedName = name.trim();
  if (!trimmedName) return "Enter a bot name.";
  if (trimmedName.length > 80) return "Bot names must be 80 characters or fewer.";
  return "";
}

function getBotTokenError(bot: TelegramBotEntry) {
  const token = bot.token.trim();
  if (!token && bot.hasToken) return "";
  if (!token) return "Enter a bot token.";
  if (!/^\d{6,}:[A-Za-z0-9_-]{20,}$/.test(token)) {
    return "Enter a valid Telegram bot token.";
  }
  if (bot.usernameLookupStatus === "failed") {
    return bot.usernameLookupError || "Telegram could not verify this bot token.";
  }
  return "";
}

function hasDuplicateBotToken(bots: TelegramBotEntry[], index: number) {
  const token = bots[index].token.trim();
  return Boolean(
    token &&
      bots.some((bot, otherIndex) => otherIndex !== index && bot.token.trim() === token),
  );
}

function getChatIdsValidation(value: string) {
  const chatIds = [
    ...new Set(
      value
        .trim()
        .split(/[,\r\n]+/)
        .map((chatId) => chatId.trim())
        .filter(Boolean),
    ),
  ];
  const hasInvalidId = chatIds.some(
    (chatId) =>
      chatId.length > 64 ||
      !(/^-?\d{1,20}$/.test(chatId) || /^@[A-Za-z0-9_]{5,32}$/.test(chatId)),
  );
  return {
    chatIds,
    error: hasInvalidId
      ? "Use numeric chat IDs or @channel usernames, one per line or separated by commas."
      : "",
  };
}

function InputFeedback({
  id,
  error,
  success,
}: {
  id: string;
  error: string;
  success: string;
}) {
  if (error) {
    return (
      <p id={id} role="status" className="mt-1.5 text-xs text-rose-300">
        {error}
      </p>
    );
  }
  if (success) {
    return (
      <p id={id} className="mt-1.5 text-xs text-emerald-300">
        {success}
      </p>
    );
  }
  return <p id={id} className="sr-only" />;
}

export function ContactTelegramManager({
  initialSettings,
}: {
  initialSettings: {
    bots: { id: number; name: string; username: string | null; hasToken: true }[];
    chatIds: string[];
    selectedBotId: number | null;
    messageTemplate: string;
  };
}) {
  const [bots, setBots] = useState<TelegramBotEntry[]>(
    initialSettings.bots.map((bot) => ({
      ...bot,
      token: "",
      usernameLookupStatus: bot.username ? "verified" : "idle",
      usernameLookupError: "",
      key: String(bot.id),
    })),
  );
  const [chatIds, setChatIds] = useState(initialSettings.chatIds.join("\n"));
  const [messageTemplate, setMessageTemplate] = useState(initialSettings.messageTemplate);
  const [selectedBotId, setSelectedBotId] = useState(
    initialSettings.selectedBotId === null ? "" : String(initialSettings.selectedBotId),
  );
  const [tokenNotice, setTokenNotice] = useState("");
  const [tokenError, setTokenError] = useState("");
  const [chatIdNotice, setChatIdNotice] = useState("");
  const [chatIdError, setChatIdError] = useState("");
  const [templateNotice, setTemplateNotice] = useState("");
  const [templateError, setTemplateError] = useState("");
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [isSavingTokens, startSavingTokens] = useTransition();
  const [isSavingChatIds, startSavingChatIds] = useTransition();
  const [isSavingTemplate, startSavingTemplate] = useTransition();
  const usernameLookupTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const chatIdsValidation = getChatIdsValidation(chatIds);
  const selectedBot = bots.find((bot) => String(bot.id) === selectedBotId);
  const selectedBotError =
    (touchedFields.selectedBot || touchedFields.chatIds) &&
    !chatIdsValidation.error &&
    chatIdsValidation.chatIds.length > 0 &&
    !selectedBot
      ? "Select a configured bot to send these IDs."
      : "";
  const selectedBotSuccess =
    touchedFields.selectedBot && selectedBot ? "Messages will use this bot." : "";
  const hasBotTokenErrors = bots.some(
    (bot, index) =>
      getBotNameError(bot.name) ||
      getBotTokenError(bot) ||
      bot.usernameLookupStatus === "checking" ||
      hasDuplicateBotToken(bots, index),
  );

  function touchField(name: string) {
    setTouchedFields((current) => ({ ...current, [name]: true }));
  }

  function updateBot(index: number, patch: Partial<TelegramBotEntry>) {
    setBots((current) =>
      current.map((bot, itemIndex) => (itemIndex === index ? { ...bot, ...patch } : bot)),
    );
  }

  function addBot() {
    const key = globalThis.crypto.randomUUID();
    setBots((current) => [
      ...current,
      {
        id: null,
        name: "",
        username: null,
        hasToken: false,
        token: "",
        usernameLookupStatus: "idle",
        usernameLookupError: "",
        key,
      },
    ]);
    setTouchedFields((current) => ({
      ...current,
      [`${key}:name`]: true,
      [`${key}:token`]: true,
    }));
    setTokenError("");
  }

  function removeBot(index: number) {
    const bot = bots[index];
    const timer = usernameLookupTimers.current.get(bot.key);
    if (timer) clearTimeout(timer);
    usernameLookupTimers.current.delete(bot.key);
    setBots((current) => current.filter((entry) => entry.key !== bot.key));
    setTokenError("");
  }

  function updateBotToken(index: number, token: string) {
    const bot = bots[index];
    const timer = usernameLookupTimers.current.get(bot.key);
    if (timer) clearTimeout(timer);
    usernameLookupTimers.current.delete(bot.key);
    touchField(`${bot.key}:token`);
    setTokenError("");

    const trimmedToken = token.trim();
    if (!trimmedToken && bot.hasToken) {
      updateBot(index, {
        token,
        usernameLookupStatus: "idle",
        usernameLookupError: "",
      });
      return;
    }
    if (!/^\d{6,}:[A-Za-z0-9_-]{20,}$/.test(trimmedToken)) {
      updateBot(index, {
        token,
        username: null,
        usernameLookupStatus: "idle",
        usernameLookupError: "",
      });
      return;
    }

    updateBot(index, {
      token,
      username: null,
      usernameLookupStatus: "checking",
      usernameLookupError: "",
    });
    const lookupTimer = setTimeout(async () => {
      usernameLookupTimers.current.delete(bot.key);
      try {
        const result = await lookupContactTelegramBotUsername(trimmedToken);
        setBots((current) =>
          current.map((entry) =>
            entry.key === bot.key && entry.token.trim() === trimmedToken
              ? {
                  ...entry,
                  username: result.ok ? result.username : null,
                  usernameLookupStatus: result.ok ? "verified" : "failed",
                  usernameLookupError: result.ok ? "" : result.message,
                }
              : entry,
          ),
        );
      } catch {
        setBots((current) =>
          current.map((entry) =>
            entry.key === bot.key && entry.token.trim() === trimmedToken
              ? {
                  ...entry,
                  username: null,
                  usernameLookupStatus: "failed",
                  usernameLookupError: "Could not check the token. Check your connection and retry.",
                }
              : entry,
          ),
        );
      }
    }, 600);
    usernameLookupTimers.current.set(bot.key, lookupTimer);
  }

  useEffect(
    () => () => {
      usernameLookupTimers.current.forEach((timer) => clearTimeout(timer));
      usernameLookupTimers.current.clear();
    },
    [],
  );

  function saveTokens(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTokenNotice("");
    setTokenError("");
    setTouchedFields((current) => ({
      ...current,
      ...Object.fromEntries(
        bots.flatMap((bot) => [
          [`${bot.key}:name`, true],
          [`${bot.key}:token`, true],
        ]),
      ),
    }));
    if (
      bots.some(
        (bot, index) =>
          getBotNameError(bot.name) ||
          getBotTokenError(bot) ||
          bot.usernameLookupStatus === "checking" ||
          hasDuplicateBotToken(bots, index),
      )
    ) {
      return;
    }

    startSavingTokens(async () => {
      try {
        const result = await saveContactTelegramTokens(
          bots.map(({ id, name, token }) => ({ id, name, token })),
        );
        if (!result.ok) {
          setTokenError(result.message);
          return;
        }
        setBots(
          result.bots.map((bot) => ({
            ...bot,
            token: "",
            usernameLookupStatus: bot.username ? "verified" : "idle",
            usernameLookupError: "",
            key: String(bot.id),
          })),
        );
        setSelectedBotId(
          result.selectedBotId === null ? "" : String(result.selectedBotId),
        );
        setTokenNotice("Telegram bot tokens saved.");
      } catch {
        setTokenError("Could not save bot tokens. Check the database connection and try again.");
      }
    });
  }

  function saveChatIds(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setChatIdNotice("");
    setChatIdError("");
    touchField("chatIds");
    touchField("selectedBot");
    if (
      chatIdsValidation.error ||
      (chatIdsValidation.chatIds.length > 0 && !selectedBot)
    ) {
      return;
    }

    startSavingChatIds(async () => {
      try {
        const selectedId = selectedBotId ? Number(selectedBotId) : null;
        const result = await saveContactTelegramChatIds(chatIds, selectedId);
        if (!result.ok) {
          setChatIdError(result.message);
          return;
        }
        setChatIds(result.chatIds.join("\n"));
        setSelectedBotId(
          result.selectedBotId === null ? "" : String(result.selectedBotId),
        );
        setChatIdNotice("Telegram chat IDs saved.");
      } catch {
        setChatIdError("Could not save chat IDs. Check the database connection and try again.");
      }
    });
  }

  function saveTemplate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTemplateNotice("");
    setTemplateError("");
    startSavingTemplate(async () => {
      try {
        const result = await saveContactTelegramMessageTemplate(messageTemplate);
        if (!result.ok) {
          setTemplateError(result.message);
          return;
        }
        setMessageTemplate(result.messageTemplate);
        setTemplateNotice("Telegram message format saved.");
      } catch {
        setTemplateError(
          "Could not save the message format. Check the database connection and try again.",
        );
      }
    });
  }

  const inputClassName =
    "mt-2 min-h-11 w-full rounded-xl border bg-slate-950/50 px-3 text-sm text-white outline-none placeholder:text-slate-600 disabled:opacity-60";
  const validInputClassName = "border-white/10 focus:border-cyan-400/60";
  const invalidInputClassName = "border-rose-400/70 focus:border-rose-300";

  return (
    <div className="mt-8 max-w-5xl space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-cyan-300/15 bg-gradient-to-br from-cyan-400/[0.08] via-[#111a2b] to-[#101729] p-5 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-cyan-300/[0.08] blur-3xl"
        />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-300">
              MESSAGE DELIVERY
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Telegram settings
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Manage bot credentials and recipient IDs independently. One selected bot delivers
              each contact message to every saved ID.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:min-w-64">
            <div className="rounded-2xl border border-white/[0.08] bg-black/15 px-4 py-3">
              <p className="text-2xl font-semibold tabular-nums text-white">{bots.length}</p>
              <p className="mt-1 text-xs text-slate-400">
                configured bot{bots.length === 1 ? "" : "s"}
              </p>
            </div>
            <div className="rounded-2xl border border-white/[0.08] bg-black/15 px-4 py-3">
              <p className="text-2xl font-semibold tabular-nums text-white">
                {chatIdsValidation.chatIds.length}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                recipient{chatIdsValidation.chatIds.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        </div>
      </section>

      <form
        noValidate
        onSubmit={saveTokens}
        className="rounded-3xl border border-white/[0.08] bg-[#101729]/90 p-5 shadow-xl shadow-black/10 sm:p-7"
      >
        <div className="flex flex-col gap-3 border-b border-white/[0.07] pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-mono text-[10px] tracking-[0.18em] text-cyan-300">01 / CREDENTIALS</p>
            <h3 className="mt-2 text-lg font-semibold text-white">Bot tokens</h3>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-400">
              Tokens stay private. Leave a configured token blank to keep it unchanged; usernames
              are verified with Telegram as you enter a token.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs text-slate-300">
            <span className="size-1.5 rounded-full bg-cyan-300" />
            {bots.length} configured
          </span>
        </div>
        <div className="mt-5 space-y-4">
          {bots.map((bot, index) => {
            const nameTouched = touchedFields[`${bot.key}:name`];
            const tokenTouched = touchedFields[`${bot.key}:token`];
            const nameError = nameTouched ? getBotNameError(bot.name) : "";
            const tokenError = tokenTouched
              ? getBotTokenError(bot) ||
                (hasDuplicateBotToken(bots, index)
                  ? "This token is already listed for another bot."
                  : "")
              : "";
            const nameFeedbackId = `telegram-bot-name-${bot.key}-feedback`;
            const tokenFeedbackId = `telegram-bot-token-${bot.key}-feedback`;
            const nameSuccess = nameTouched && !nameError ? "Bot name looks good." : "";
            const tokenSuccess =
              tokenTouched && !tokenError
                ? bot.token.trim()
                  ? bot.usernameLookupStatus === "checking"
                    ? "Checking token with Telegram..."
                    : bot.usernameLookupStatus === "verified"
                      ? "Token verified."
                      : "Token format looks good."
                  : "Saved token will be kept."
                : "";
            return (
              <fieldset
                key={bot.key}
                disabled={isSavingTokens}
                className="grid gap-4 rounded-2xl border border-white/[0.07] bg-[#0c1322]/70 p-4 transition-colors hover:border-white/[0.12] sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)_auto] sm:items-end sm:p-5"
              >
                <legend className="px-2 text-xs font-medium text-slate-400">
                  Telegram bot {index + 1}
                </legend>
                <label className="block text-sm font-medium text-slate-300">
                  Bot name
                  <input
                    required
                    maxLength={80}
                    value={bot.name}
                    aria-invalid={Boolean(nameError)}
                    aria-describedby={
                      nameError || nameSuccess ? nameFeedbackId : undefined
                    }
                    onChange={(event) => {
                      touchField(`${bot.key}:name`);
                      setTokenError("");
                      updateBot(index, { name: event.target.value });
                    }}
                    placeholder="Main bot"
                    className={`${inputClassName} ${
                      nameError ? invalidInputClassName : validInputClassName
                    }`}
                  />
                  <InputFeedback
                    id={nameFeedbackId}
                    error={nameError}
                    success={nameSuccess}
                  />
                </label>
                <label className="block text-sm font-medium text-slate-300">
                  Bot token {bot.hasToken ? "(configured)" : ""}
                  <input
                    type="password"
                    autoComplete="new-password"
                    maxLength={256}
                    value={bot.token}
                    aria-invalid={Boolean(tokenError)}
                    aria-describedby={
                      tokenError || tokenSuccess ? tokenFeedbackId : undefined
                    }
                    onChange={(event) => {
                      touchField(`${bot.key}:token`);
                      setTokenError("");
                      updateBotToken(index, event.target.value);
                    }}
                    placeholder={
                      bot.hasToken ? "Leave blank to keep current token" : "123456:bot-token"
                    }
                    className={`${inputClassName} ${
                      tokenError ? invalidInputClassName : validInputClassName
                    }`}
                  />
                  <InputFeedback
                    id={tokenFeedbackId}
                    error={tokenError}
                    success={tokenSuccess}
                  />
                </label>
                <p className="flex min-h-9 items-center gap-2 text-xs leading-5 text-slate-400 sm:col-span-2">
                  <span
                    className={`size-1.5 shrink-0 rounded-full ${
                      bot.username
                        ? "bg-emerald-400"
                        : bot.usernameLookupStatus === "checking"
                          ? "animate-pulse bg-amber-300"
                          : "bg-slate-600"
                    }`}
                  />
                  <span>Bot username</span>
                  <span className="font-mono text-cyan-300">
                    {bot.username ??
                      (bot.usernameLookupStatus === "checking"
                        ? "Checking..."
                        : bot.usernameLookupStatus === "failed"
                          ? "Could not verify"
                          : bot.hasToken
                            ? "Unavailable"
                            : "Enter a token to look it up")}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => removeBot(index)}
                  aria-label={`Remove ${bot.name.trim() || `bot ${index + 1}`}`}
                  className="min-h-11 rounded-xl border border-white/10 px-3 text-sm text-slate-400 transition hover:border-rose-400/40 hover:bg-rose-400/[0.05] hover:text-rose-300"
                >
                  Remove
                </button>
              </fieldset>
            );
          })}
        </div>
        {tokenNotice && <p role="status" className="mt-4 text-sm text-emerald-300">{tokenNotice}</p>}
        {tokenError && <p role="alert" className="mt-4 text-sm text-rose-300">{tokenError}</p>}
        <div className="mt-6 flex flex-col gap-4 border-t border-white/[0.07] pt-5 sm:flex-row sm:items-center sm:justify-between">
          {hasBotTokenErrors ? (
            <p className="text-xs leading-5 text-amber-200/80">
              Fix the highlighted fields and verify each new token to save.
            </p>
          ) : (
            <span />
          )}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={addBot}
              disabled={isSavingTokens}
              className="min-h-11 rounded-xl border border-white/10 px-4 text-sm font-medium text-slate-300 transition hover:border-cyan-400/40 hover:bg-white/[0.03] hover:text-white disabled:opacity-50"
            >
              Add another bot
            </button>
            <button
              type="submit"
              disabled={isSavingTokens || hasBotTokenErrors || Boolean(tokenError)}
              className="min-h-11 rounded-xl bg-cyan-400 px-5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isSavingTokens ? "Saving tokens..." : "Save bot tokens"}
            </button>
          </div>
        </div>
      </form>

      <form
        noValidate
        onSubmit={saveTemplate}
        className="rounded-3xl border border-white/[0.08] bg-[#101729]/90 p-5 shadow-xl shadow-black/10 sm:p-7"
      >
        <div className="flex flex-col gap-3 border-b border-white/[0.07] pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-mono text-[10px] tracking-[0.18em] text-cyan-300">
              02 / MESSAGE FORMAT
            </p>
            <h3 className="mt-2 text-lg font-semibold text-white">Rich message template</h3>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-400">
              Customize the Telegram RichMessage HTML and formatting. Contact values are escaped
              before insertion; a per-submission user ID and the optional browser fingerprint are
              always appended.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs text-slate-300">
            <span className="size-1.5 rounded-full bg-cyan-300" />
            Telegram RichMessage
          </span>
        </div>
        <label className="mt-5 block text-sm font-medium text-slate-300">
          Message format
          <textarea
            required
            rows={10}
            maxLength={3000}
            value={messageTemplate}
            aria-invalid={Boolean(templateError)}
            aria-describedby="telegram-message-template-help telegram-message-template-feedback"
            onChange={(event) => {
              setTemplateError("");
              setTemplateNotice("");
              setMessageTemplate(event.target.value);
            }}
            disabled={isSavingTemplate}
            className={`${inputClassName} min-h-60 resize-y py-3 font-mono leading-6 ${
              templateError ? invalidInputClassName : validInputClassName
            }`}
          />
        </label>
        <p id="telegram-message-template-help" className="mt-2 text-xs leading-5 text-slate-500">
          Keep each placeholder: <code>{"{{name}}"}</code>, <code>{"{{email}}"}</code>,{" "}
          <code>{"{{subject}}"}</code>, and <code>{"{{message}}"}</code>. Supported tags without
          attributes: <code>&lt;b&gt;</code>, <code>&lt;i&gt;</code>, <code>&lt;u&gt;</code>,{" "}
          <code>&lt;s&gt;</code>, <code>&lt;code&gt;</code>, <code>&lt;pre&gt;</code>, and{" "}
          <code>&lt;blockquote&gt;</code>. Metadata is appended separately and cannot be removed
          from the outgoing message.
        </p>
        {templateNotice && (
          <p role="status" className="mt-4 text-sm text-emerald-300">
            {templateNotice}
          </p>
        )}
        {templateError && (
          <p id="telegram-message-template-feedback" role="alert" className="mt-4 text-sm text-rose-300">
            {templateError}
          </p>
        )}
        {!templateError && <p id="telegram-message-template-feedback" className="sr-only" />}
        <div className="mt-6 flex justify-end border-t border-white/[0.07] pt-5">
          <button
            type="submit"
            disabled={isSavingTemplate || !messageTemplate.trim()}
            className="min-h-11 rounded-xl bg-cyan-400 px-5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSavingTemplate ? "Saving format..." : "Save message format"}
          </button>
        </div>
      </form>

      <form
        noValidate
        onSubmit={saveChatIds}
        className="rounded-3xl border border-white/[0.08] bg-[#101729]/90 p-5 shadow-xl shadow-black/10 sm:p-7"
      >
        <div className="flex flex-col gap-3 border-b border-white/[0.07] pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-mono text-[10px] tracking-[0.18em] text-cyan-300">03 / RECIPIENTS</p>
            <h3 className="mt-2 text-lg font-semibold text-white">Chat IDs</h3>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-400">
              Add one recipient per line. The selected bot sends each contact message to every
              valid ID below.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs text-slate-300">
            <span className="size-1.5 rounded-full bg-emerald-300" />
            {chatIdsValidation.chatIds.length} recipient{chatIdsValidation.chatIds.length === 1 ? "" : "s"}
          </span>
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:items-start">
          <label className="block text-sm font-medium text-slate-300">
            Sending bot
            <select
              disabled={isSavingChatIds || bots.length === 0}
              value={selectedBotId}
              aria-invalid={Boolean(selectedBotError)}
              aria-describedby="telegram-selected-bot-feedback"
              onChange={(event) => {
                touchField("selectedBot");
                setChatIdError("");
                setSelectedBotId(event.target.value);
              }}
              className={`${inputClassName} ${
                selectedBotError ? invalidInputClassName : validInputClassName
              }`}
            >
              <option value="">Select a bot</option>
              {bots.map((bot) => (
                <option key={bot.id} value={bot.id ?? ""}>
                  {bot.name}
                </option>
              ))}
            </select>
            <InputFeedback
              id="telegram-selected-bot-feedback"
              error={selectedBotError}
              success={selectedBotSuccess}
            />
          </label>
          <label className="block text-sm font-medium text-slate-300">
            Chat IDs or channel usernames
            <textarea
              rows={6}
              value={chatIds}
              aria-invalid={Boolean(touchedFields.chatIds && chatIdsValidation.error)}
              aria-describedby="telegram-chat-ids-feedback"
              onChange={(event) => {
                touchField("chatIds");
                setChatIdError("");
                setChatIds(event.target.value);
              }}
              placeholder={"123456789\n@channel"}
              className={`${inputClassName} min-h-36 resize-y py-3 ${
                touchedFields.chatIds && chatIdsValidation.error
                  ? invalidInputClassName
                  : validInputClassName
              }`}
            />
            <InputFeedback
              id="telegram-chat-ids-feedback"
              error={touchedFields.chatIds ? chatIdsValidation.error : ""}
              success={
                touchedFields.chatIds &&
                !chatIdsValidation.error &&
                chatIdsValidation.chatIds.length
                  ? `${chatIdsValidation.chatIds.length} chat ID${chatIdsValidation.chatIds.length === 1 ? "" : "s"} look good.`
                  : ""
              }
            />
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Use numeric IDs or @channel usernames. Comma-separated entries are supported too.
              Clear the list to stop deliveries.
            </p>
          </label>
        </div>
        {chatIdNotice && <p role="status" className="mt-4 text-sm text-emerald-300">{chatIdNotice}</p>}
        {chatIdError && <p role="alert" className="mt-4 text-sm text-rose-300">{chatIdError}</p>}
        <div className="mt-6 flex flex-col gap-3 border-t border-white/[0.07] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">Changes apply to new contact form submissions.</p>
          <button
            type="submit"
            disabled={isSavingChatIds}
            className="min-h-11 rounded-xl bg-cyan-400 px-5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:bg-cyan-300 disabled:cursor-wait disabled:opacity-50"
          >
            {isSavingChatIds ? "Saving chat IDs..." : "Save recipient settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
