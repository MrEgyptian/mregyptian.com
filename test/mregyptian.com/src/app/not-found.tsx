import Link from "next/link";
import { SiteIcon } from "../components/site-icon";
import { SiteFooter, SiteHeader } from "../components/site-shell";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <span className="grid size-12 place-items-center rounded-xl border border-accent/20 bg-accent/10 text-accent">
          <SiteIcon name="problem" className="size-6" />
        </span>
        <p className="mt-5 font-mono text-xs tracking-[0.18em] text-accent">404 / NOT FOUND</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-text sm:text-6xl">
          This page isn&apos;t here.
        </h1>
        <p className="mt-5 max-w-xl leading-7 text-slate-400">
          The link may be outdated, or the page may have moved. Head back to the
          homepage to find your way.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex min-h-12 w-fit items-center justify-center gap-2 rounded-xl bg-accent px-5 font-medium text-primary transition-colors hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
        >
          <SiteIcon name="home" className="size-4" />
          Back to home
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
