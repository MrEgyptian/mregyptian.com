import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { SiteIcon } from "../../../components/site-icon";
import { getPublishedPageContent } from "../../../lib/website-content";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with MrEgyptian about a project, collaboration, or technical question.",
  alternates: { canonical: "/contact" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/contact",
    siteName: "MrEgyptian",
    title: "Contact | MrEgyptian",
    description:
      "Get in touch with MrEgyptian about a project, collaboration, or technical question.",
  },
  twitter: {
    card: "summary",
    title: "Contact | MrEgyptian",
    description:
      "Get in touch with MrEgyptian about a project, collaboration, or technical question.",
  },
};

export default function ContactPage() {
  return (
    <Suspense fallback={<main className="min-h-96" />}>
      <ContactPageContent />
    </Suspense>
  );
}

async function ContactPageContent() {
  await connection();
  const content = await getPublishedPageContent("contact");
  const whatsappContact = {
    label: "WhatsApp",
    icon: "whatsapp" as const,
    value: "wa.me/toolcoder",
    href: "https://wa.me/toolcoder",
    note: "Send me a message",
  };
  const contacts = content.contacts.some((contact) => contact.href === whatsappContact.href)
    ? content.contacts
    : [...content.contacts, whatsappContact];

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

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {contacts.map((contact, index) => (
          <a
            key={contact.label}
            href={contact.href}
            className="group rounded-2xl border border-white/10 bg-secondary/55 p-6 transition-colors hover:border-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <div className="flex items-center justify-between">
              <span className="grid size-12 place-items-center rounded-xl border border-accent/20 bg-accent/10 transition-colors group-hover:border-accent/40 group-hover:bg-accent/15">
                <SiteIcon name={contact.icon} className="size-6 text-accent" />
              </span>
              <span className="font-mono text-xs text-highlight">
                0{index + 1} / {contact.label}
              </span>
            </div>
            <h2 className="mt-5 break-words text-lg font-medium text-text transition-colors group-hover:text-accent sm:text-xl">
              {contact.value}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">{contact.note}</p>
          </a>
        ))}
      </div>

      <p className="mt-9 max-w-2xl text-sm leading-6 text-slate-500">
        {content.securityNote}
      </p>
      <ContactForm />
    </main>
  );
}