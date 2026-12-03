import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { SiteIcon } from "../../../components/site-icon";
import { getPublishedPageContent } from "../../../lib/website-content";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about MrEgyptian's approach to software engineering, full-stack development, and practical technical solutions.",
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/about",
    siteName: "MrEgyptian",
    title: "About | MrEgyptian",
    description:
      "Learn about MrEgyptian's approach to software engineering, full-stack development, and practical technical solutions.",
  },
  twitter: {
    card: "summary",
    title: "About | MrEgyptian",
    description:
      "Learn about MrEgyptian's approach to software engineering, full-stack development, and practical technical solutions.",
  },
};

export default function AboutPage() {
  return (
    <Suspense fallback={<main className="min-h-96" />}>
      <AboutPageContent />
    </Suspense>
  );
}

async function AboutPageContent() {
  await connection();
  const content = await getPublishedPageContent("about");
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <header className="max-w-3xl">
        <p className="font-mono text-xs tracking-[0.18em] text-accent">{content.eyebrow}</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-text sm:text-6xl">
          {content.title}
        </h1>
        <p className="mt-7 text-lg leading-8 text-slate-300">
          {content.introduction}
        </p>
      </header>

      <section aria-labelledby="approach-heading" className="mt-16 border-t border-white/10 pt-10">
        <h2 id="approach-heading" className="text-2xl font-semibold text-text">How I approach the work</h2>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {content.principles.map((principle, index) => (
            <article
              key={principle.title}
              className="rounded-2xl border border-white/10 bg-secondary/60 p-6"
            >
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl border border-accent/20 bg-accent/10 text-accent">
                  <SiteIcon name={principle.icon} />
                </span>
                <p className="font-mono text-xs text-highlight">
                  0{index + 1} / PRINCIPLE
                </p>
              </div>
              <h3 className="mt-5 text-lg font-medium text-text sm:text-xl">{principle.title}</h3>
              <p className="mt-3 leading-7 text-slate-400">{principle.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="brand-line-heading" className="mt-14 rounded-3xl border border-accent/20 bg-accent/5 p-6 sm:p-9">
        <p className="font-mono text-xs tracking-[0.18em] text-accent">{content.brandEyebrow}</p>
        <h2 id="brand-line-heading" className="mt-4 text-2xl font-medium tracking-tight text-text sm:text-3xl">
          {content.brandLine}
        </h2>
      </section>

      <section className="mt-14 max-w-3xl border-t border-white/10 pt-10">
        <p className="font-mono text-xs tracking-[0.18em] text-highlight">{content.focusEyebrow}</p>
        <h2 className="mt-3 text-2xl font-semibold text-text">{content.focusTitle}</h2>
        <p className="mt-4 leading-7 text-slate-400">
          {content.focusDescription}
        </p>
      </section>
    </main>
  );
}