import { connection } from "next/server";
import { ContactTelegramManager } from "../../../admin/contact-telegram-manager";
import { AdminPathEditor } from "../../../admin/admin-path-editor";
import { getAdminPathSettings } from "../../../../lib/admin-path";
import { getContactTelegramSettings } from "../../../../lib/contact-messages";

export default async function AdminSettingsPage() {
  await connection();
  const [settings, telegramSettings] = await Promise.all([
    getAdminPathSettings(),
    getContactTelegramSettings(),
  ]);
  return (
    <div>
      <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-300">WORKSPACE</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        Settings
      </h1>
      <p className="mb-6 mt-2 text-sm leading-6 text-slate-400">
        Update the admin route without redirecting the legacy <code>/admin</code> path.
      </p>
      <AdminPathEditor
        initialAdminPath={settings.path}
        envDefaultAdminPath={settings.envDefaultPath}
        isAdminPathOverride={settings.isOverride}
      />
      <ContactTelegramManager initialSettings={telegramSettings} />
    </div>
  );
}
