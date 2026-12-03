import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { SiteIcon } from "../../components/site-icon";
import { getPublishedPageContent } from "../../lib/website-content";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "MrEgyptian",
    title: "MrEgyptian — Software Engineer & Full-Stack Developer",
    description:
      "Software engineering, full-stack web development, Node.js, Python automation, Linux, and practical technical solutions by MrEgyptian.",
  },
  twitter: {
    card: "summary",
    title: "MrEgyptian — Software Engineer & Full-Stack Developer",
    description:
      "Software engineering, full-stack web development, Node.js, Python automation, Linux, and practical technical solutions by MrEgyptian.",
  },
};

export default function Home() {
  return (
    <Suspense fallback={<main className="min-h-96 bg-primary" />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  await connection();
  const [content, projectContent] = await Promise.all([
    getPublishedPageContent("home"),
    getPublishedPageContent("projects"),
  ]);

  return (
    <main className="overflow-hidden">
      <section className="relative isolate border-b border-white/[0.07]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_72%_22%,rgba(6,182,212,0.16),transparent_36%),radial-gradient(ellipse_at_12%_80%,rgba(34,197,94,0.06),transparent_28%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.12] [background-image:linear-gradient(rgba(148,163,184,0.16)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.16)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]"
        />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-16 sm:px-6 sm:pb-24 sm:pt-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16 lg:px-8 lg:pb-28 lg:pt-24">
          <div className="relative z-10">
            <p className="inline-flex items-center gap-2.5 rounded-full border border-accent/20 bg-accent/[0.07] px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] text-cyan-100 sm:text-xs">
              <span className="size-1.5 rounded-full bg-highlight shadow-[0_0_12px_rgba(34,197,94,0.7)]" />
              {content.heroEyebrow}
            </p>
            <h1 className="mt-7 max-w-3xl text-[2.8rem] font-semibold leading-[1.02] tracking-[-0.06em] text-text sm:text-6xl md:text-7xl lg:text-[4.75rem] xl:text-[5.25rem]">
              {content.heroTitle}{" "}
              <span className="bg-gradient-to-r from-cyan-200 via-accent to-cyan-400 bg-clip-text text-transparent">
                {content.heroHighlight}
              </span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
              {content.heroDescription}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/projects"
                className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-primary shadow-lg shadow-cyan-950/30 transition hover:-translate-y-0.5 hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                {content.primaryAction}
                <SiteIcon
                  name="arrow"
                  className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
              <Link
                href="/contact"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.025] px-5 text-sm font-medium text-text transition hover:border-accent/50 hover:bg-accent/[0.06] hover:text-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <SiteIcon name="contact" className="size-4" />
                {content.secondaryAction}
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.08] pt-5">
              {content.focusAreas.slice(0, 3).map((area, index) => (
                <span key={area.number} className="flex items-center gap-5">
                  {index > 0 && <span aria-hidden="true" className="h-4 w-px bg-white/10" />}
                  <span className="font-mono text-[10px] tracking-[0.12em] text-slate-500">
                    {area.title.toUpperCase()}
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[34rem] lg:ml-auto">
            <div
              aria-hidden="true"
              className="absolute -inset-5 -z-10 rounded-[3rem] bg-accent/10 blur-3xl"
            />
            <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.09] via-white/[0.025] to-accent/[0.08] p-2 shadow-2xl shadow-black/35 sm:p-3">
              <div className="rounded-[1.55rem] border border-white/[0.07] bg-[#0b1324]/95 p-5 sm:p-7">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-5">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-xl border border-accent/20 bg-accent/[0.08] text-accent">
                      <SiteIcon name="systems" className="size-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-100">{content.approachEyebrow}</p>
                      <p className="mt-1 font-mono text-[10px] tracking-[0.12em] text-slate-500">
                        {content.approachFooter}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-lg border border-white/[0.08] px-2.5 py-1.5 font-mono text-[10px] text-cyan-200">
                    01—03
                  </span>
                </div>

                <div className="py-5">
                  {content.approachSteps.map((step, index) => (
                    <div key={step.number} className="relative flex gap-4 py-3.5">
                      {index < content.approachSteps.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="absolute bottom-[-0.9rem] left-[1.15rem] top-12 w-px bg-gradient-to-b from-accent/40 to-white/[0.06]"
                        />
                      )}
                      <span className="relative z-10 grid size-9 shrink-0 place-items-center rounded-xl border border-accent/20 bg-[#0b1324] font-mono text-xs text-cyan-200">
                        {step.number}
                      </span>
                      <div className="min-w-0 pt-1">
                        <p className="text-sm font-medium text-slate-100 sm:text-base">{step.label}</p>
                        <p className="mt-1 font-mono text-[9px] tracking-[0.16em] text-slate-600">
                          PHASE {String(index + 1).padStart(2, "0")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
                  <p className="font-mono text-[9px] tracking-[0.17em] text-slate-500">
                    ENGINEERING AREAS
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {content.focusAreas.slice(0, 4).map((area) => (
                      <span
                        key={area.number}
                        className="rounded-md border border-white/[0.08] px-2.5 py-1.5 text-[11px] text-slate-300"
                      >
                        {area.title}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-4 -left-2 hidden rounded-xl border border-white/10 bg-[#111c30] px-4 py-3 shadow-xl sm:block lg:-left-8">
              <p className="font-mono text-[9px] tracking-[0.14em] text-slate-500">A PRACTICAL APPROACH</p>
              <p className="mt-1 text-xs font-medium text-slate-200">Clear scope. Thoughtful delivery.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.07] bg-secondary/[0.24]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-[10px] tracking-[0.19em] text-accent">{content.focusEyebrow}</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-text sm:text-4xl">
                {content.focusTitle}
              </h2>
            </div>
            <Link
              href="/skills"
              className="group inline-flex min-h-10 w-fit items-center gap-2 text-sm font-medium text-slate-300 transition hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {content.focusLink}
              <SiteIcon name="arrow" className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            {content.focusAreas.map((area, index) => (
              <article
                key={area.number}
                className={`group rounded-2xl border border-white/[0.08] bg-[#101a2d]/75 p-5 transition duration-200 hover:-translate-y-1 hover:border-accent/30 hover:bg-[#111e33] sm:p-6 ${
                  index < 3 ? "lg:col-span-2" : "lg:col-span-3"
                }`}
              >
                <div className="flex items-start justify-between">
                  <span className="grid size-10 place-items-center rounded-xl border border-accent/15 bg-accent/[0.06] text-cyan-200 transition group-hover:border-accent/30 group-hover:bg-accent/10">
                    <SiteIcon name={area.icon} className="size-[18px]" />
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.12em] text-slate-600">
                    {area.number}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-slate-100">{area.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">{area.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="selected-work-heading" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
          <div>
            <p className="font-mono text-[10px] tracking-[0.19em] text-accent">{content.workEyebrow}</p>
            <h2 id="selected-work-heading" className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-text sm:text-4xl">
              {content.workTitle}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
              {content.workDescription}
            </p>
          </div>
          <div className="flex flex-col gap-3 border-l border-white/[0.09] pl-5 sm:pl-6 lg:ml-auto lg:max-w-md">
            <p className="text-sm font-semibold text-slate-200">{content.workCardTitle}</p>
            <p className="text-sm leading-6 text-slate-400">{content.workCardDescription}</p>
            <div className="flex flex-wrap items-center gap-5 pt-1">
              <Link
                href="/projects"
                className="group inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-cyan-200 transition hover:text-white"
              >
                {content.workCardLink}
                <SiteIcon name="arrow" className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <a
                href="https://github.com/mregyptian"
                className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-white"
              >
                <SiteIcon name="github" className="size-4" />
                {content.workLink}
              </a>
            </div>
          </div>
        </div>

        {projectContent.projects.length > 0 ? (
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {projectContent.projects.slice(0, 3).map((project) => (
              <article
                key={project.name}
                className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-secondary/45 transition duration-200 hover:-translate-y-1 hover:border-accent/30 hover:shadow-xl hover:shadow-black/20"
              >
                <div className="relative aspect-[5/3] overflow-hidden bg-[#0b1020]">
                  <Image
                    src={project.image}
                    alt={project.imageAlt}
                    width={1200}
                    height={720}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-3 top-3 rounded-md border border-white/15 bg-[#0b1020]/80 px-2.5 py-1.5 font-mono text-[9px] tracking-[0.12em] text-slate-200 backdrop-blur">
                    PROJECT PREVIEW
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-semibold tracking-tight text-slate-100">{project.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">{project.description}</p>
                  <ul aria-label={`${project.name} technologies`} className="mt-4 flex flex-wrap gap-2">
                    {project.technologies.slice(0, 3).map((technology) => (
                      <li
                        key={technology}
                        className="rounded-md border border-white/[0.08] bg-primary/60 px-2.5 py-1.5 font-mono text-[10px] text-slate-400"
                      >
                        {technology}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-white/15 bg-secondary/20 p-7">
            <h3 className="text-lg font-semibold text-slate-200">{content.workCardTitle}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">{content.workCardDescription}</p>
          </div>
        )}
        {projectContent.footnote && (
          <p className="mt-4 text-xs leading-5 text-slate-500">{projectContent.footnote}</p>
        )}
      </section>

      <section className="border-y border-white/[0.07] bg-secondary/[0.22]">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-2 lg:px-8">
          <article className="rounded-2xl border border-white/[0.08] bg-primary/65 p-6 sm:p-8">
            <p className="font-mono text-[10px] tracking-[0.18em] text-highlight">{content.aboutEyebrow}</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text sm:text-3xl">
              {content.aboutTitle}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
              {content.aboutDescription}
            </p>
            <Link
              href="/about"
              className="group mt-5 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-cyan-200 transition hover:text-white"
            >
              {content.aboutLink}
              <SiteIcon name="arrow" className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </article>
          <article className="rounded-2xl border border-accent/15 bg-gradient-to-br from-accent/[0.08] to-transparent p-6 sm:p-8">
            <p className="font-mono text-[10px] tracking-[0.18em] text-accent">{content.servicesEyebrow}</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text sm:text-3xl">
              {content.servicesTitle}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300/75 sm:text-base">
              {content.servicesDescription}
            </p>
            <Link
              href="/services"
              className="group mt-5 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-cyan-200 transition hover:text-white"
            >
              {content.servicesLink}
              <SiteIcon name="arrow" className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </article>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-accent/20 bg-[#101a2d] px-6 py-10 sm:px-10 sm:py-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-20 size-72 rounded-full bg-accent/[0.12] blur-3xl"
          />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-[10px] tracking-[0.19em] text-accent">{content.contactEyebrow}</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-text sm:text-4xl">
                {content.contactTitle}
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-300 sm:text-base">
                {content.contactDescription}
              </p>
            </div>
            <Link
              href="/contact"
              className="group inline-flex min-h-12 w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-primary transition hover:-translate-y-0.5 hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
            >
              {content.contactLink}
              <SiteIcon name="arrow" className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
