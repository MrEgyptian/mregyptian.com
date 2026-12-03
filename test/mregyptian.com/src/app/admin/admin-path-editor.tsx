"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { saveAdminPath } from "./actions";

export function AdminPathEditor({
  initialAdminPath,
  envDefaultAdminPath,
  isAdminPathOverride,
}: {
  initialAdminPath: string;
  envDefaultAdminPath: string;
  isAdminPathOverride: boolean;
}) {
  const [path, setPath] = useState(initialAdminPath);
  const [isOverride, setIsOverride] = useState(isAdminPathOverride);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSaving, startSaving] = useTransition();
  const router = useRouter();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    startSaving(async () => {
      try {
        const result = await saveAdminPath(path);
        if (!result.ok) {
          setError(result.message);
          return;
        }
        setPath(result.path);
        setIsOverride(result.isOverride);
        setMessage(`Admin route saved. Opening ${result.path}.`);
        router.replace(result.path);
        router.refresh();
      } catch {
        setError("Could not save the admin route. Check the database connection and try again.");
      }
    });
  }

  return (
    <form
      onSubmit={submit}
      className="max-w-2xl rounded-2xl border border-white/[0.08] bg-[#101729] p-5 sm:p-6"
    >
      <label className="block text-sm font-medium text-slate-300">
        Admin URL path
        <input
          disabled={isSaving}
          type="text"
          value={path}
          onChange={(event) => setPath(event.target.value)}
          maxLength={200}
          placeholder="/private/admin"
          autoComplete="off"
          spellCheck={false}
          className="mt-2 min-h-11 w-full rounded-xl border border-white/10 bg-slate-950/50 px-3 font-mono text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/60"
        />
      </label>
      <p className="mt-3 text-xs leading-5 text-slate-500">
        Current path: <code className="text-slate-300">{path}</code>
        {" · "}
        {isOverride ? "Panel override" : "From ADMIN_PATH in .env"}. Use an absolute path,
        including nested paths if desired. Existing site routes and <code className="text-slate-300">/api</code>{" "}
        and <code className="text-slate-300">/_next</code> are reserved. Clear the field to restore{" "}
        <code className="text-slate-300">{envDefaultAdminPath}</code>.
      </p>
      {message && <p role="status" className="mt-3 text-sm text-emerald-300">{message}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-rose-300">{error}</p>}
      <button
        type="submit"
        disabled={isSaving}
        className="mt-5 inline-flex min-h-10 items-center rounded-xl bg-cyan-400 px-4 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-wait disabled:opacity-50"
      >
        {isSaving ? "Saving route..." : "Save route"}
      </button>
    </form>
  );
}
