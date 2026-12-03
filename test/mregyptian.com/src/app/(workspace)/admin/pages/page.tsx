import { connection } from "next/server";
import { PageEditor } from "../../../admin/page-editor";
import { getAdminPageEditorData } from "../../../../lib/website-content";

export default async function PagesAdminPage() {
  await connection();
  const pages = await getAdminPageEditorData();
  return (
    <div>
      <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-300">PUBLIC CONTENT</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        Page editor
      </h1>
      <p className="mb-6 mt-2 text-sm leading-6 text-slate-400">
        Edit structured text, cards, links, and project image paths. Saving publishes the content and records a version in the change history.
      </p>
      <PageEditor pages={pages} />
    </div>
  );
}
