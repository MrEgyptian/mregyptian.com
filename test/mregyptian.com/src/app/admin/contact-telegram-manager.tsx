"use client";

import { useState, useTransition, type FormEvent } from "react";
import { saveContactTelegramBots } from "./actions";

type TelegramBotSetting = {
  id: number | null;
  chatId: string;
  hasToken: boolean;
  token: string;
  key: string;
};

function createKey() {
  return globalThis.crypto.randomUUID();
}

export function ContactTelegramManager({
  initialBots,
}: {
  initialBots: { id: number; chatId: string; hasToken: true }[];
}) {
  const [bots, setBots] = useState<TelegramBotSetting[]>(
    initialBots.map((bot) => ({
      ...bot,
      token: "",
      key: String(bot.id),
    })),
  );
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [isSaving, startSaving] = useTransition();

  function updateBot(index: number, patch: Partial<TelegramBotSetting>) {
    setBots((current) =>
      current.map((bot, itemIndex) => (itemIndex === index ? { ...bot, ...patch } : bot)),
    );
  }

  function addBot() {
    setBots((current) => [
      ...current,
      { id: null, chatId: "", hasToken: false, token: "", key: createKey() },
    ]);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setError("");
    startSaving(async () => {
      try {
        const result = await saveContactTelegramBots(
          bots.map(({ id, token, chatId }) => ({ id, token, chatId })),
        );
        if (!result.ok) {
          setError(result.message);
          return;
        }
        setBots(
          result.bots.map((bot) => ({
            ...bot,
            token: "",
            key: String(bot.id),
          })),
        );
        setNotice("Telegram destinations saved.");
      } catch {
        setError("Could not save Telegram settings. Check the database connection and try again.");
      }
    });
  }

  const inputClassName =
    "mt-2 min-h-11 w-full rounded-xl border border-white/10 bg-slate-950/50 px-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/60 disabled:opacity-60";

  return (
    <form
      onSubmit={submit}
      className="mt-6 max-w-4xl rounded-2xl border border-white/[0.08] bg-[#101729] p-5 sm:p-6"
    >
      <h2 className="text-lg font-semibold text-white">Contact form delivery</h2>
      <p className="mt-2 text-sm leading-6 text-slate-400">
        Messages are sent to every configured Telegram destination. Existing bot tokens are
        write-only here; leave the token field empty to keep it unchanged.
      </p>
      <div className="mt-5 space-y-4">
        {bots.map((bot, index) => (
          <fieldset
            key={bot.key}
            disabled={isSaving}
            className="grid gap-4 rounded-xl border border-white/[0.08] p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
          >
            <legend className="px-2 text-xs font-medium text-slate-400">
              Telegram destination {index + 1}
            </legend>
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
            <label className="block text-sm font-medium text-slate-300">
              Chat ID or channel
              <input
                required
                maxLength={64}
                value={bot.chatId}
                onChange={(event) => updateBot(index, { chatId: event.target.value })}
                placeholder="123456789 or @channel"
                className={inputClassName}
              />
            </label>
            <button
              type="button"
              onClick={() => setBots((current) => current.filter((_, itemIndex) => itemIndex !== index))}
              className="min-h-11 rounded-xl border border-white/10 px-3 text-sm text-slate-300 transition hover:border-rose-400/40 hover:text-rose-300"
            >
              Remove
            </button>
          </fieldset>
        ))}
      </div>
      {notice && <p role="status" className="mt-4 text-sm text-emerald-300">{notice}</p>}
      {error && <p role="alert" className="mt-4 text-sm text-rose-300">{error}</p>}
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={addBot}
          disabled={isSaving}
          className="min-h-10 rounded-xl border border-white/10 px-4 text-sm font-medium text-slate-300 transition hover:border-cyan-400/40 hover:text-white disabled:opacity-50"
        >
          Add destination
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="min-h-10 rounded-xl bg-cyan-400 px-4 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-wait disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save destinations"}
        </button>
      </div>
    </form>
  );
}
