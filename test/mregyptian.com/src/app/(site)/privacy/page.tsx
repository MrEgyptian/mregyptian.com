import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { getPublishedPageContent } from "../../../lib/website-content";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How MrEgyptian.com handles administrator account and session data.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <Suspense fallback={<main className="min-h-96" />}>
      <PrivacyPageContent />
    </Suspense>
  );
}

async function PrivacyPageContent() {
  await connection();
  const content = await getPublishedPageContent("privacy");
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <p className="font-mono text-xs tracking-[0.18em] text-accent">{content.eyebrow}</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight text-text sm:text-5xl">{content.title}</h1>
      <div className="mt-8 space-y-6 text-base leading-7 text-slate-300">
        {content.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
    </main>
  );
}
