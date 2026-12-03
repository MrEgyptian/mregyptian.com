import Link from "next/link";
import { connection } from "next/server";
import { getAdminPathSettings } from "../../../lib/admin-path";
import { getAdminOverviewData } from "../../../lib/admin-management";

export default async function AdminPage() {
  await connection();
  const [stats, { path }] = await Promise.all([
    getAdminOverviewData(),
    getAdminPathSettings(),
  ]);
  const metrics = [
    { label: "Admin accounts", value: stats.total_users, note: `${stats.active_users} active` },
    { label: "Active sessions", value: stats.active_sessions, note: "Valid, unrevoked sessions" },
    { label: "Published content", value: stats.published_content, note: "PostgreSQL entries" },
  ];

  return (
    <div>
      <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-300">SITE OVERVIEW</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        Welcome to your workspace
      </h1>
      <p className="mt-2 text-sm leading-6 text-slate-400 sm:text-base">
        Manage the public pages, administrator accounts, security events, and site settings.
      </p>

      <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => (
          <article key={metric.label} className="rounded-2xl border border-white/[0.08] bg-[#101729] p-5">
            <p className="text-sm text-slate-400">{metric.label}</p>
            <p className="mt-5 text-3xl font-semibold tracking-tight text-white">{metric.value}</p>
            <p className="mt-1 text-xs text-slate-600">{metric.note}</p>
          </article>
        ))}
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-white">Workspace sections</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[
            ["Pages", "/pages", "Edit copy and structured content across the public site."],
            ["Skills", "/skills", "Manage the technical focus groups and skill lists."],
            ["Activity", "/activity", "Review recorded content changes."],
            ["Logs", "/logs", "Inspect sign-ins, IP history, failed attempts, and admin actions."],
            ["Users", "/users", "Create accounts, reset passwords, and deactivate access."],
            ["Settings", "/settings", "Change the configured admin route."],
          ].map(([label, suffix, description]) => (
            <Link
              key={label}
              href={`${path}${suffix}`}
              className="rounded-2xl border border-white/[0.08] bg-[#101729] p-5 transition hover:border-cyan-300/30"
            >
              <h3 className="font-medium text-white">{label}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
