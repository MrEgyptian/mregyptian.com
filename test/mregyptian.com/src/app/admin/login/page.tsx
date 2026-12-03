import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BrandLogo } from "../../../components/brand-logo";
import { login } from "../actions";
import { hasAdminConfiguration } from "../../../lib/admin-auth";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage({
  searchParams,
}: PageProps<"/admin/login">) {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center bg-[#0b1020] text-sm text-slate-400">
          Loading sign-in…
        </main>
      }
    >
      <AdminLoginForm searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminLoginForm({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const isConfigured = hasAdminConfiguration();

  return (
    <main className="grid min-h-screen place-items-center bg-[#0b1020] px-4 py-10 text-slate-100">
      <section className="w-full max-w-md rounded-3xl border border-white/10 bg-[#111827] p-6 shadow-2xl shadow-black/30 sm:p-8">
        <Link
          href="/"
          aria-label="MrEgyptian home"
          className="inline-flex items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <BrandLogo priority className="h-10 w-auto max-w-[min(70vw,13rem)] object-contain" />
        </Link>
        <p className="mt-8 font-mono text-[10px] tracking-[0.18em] text-cyan-300">PRIVATE WORKSPACE</p>
        <h1 className="mt-2 text-2xl font-semibold text-white">Admin sign in</h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Sign in to manage your portfolio content.
        </p>

        {!isConfigured ? (
          <p role="alert" className="mt-6 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] p-4 text-sm leading-6 text-amber-100">
            Admin access is not configured. Set <code>DATABASE_URL</code>, apply the database migration, and create an administrator account.
          </p>
        ) : (
          <>
            {error === "config" && (
              <p role="alert" className="mt-6 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] p-3 text-sm text-amber-100">
                Admin access is not configured. Check the PostgreSQL connection and administrator account.
              </p>
            )}
            {error === "invalid" && (
              <p role="alert" className="mt-6 rounded-xl border border-rose-300/20 bg-rose-300/[0.06] p-3 text-sm text-rose-100">
                The username or password was not accepted.
              </p>
            )}
            <form action={login} className="mt-6 space-y-4">
              <label className="block text-sm font-medium text-slate-300">
                Username
                <input
                  type="text"
                  name="username"
                  autoComplete="username"
                  minLength={3}
                  maxLength={20}
                  required
                  className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-slate-950/50 px-3 text-sm text-white outline-none focus:border-cyan-400/60"
                />
              </label>
              <label className="block text-sm font-medium text-slate-300">
                Password
                <input
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  required
                  className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-slate-950/50 px-3 text-sm text-white outline-none focus:border-cyan-400/60"
                />
              </label>
              <button type="submit" className="min-h-12 w-full rounded-xl bg-cyan-400 px-4 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300">
                Sign in
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}
