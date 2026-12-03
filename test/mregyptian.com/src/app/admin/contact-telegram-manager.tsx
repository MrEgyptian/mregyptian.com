"use client";

import { useState, useTransition, type FormEvent } from "react";
import {
  saveContactTelegramChatIds,
  saveContactTelegramTokens,
} from "./actions";

type TelegramBotEntry = {
  id: number | null;
  name: string;
  hasToken: boolean;
  token: string;
  key: string;
};

export function ContactTelegramManager({
  initialSettings,
}: {
  initialSettings: {
    bots: { id: number; name: string; hasToken: true }[];
    chatIds: string[];
    selectedBotId: number | null;
  };
}) {
  const [bots, setBots] = useState<TelegramBotEntry[]>(
    initialSettings.bots.map((bot) => ({
      ...bot,
      token: "",
      key: String(bot.id),
    })),
  );
  const [chatIds, setChatIds] = useState(initialSettings.chatIds.join("\n"));
  const [selectedBotId, setSelectedBotId] = useState(
    initialSettings.selectedBotId === null ? "" : String(initialSettings.selectedBotId),
  );
  const [tokenNotice, setTokenNotice] = useState("");
  const [tokenError, setTokenError] = useState("");
  const [chatIdNotice, setChatIdNotice] = useState("");
  const [chatIdError, setChatIdError] = useState("");
  const [isSavingTokens, startSavingTokens] = useTransition();
  const [isSavingChatIds, startSavingChatIds] = useTransition();

  function updateBot(index: number, patch: Partial<TelegramBotEntry>) {
    setBots((current) =>
      current.map((bot, itemIndex) => (itemIndex === index ? { ...bot, ...patch } : bot)),
    );
  }

  function addBot() {
    setBots((current) => [
      ...current,
      {
        id: null,
        name: "",
        hasToken: false,
        token: "",
        key: globalThis.crypto.randomUUID(),
      },
    ]);
  }

  function saveTokens(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTokenNotice("");
    setTokenError("");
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

  const inputClassName =
    "mt-2 min-h-11 w-full rounded-xl border border-white/10 bg-slate-950/50 px-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/60 disabled:opacity-60";

  return (
    <div className="mt-6 max-w-4xl space-y-5">
      <form
        onSubmit={saveTokens}
        className="rounded-2xl border border-white/[0.08] bg-[#101729] p-5 sm:p-6"
      >
        <h2 className="text-lg font-semibold text-white">Telegram bot tokens</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Manage bot credentials separately from the chat IDs. Tokens are write-only; leave a
          configured token blank to keep it unchanged.
        </p>
        <div className="mt-5 space-y-4">
          {bots.map((bot, index) => (
            <fieldset
              key={bot.key}
              disabled={isSavingTokens}
              className="grid gap-4 rounded-xl border border-white/[0.08] p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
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
                  onChange={(event) => updateBot(index, { name: event.target.value })}
                  placeholder="Main bot"
                  className={inputClassName}
                />
              </label>
              <label className="block text-sm font-medium text-slate-300">
                Bot token {bot.hasToken ? "(configured)" : ""}
                <input
                  type="password"
                  autoComplete="new-password"
                  value={bot.token}
                  onChange={(event) => updateBot(index, { token: event.target.value })}
                  placeholder={bot.hasToken ? "Leave blank to keep current token" : "123456:bot-token"}
                  className={inputClassName}
                />
              </label>
              <button
                type="button"
                onClick={() =>
                  setBots((current) => current.filter((_, itemIndex) => itemIndex !== index))
                }
                className="min-h-11 rounded-xl border border-white/10 px-3 text-sm text-slate-300 transition hover:border-rose-400/40 hover:text-rose-300"
              >
                Remove
              </button>
            </fieldset>
          ))}
        </div>
        {tokenNotice && <p role="status" className="mt-4 text-sm text-emerald-300">{tokenNotice}</p>}
        {tokenError && <p role="alert" className="mt-4 text-sm text-rose-300">{tokenError}</p>}
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={addBot}
            disabled={isSavingTokens}
            className="min-h-10 rounded-xl border border-white/10 px-4 text-sm font-medium text-slate-300 transition hover:border-cyan-400/40 hover:text-white disabled:opacity-50"
          >
            Add bot
          </button>
          <button
            type="submit"
            disabled={isSavingTokens}
            className="min-h-10 rounded-xl bg-cyan-400 px-4 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-wait disabled:opacity-50"
          >
            {isSavingTokens ? "Saving tokens..." : "Save bot tokens"}
          </button>
        </div>
      </form>

      <form
        onSubmit={saveChatIds}
        className="rounded-2xl border border-white/[0.08] bg-[#101729] p-5 sm:p-6"
      >
        <h2 className="text-lg font-semibold text-white">Telegram chat IDs</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Manage recipient IDs independently. One selected bot sends each contact message to every
          ID in this list.
        </p>
        <label className="mt-5 block text-sm font-medium text-slate-300">
          Bot used for delivery
          <select
            required={chatIds.trim().length > 0}
            disabled={isSavingChatIds || bots.length === 0}
            value={selectedBotId}
            onChange={(event) => setSelectedBotId(event.target.value)}
            className={inputClassName}
          >
            <option value="">Select a bot</option>
            {bots.map((bot) => (
              <option key={bot.id} value={bot.id ?? ""}>
                {bot.name}
              </option>
            ))}
          </select>
        </label>
        <label className="mt-4 block text-sm font-medium text-slate-300">
          Chat IDs or channel usernames
          <textarea
            rows={6}
            value={chatIds}
            onChange={(event) => setChatIds(event.target.value)}
            placeholder={"123456789\n@channel"}
            className={`${inputClassName} min-h-36 resize-y py-3`}
          />
        </label>
        <p className="mt-2 text-xs leading-5 text-slate-500">
          Enter one numeric chat ID or @channel username per line, or separate them with commas.
          Clear the list to stop contact messages from being delivered.
        </p>
        {chatIdNotice && <p role="status" className="mt-4 text-sm text-emerald-300">{chatIdNotice}</p>}
        {chatIdError && <p role="alert" className="mt-4 text-sm text-rose-300">{chatIdError}</p>}
        <button
          type="submit"
          disabled={isSavingChatIds}
          className="mt-5 min-h-10 rounded-xl bg-cyan-400 px-4 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-wait disabled:opacity-50"
        >
          {isSavingChatIds ? "Saving chat IDs..." : "Save chat IDs"}
        </button>
      </form>
    </div>
  );
}
