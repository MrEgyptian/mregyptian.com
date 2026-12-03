import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { SiteIcon } from "../../../components/site-icon";
import type { SkillArea } from "../../../data/skills";
import type { SkillsPageContent } from "../../../data/page-content";
import {
  getPublishedPageContent,
  getPublishedSkillAreas,
} from "../../../lib/website-content";

export const metadata: Metadata = {
  title: "Technical Focus",
  description:
    "Explore MrEgyptian's technical focus across web development, backend systems, automation, infrastructure, and security-minded engineering.",
  alternates: { canonical: "/skills" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/skills",
    siteName: "MrEgyptian",
    title: "Technical Focus | MrEgyptian",
    description:
      "Explore MrEgyptian's technical focus across web development, backend systems, automation, infrastructure, and security-minded engineering.",
  },
  twitter: {
    card: "summary",
    title: "Technical Focus | MrEgyptian",
    description:
      "Explore MrEgyptian's technical focus across web development, backend systems, automation, infrastructure, and security-minded engineering.",
  },
};

export default function SkillsPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <p className="text-sm text-slate-400">Loading technical focus...</p>
        </main>
      }
    >
      <DynamicSkillsContent />
    </Suspense>
  );
}

async function DynamicSkillsContent() {
  await connection();
  const [areas, content] = await Promise.all([
    getPublishedSkillAreas(),
    getPublishedPageContent("skills"),
  ]);
  return <SkillsContent areas={areas} content={content} />;
}

function SkillsContent({
  areas,
  content,
}: {
  areas: SkillArea[];
  content: SkillsPageContent;
}) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <header className="max-w-3xl">
        <p className="font-mono text-xs tracking-[0.18em] text-accent">{content.eyebrow}</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-text sm:text-6xl">
          {content.title}
        </h1>
        <p className="mt-6 text-lg leading-8 text-slate-300">
          {content.introduction}
        </p>
      </header>

      <div className="mt-14 grid gap-4 md:grid-cols-2">
        {areas.map((area, index) => (
          <section
            key={area.title}
            className="rounded-2xl border border-white/10 bg-secondary/55 p-6 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-accent/20 bg-accent/10 text-accent">
                  <SiteIcon name={area.icon} />
                </span>
                <h2 className="text-lg font-semibold text-text sm:text-xl">{area.title}</h2>
              </div>
              <span className="font-mono text-xs text-highlight">0{index + 1}</span>
            </div>
            <p className="mt-2 font-mono text-[11px] tracking-[0.14em] text-slate-500">
              {area.label}
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {area.items.map((item) => (
                <li
                  key={item}
                  className="rounded-lg border border-white/10 bg-primary/70 px-3 py-2 text-sm text-slate-300"
                >
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}