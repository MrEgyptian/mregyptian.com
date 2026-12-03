import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { SiteIcon } from "../../../components/site-icon";
import { getPublishedPageContent } from "../../../lib/website-content";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Illustrative Telegram, WhatsApp, Discord, and AI bot project concepts. These previews are placeholders for future real project case studies.",
  alternates: { canonical: "/projects" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/projects",
    siteName: "MrEgyptian",
    title: "Projects | MrEgyptian",
    description:
      "Illustrative Telegram, WhatsApp, Discord, and AI bot project concepts. These previews are placeholders for future real project case studies.",
  },
  twitter: {
    card: "summary",
    title: "Projects | MrEgyptian",
    description:
      "Illustrative Telegram, WhatsApp, Discord, and AI bot project concepts. These previews are placeholders for future real project case studies.",
  },
};

export default function ProjectsPage() {
  return (
    <Suspense fallback={<main className="min-h-96" />}>
      <ProjectsPageContent />
    </Suspense>
  );
}

async function ProjectsPageContent() {
  await connection();
  const content = await getPublishedPageContent("projects");
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <header className="max-w-3xl">
        <p className="font-mono text-xs tracking-[0.18em] text-accent">{content.eyebrow}</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-text sm:text-6xl">
          {content.title}
        </h1>
        <p className="mt-6 text-lg leading-8 text-slate-300">
          {content.introduction}
        </p>
      </header>

      <section
        aria-label="Illustrative project concepts"
        className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3"
      >
        {content.projects.map((project) => (
          <article
            key={project.name}
            className="overflow-hidden rounded-2xl border border-white/10 bg-secondary/55"
          >
            <div className="aspect-[5/3] overflow-hidden border-b border-white/10 bg-primary">
              <Image
                src={project.image}
                alt={project.imageAlt}
                width={1200}
                height={720}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-5 sm:p-6">
              <p className="font-mono text-[10px] tracking-[0.15em] text-highlight">
                ILLUSTRATIVE CONCEPT · PLACEHOLDER
              </p>
              <h2 className="mt-3 text-xl font-semibold text-text">{project.name}</h2>
              <p className="mt-3 leading-7 text-slate-400">{project.description}</p>
              <ul aria-label="Example technologies" className="mt-5 flex flex-wrap gap-2">
                {project.technologies.map((technology) => (
                  <li
                    key={technology}
                    className="rounded-lg border border-white/10 bg-primary/70 px-2.5 py-1.5 text-xs text-slate-300"
                  >
                    {technology}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </section>

      <div className="mt-8 rounded-2xl border border-dashed border-white/15 bg-secondary/30 p-5 text-sm leading-6 text-slate-400 sm:p-6">
        {content.footnote}
      </div>

      <section className="mt-auto flex flex-wrap gap-3 pt-12">
        <Link
          href="/contact"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-4 font-medium text-primary transition-colors hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {content.contactAction}
          <SiteIcon name="arrow" className="size-4" />
        </Link>
        <a
          href="https://github.com/mregyptian"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-accent/40 px-4 font-medium text-accent transition-colors hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <SiteIcon name="github" className="size-4" />
          {content.githubAction}
        </a>
      </section>
    </main>
  );
}