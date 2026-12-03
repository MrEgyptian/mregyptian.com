"use client";

import { useState, useTransition } from "react";
import type { SkillArea } from "../../data/skills";
import { saveSkills } from "./actions";

export function SkillsEditor({ initialAreas }: { initialAreas: SkillArea[] }) {
  const [draft, setDraft] = useState(() => JSON.stringify(initialAreas, null, 2));
  const [isSaving, startSaving] = useTransition();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function save() {
    setMessage("");
    setError("");
    let areas: unknown;
    try {
      areas = JSON.parse(draft);
    } catch {
      setError("Skills content must be valid JSON.");
      return;
    }

    startSaving(async () => {
      try {
        const result = await saveSkills(areas);
        if (!result.ok) {
          setError(result.message);
          return;
        }
        setDraft(JSON.stringify(result.areas, null, 2));
        setMessage("Skills saved and published.");
      } catch {
        setError("Could not save Skills. Check the database connection and try again.");
      }
    });
  }

  return (
    <section className="rounded-2xl border border-white/[0.08] bg-[#101729] p-4 sm:p-6">
      <p className="text-sm leading-6 text-slate-400">
        Edit skill-area objects and their item lists. Changes are validated before they are published.
      </p>
      <label className="mt-5 block">
        <span className="sr-only">JSON skills content</span>
        <textarea
          disabled={isSaving}
          spellCheck={false}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="min-h-[28rem] w-full resize-y rounded-xl border border-white/10 bg-slate-950/70 p-4 font-mono text-xs leading-6 text-slate-200 outline-none focus:border-cyan-400/60 sm:min-h-[38rem] sm:text-sm"
        />
      </label>
      {message && <p role="status" className="mt-3 text-sm text-emerald-300">{message}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-rose-300">{error}</p>}
      <button
        type="button"
        disabled={isSaving}
        onClick={save}
        className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-cyan-400 px-5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-wait disabled:opacity-50"
      >
        {isSaving ? "Saving..." : "Save and publish"}
      </button>
    </section>
  );
}
