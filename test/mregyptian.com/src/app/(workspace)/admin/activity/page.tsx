import { connection } from "next/server";
import { getAdminChangeActivity } from "../../../../lib/admin-management";

export default async function ActivityAdminPage() {
  await connection();
  const activity = await getAdminChangeActivity();
  return (
    <div>
      <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-300">CONTENT HISTORY</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        Activity
      </h1>
      <p className="mt-2 text-sm leading-6 text-slate-400">
        Page and settings changes recorded by the admin workspace.
      </p>
      <div className="mt-6 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101729]">
        {activity.length === 0 ? (
          <p className="px-5 py-6 text-sm text-slate-500">No content changes have been recorded.</p>
        ) : activity.map((item, index) => (
          <article
            key={item.id}
            className={`flex flex-wrap items-center justify-between gap-3 px-5 py-4 ${
              index > 0 ? "border-t border-white/[0.05]" : ""
            }`}
          >
            <div>
              <p className="text-sm font-medium text-slate-200">
                {item.action === "update" ? "Updated" : item.action} {item.content_key}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {item.username ? `by ${item.username} · ` : ""}
                <time dateTime={item.changed_at}>{new Date(item.changed_at).toLocaleString()}</time>
              </p>
            </div>
            <span className="rounded-full bg-emerald-400/[0.08] px-2.5 py-1 text-[11px] font-medium text-emerald-300">
              Recorded
            </span>
          </article>
        ))}
      </div>
    </div>
  );
}
