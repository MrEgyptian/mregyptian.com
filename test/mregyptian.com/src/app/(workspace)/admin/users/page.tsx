import { cookies } from "next/headers";
import { connection } from "next/server";
import { UserManagement } from "../../../admin/user-management";
import {
  adminSessionCookieName,
  getUserIdForSessionToken,
} from "../../../../lib/admin-session";
import { getAdminUsers } from "../../../../lib/admin-management";

export default async function AdminUsersPage() {
  await connection();
  const token = (await cookies()).get(adminSessionCookieName)?.value;
  const [users, currentUserId] = await Promise.all([
    getAdminUsers(),
    getUserIdForSessionToken(token),
  ]);
  if (currentUserId === null) {
    return <p role="alert" className="text-sm text-rose-300">Your admin session has expired.</p>;
  }

  return (
    <div>
      <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-300">ACCESS CONTROL</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        Admin users
      </h1>
      <p className="mb-6 mt-2 text-sm leading-6 text-slate-400">
        Create accounts, reset credentials, and disable access while preserving account history. Disabling an account revokes its active sessions.
      </p>
      <UserManagement initialUsers={users} currentUserId={currentUserId} />
    </div>
  );
}
