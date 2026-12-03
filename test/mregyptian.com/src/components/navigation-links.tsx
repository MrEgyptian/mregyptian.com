"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SiteIcon, type SiteIconName } from "./site-icon";

const navigation = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/about", label: "About", icon: "about" },
  { href: "/projects", label: "Projects", icon: "projects" },
  { href: "/skills", label: "Skills", icon: "focus" },
  { href: "/services", label: "Services", icon: "services" },
  { href: "/blog", label: "Blog", icon: "learn" },
  { href: "/contact", label: "Contact", icon: "contact" },
] satisfies { href: string; label: string; icon: SiteIconName }[];

export function NavigationLinks({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();

  return (
    <>
      {navigation.map((item) => {
        const isActive =
          pathname === item.href ||
          (item.href !== "/" && pathname.startsWith(`${item.href}/`));
        const linkClassName = mobile
          ? `inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              isActive
                ? "bg-accent/[0.08] text-accent"
                : "text-slate-300 hover:bg-white/[0.05] hover:text-accent"
            }`
          : item.href === "/contact"
            ? "inline-flex min-h-10 items-center justify-center rounded-full bg-accent px-4 text-xs font-semibold text-primary transition-colors hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent lg:px-5 lg:text-sm"
            : `inline-flex min-h-10 items-center justify-center rounded-full px-2.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent lg:px-3 lg:text-sm ${
                isActive
                  ? "bg-white/[0.07] text-text"
                  : "text-slate-300 hover:bg-white/[0.05] hover:text-text"
              }`;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={linkClassName}
          >
            {mobile && <SiteIcon name={item.icon} className="size-4 shrink-0" />}
            {item.label}
          </Link>
        );
      })}
    </>
  );
}
