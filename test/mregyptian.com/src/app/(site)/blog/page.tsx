import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getPublishedPageContent } from "../../../lib/website-content";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Technical notes and articles from MrEgyptian. New posts will be published when they are ready to share.",
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/blog",
    siteName: "MrEgyptian",
    title: "Blog | MrEgyptian",
    description:
      "Technical notes and articles from MrEgyptian. New posts will be published when they are ready to share.",
  },
  twitter: {
    card: "summary",
    title: "Blog | MrEgyptian",
    description:
      "Technical notes and articles from MrEgyptian. New posts will be published when they are ready to share.",
  },
};

export default function BlogPage() {
  return (
    <Suspense fallback={<main className="min-h-96" />}>
      <BlogPageContent />
    </Suspense>
  );
}

async function BlogPageContent() {
  await connection();
  const content = await getPublishedPageContent("blog");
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
        aria-labelledby="blog-empty-heading"
        className="mt-12 flex min-h-64 flex-col items-start justify-center rounded-3xl border border-dashed border-white/15 bg-secondary/35 p-6 sm:p-10"
      >
        <p className="font-mono text-xs tracking-[0.16em] text-highlight">{content.emptyEyebrow}</p>
        <h2 id="blog-empty-heading" className="mt-4 text-2xl font-semibold text-text">
          {content.emptyTitle}
        </h2>
        <p className="mt-3 max-w-2xl leading-7 text-slate-400">
          {content.emptyDescription}
        </p>
        <Link
          href="/skills"
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border border-accent/40 px-4 font-medium text-accent transition-colors hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {content.linkLabel}
        </Link>
      </section>
    </main>
  );
}
