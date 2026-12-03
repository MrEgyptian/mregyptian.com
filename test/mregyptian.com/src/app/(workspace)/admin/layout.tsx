import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { BrandLogo } from "../../../components/brand-logo";
import { SiteIcon, type SiteIconName } from "../../../components/site-icon";
import { getAdminPathSettings } from "../../../lib/admin-path";
import {
  adminSessionCookieName,
  getUserIdForSessionToken,
} from "../../../lib/admin-session";
import { logout } from "../../admin/actions";

export const metadata: Metadata = {
  title: "Admin workspace",
  robots: { index: false, follow: false },
};

const navigation: { label: string; path: string; icon: SiteIconName }[] = [
  { label: "Overview", path: "", icon: "home" },
  { label: "Pages", path: "/pages", icon: "projects" },
  { label: "Skills", path: "/skills", icon: "focus" },
  { label: "Activity", path: "/activity", icon: "automation" },
  { label: "Logs", path: "/logs", icon: "systems" },
  { label: "Users", path: "/users", icon: "about" },
  { label: "Settings", path: "/settings", icon: "services" },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#0b1020]" />}>
      <AuthenticatedAdminLayout>{children}</AuthenticatedAdminLayout>
    </Suspense>
  );
}

async function AuthenticatedAdminLayout({ children }: { children: ReactNode }) {
  await connection();
  const token = (await cookies()).get(adminSessionCookieName)?.value;
  const { path } = await getAdminPathSettings();
  if ((await getUserIdForSessionToken(token)) === null) redirect(`${path}/login`);

  return (
    <div className="min-h-screen bg-[#0b1020] text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-white/[0.07] bg-[#0e1425] px-5 py-6 lg:flex">
          <Link href="/" className="flex items-center gap-3 rounded-xl px-2 py-1">
            <BrandLogo priority className="h-9 w-auto max-w-[9rem] object-contain" />
            <span className="block text-xs text-slate-500">Site workspace</span>
          </Link>
          <p className="mb-3 mt-10 px-3 font-mono text-[10px] tracking-[0.18em] text-slate-600">
            WORKSPACE
          </p>
          <nav aria-label="Admin navigation" className="space-y-1">
            {navigation.map((item) => (
              <Link
                key={item.path}
                href={`${path}${item.path}`}
                className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm text-slate-400 transition hover:bg-white/[0.04] hover:text-white"
              >
                <SiteIcon name={item.icon} className="size-[18px] text-cyan-300" />
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
            <span className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <span className="size-2 rounded-full bg-emerald-400" />
              Signed-in workspace
            </span>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Page edits and admin actions are recorded in PostgreSQL.
            </p>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-10 border-b border-white/[0.07] bg-[#0b1020]/90 px-4 backdrop-blur-xl sm:px-7 lg:px-10">
            <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4">
              <Link href={path} className="flex items-center gap-2.5 lg:hidden">
                <BrandLogo priority className="h-8 w-auto max-w-[7rem] object-contain" />
                <span className="text-sm font-semibold text-white">Admin workspace</span>
              </Link>
              <p className="hidden text-sm text-slate-500 lg:block">
                PostgreSQL-backed site workspace
              </p>
              <div className="ml-auto flex items-center gap-3">
                <Link
                  href="/"
                  className="inline-flex min-h-10 items-center rounded-xl border border-white/10 px-3.5 text-xs font-medium text-slate-300 transition hover:border-cyan-400/40 hover:text-white sm:text-sm"
                >
                  View site
                </Link>
                <form action={logout}>
                  <button
                    type="submit"
                    className="min-h-10 rounded-xl px-2.5 text-xs font-medium text-slate-400 transition hover:bg-white/[0.05] hover:text-white sm:px-3 sm:text-sm"
                  >
                    Sign out
                  </button>
                </form>
              </div>
            </div>
            <nav
              aria-label="Admin navigation"
              className="mx-auto flex max-w-6xl gap-1 overflow-x-auto pb-2 lg:hidden"
            >
              {navigation.map((item) => (
                <Link
                  key={item.path}
                  href={`${path}${item.path}`}
                  className="shrink-0 rounded-lg px-3 py-2 text-xs text-slate-400 transition hover:bg-white/[0.05] hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </header>
          <main className="mx-auto max-w-6xl px-4 pb-14 pt-8 sm:px-7 sm:pt-10 lg:px-10">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
