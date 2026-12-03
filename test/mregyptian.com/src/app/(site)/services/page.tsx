import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { SiteIcon } from "../../../components/site-icon";
import { getPublishedPageContent } from "../../../lib/website-content";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Web development, Telegram, WhatsApp and Discord bots, AI integrations, and automation services.",
  alternates: { canonical: "/services" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/services",
    siteName: "MrEgyptian",
    title: "Services | MrEgyptian",
    description:
      "Web development, Telegram, WhatsApp and Discord bots, AI integrations, and automation services.",
  },
  twitter: {
    card: "summary",
    title: "Services | MrEgyptian",
    description:
      "Web development, Telegram, WhatsApp and Discord bots, AI integrations, and automation services.",
  },
};

export default function ServicesPage() {
  return (
    <Suspense fallback={<main className="min-h-96" />}>
      <ServicesPageContent />
    </Suspense>
  );
}

async function ServicesPageContent() {
  await connection();
  const content = await getPublishedPageContent("services");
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

      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {content.services.map((service) => (
          <article
            key={service.number}
            className="rounded-2xl border border-white/10 bg-secondary/55 p-5 sm:p-6"
          >
            <div className="flex items-center justify-between">
              <span className="grid size-10 place-items-center rounded-xl border border-accent/20 bg-accent/10 text-accent">
                <SiteIcon name={service.icon} />
              </span>
              <p className="font-mono text-xs text-highlight">{service.number} / SERVICE</p>
            </div>
            <h2 className="mt-5 text-lg font-semibold text-text sm:text-xl">{service.title}</h2>
            <p className="mt-3 leading-7 text-slate-400">{service.description}</p>
          </article>
        ))}
      </div>

      <div className="mt-12 flex flex-col gap-5 rounded-3xl border border-accent/20 bg-accent/5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-9">
        <div>
          <h2 className="text-2xl font-semibold text-text">{content.calloutTitle}</h2>
          <p className="mt-2 max-w-2xl leading-7 text-slate-300">
            {content.calloutDescription}
          </p>
        </div>
        <Link
          href="/contact"
          className="inline-flex min-h-12 w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-5 font-medium text-primary transition-colors hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
        >
          {content.calloutAction}
          <SiteIcon name="arrow" className="size-4" />
        </Link>
      </div>
    </main>
  );
}
