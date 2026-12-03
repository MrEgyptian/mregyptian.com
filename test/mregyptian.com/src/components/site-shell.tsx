import Link from "next/link";
import { BrandLogo } from "./brand-logo";
import { NavigationLinks } from "./navigation-links";
import { SiteIcon, type SiteIconName } from "./site-icon";

const socialLinks = [
  { href: "https://github.com/mregyptian", label: "GitHub", icon: "github" },
  { href: "https://t.me/mrahmed", label: "Telegram", icon: "telegram" },
  { href: "https://wa.me/toolcoder", label: "WhatsApp", icon: "whatsapp" },
  { href: "mailto:me@mregyptian.com", label: "Email", icon: "email" },
] satisfies { href: string; label: string; icon: SiteIconName }[];

function SocialLinks() {
  return (
    <>
      {socialLinks.map((item) => (
        <a
          key={item.href}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 transition-colors hover:border-accent/30 hover:bg-accent/[0.06] hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          href={item.href}
        >
          <SiteIcon name={item.icon} className="size-4" />
          {item.label}
        </a>
      ))}
    </>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-primary/90 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-w-0 shrink-0 items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          aria-label="MrEgyptian home"
        >
          <BrandLogo priority className="h-10 w-auto max-w-[min(48vw,13rem)] object-contain sm:h-11" />
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-0.5 rounded-full border border-white/[0.08] bg-white/[0.025] p-1 md:flex lg:gap-1"
        >
          <NavigationLinks />
        </nav>

        <details className="group relative md:hidden">
          <summary className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full border border-white/10 text-sm text-text transition-colors hover:border-accent/40 hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent [&::-webkit-details-marker]:hidden">
            <SiteIcon
              name="menu"
              className="size-5 group-open:hidden"
            />
            <SiteIcon
              name="close"
              className="hidden size-5 group-open:block"
            />
            <span className="sr-only">Toggle navigation</span>
          </summary>
          <nav
            aria-label="Mobile navigation"
            className="absolute right-0 top-[calc(100%+0.75rem)] flex w-[min(20rem,calc(100vw-2rem))] flex-col rounded-2xl border border-white/10 bg-secondary/95 p-2 shadow-2xl shadow-black/40 backdrop-blur-xl"
          >
            <NavigationLinks mobile />
          </nav>
        </details>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative mt-auto overflow-hidden border-t border-white/10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 size-72 -translate-x-1/2 rounded-full bg-accent/[0.05] blur-3xl"
      />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 text-sm text-slate-400 sm:px-6 sm:py-10 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
          <Link
            href="/"
            aria-label="MrEgyptian home"
            className="inline-flex items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <BrandLogo className="h-9 w-auto max-w-[min(48vw,11rem)] object-contain" />
          </Link>
          <span aria-hidden="true" className="hidden h-7 w-px bg-white/10 sm:block" />
          <p className="leading-6">Building. Automating. Engineering.</p>
        </div>
        <nav aria-label="Social links" className="flex flex-wrap gap-2">
          <SocialLinks />
        </nav>
        <Link
          href="/privacy"
          className="inline-flex min-h-11 w-fit items-center gap-2 rounded-xl border border-white/[0.08] px-4 text-slate-300 transition-colors hover:border-accent/30 hover:bg-accent/[0.06] hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Privacy
        </Link>
      </div>
    </footer>
  );
}
