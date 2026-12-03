"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import type { PageContentKey, PageContentMap } from "../../data/page-content";
import { savePageContent } from "./actions";

type EditablePage = {
  key: PageContentKey;
  title: string;
  path: string;
  payload: PageContentMap[PageContentKey];
};

export function PageEditor({ pages }: { pages: EditablePage[] }) {
  const [currentPages, setCurrentPages] = useState(pages);
  const [selectedKey, setSelectedKey] = useState<PageContentKey>(currentPages[0].key);
  const selectedPage = currentPages.find((page) => page.key === selectedKey) ?? currentPages[0];
  const [draft, setDraft] = useState(() => JSON.stringify(selectedPage.payload, null, 2));
  const [isSaving, startSaving] = useTransition();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function selectPage(key: PageContentKey) {
    const page = currentPages.find((item) => item.key === key);
    if (!page) return;
    setSelectedKey(key);
    setDraft(JSON.stringify(page.payload, null, 2));
    setMessage("");
    setError("");
  }

  function save() {
    setMessage("");
    setError("");
    startSaving(async () => {
      try {
        const result = await savePageContent(selectedPage.key, draft);
        if (!result.ok) {
          setError(result.message);
          return;
        }
        setCurrentPages((current) =>
          current.map((page) =>
            page.key === selectedPage.key ? { ...page, payload: result.payload } : page,
          ),
        );
        setDraft(JSON.stringify(result.payload, null, 2));
        setMessage("Page content saved and published.");
      } catch {
        setError("Could not save this page. Check the database connection and try again.");
      }
    });
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <nav aria-label="Editable public pages" className="space-y-2">
        {currentPages.map((page) => (
          <button
            key={page.key}
            type="button"
            disabled={isSaving}
            onClick={() => selectPage(page.key)}
            aria-current={selectedKey === page.key ? "page" : undefined}
            className={`w-full rounded-xl border px-4 py-3 text-left transition ${
              selectedKey === page.key
                ? "border-cyan-300/30 bg-cyan-300/[0.08] text-cyan-100"
                : "border-white/[0.08] bg-[#101729] text-slate-400 hover:text-white"
            }`}
          >
            <span className="block text-sm font-medium">{page.title}</span>
            <span className="mt-1 block font-mono text-xs text-slate-600">{page.path}</span>
          </button>
        ))}
      </nav>

      <section className="min-w-0 rounded-2xl border border-white/[0.08] bg-[#101729] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">{selectedPage.title} content</h2>
            <p className="mt-1 text-sm text-slate-500">
              Edit text and structured cards as JSON. Image paths must stay under{" "}
              <code className="text-slate-300">/images/</code>.
            </p>
          </div>
          <Link
            href={selectedPage.path}
            target="_blank"
            className="text-sm text-cyan-300 underline underline-offset-4 hover:text-cyan-200"
          >
            Preview public page
          </Link>
        </div>

        <label className="mt-5 block">
          <span className="sr-only">JSON page content</span>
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
    </div>
  );
}
