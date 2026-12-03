import { connection } from "next/server";
import { SkillsEditor } from "../../../admin/skills-editor";
import { getPublishedSkillAreas } from "../../../../lib/website-content";

export default async function SkillsAdminPage() {
  await connection();
  const areas = await getPublishedSkillAreas();
  return (
    <div>
      <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-300">TECHNICAL FOCUS</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        Skills editor
      </h1>
      <p className="mb-6 mt-2 text-sm leading-6 text-slate-400">
        Manage the skill areas rendered on the public Skills page. The page heading and introduction are edited in Pages.
      </p>
      <SkillsEditor initialAreas={areas} />
    </div>
  );
}
