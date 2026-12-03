"use client";

import { useState, useTransition, type FormEvent } from "react";
import {
  createAdminUser,
  resetAdminUserPassword,
  setAdminUserActive,
} from "./actions";

type AdminUser = {
  id: number;
  username: string;
  is_active: boolean;
  created_at: string;
  last_login_timestamp: string | null;
  last_login_ip_address: string | null;
};

export function UserManagement({
  initialUsers,
  currentUserId,
}: {
  initialUsers: AdminUser[];
  currentUserId: number;
}) {
  const [users, setUsers] = useState(initialUsers);
  const [username, setUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isWorking, startWorking] = useTransition();

  function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    startWorking(async () => {
      try {
        const result = await createAdminUser(username, newPassword);
        if (!result.ok) {
          setError(result.message);
          return;
        }
        setUsers((current) => [
          ...current,
          {
            ...result.user,
            is_active: true,
            created_at: new Date().toISOString(),
            last_login_timestamp: null,
            last_login_ip_address: null,
          },
        ]);
        setUsername("");
        setNewPassword("");
        setMessage(`Admin account ${result.user.username} created.`);
      } catch {
        setError("Could not create the account. Check the database connection and try again.");
      }
    });
  }

  function toggleActive(user: AdminUser) {
    setMessage("");
    setError("");
    startWorking(async () => {
      try {
        const result = await setAdminUserActive(user.id, !user.is_active);
        if (!result.ok) {
          setError(result.message);
          return;
        }
        setUsers((current) =>
          current.map((item) =>
            item.id === user.id ? { ...item, is_active: !user.is_active } : item,
          ),
        );
        setMessage(`${user.username} ${user.is_active ? "deactivated" : "activated"}.`);
      } catch {
        setError("Could not update the account. Try again.");
      }
    });
  }

  function resetPassword(event: FormEvent<HTMLFormElement>, user: AdminUser) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const password = formData.get("password");
    setMessage("");
    setError("");
    if (typeof password !== "string") {
      setError("Enter a new password.");
      return;
    }

    startWorking(async () => {
      try {
        const result = await resetAdminUserPassword(user.id, password);
        if (!result.ok) {
          setError(result.message);
          return;
        }
        form.reset();
        setMessage(`Password reset for ${user.username}; their active sessions were revoked.`);
      } catch {
        setError("Could not reset the password. Try again.");
      }
    });
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={createUser}
        className="grid gap-4 rounded-2xl border border-white/[0.08] bg-[#101729] p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      >
        <label className="block text-sm font-medium text-slate-300">
          Username
          <input
            required
            minLength={3}
            maxLength={20}
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="mt-2 min-h-11 w-full rounded-xl border border-white/10 bg-slate-950/50 px-3 text-sm text-white outline-none focus:border-cyan-400/60"
          />
        </label>
        <label className="block text-sm font-medium text-slate-300">
          Initial password (12+ characters)
          <input
            required
            minLength={12}
            maxLength={1024}
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className="mt-2 min-h-11 w-full rounded-xl border border-white/10 bg-slate-950/50 px-3 text-sm text-white outline-none focus:border-cyan-400/60"
          />
        </label>
        <button
          type="submit"
          disabled={isWorking}
          className="min-h-11 rounded-xl bg-cyan-400 px-4 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50"
        >
          Create admin
        </button>
      </form>

      {message && <p role="status" className="text-sm text-emerald-300">{message}</p>}
      {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}

      <div className="space-y-3">
        {users.map((user) => (
          <article
            key={user.id}
            className="rounded-2xl border border-white/[0.08] bg-[#101729] p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold text-white">{user.username}</h2>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                      user.is_active
                        ? "bg-emerald-400/[0.08] text-emerald-300"
                        : "bg-slate-400/[0.08] text-slate-400"
                    }`}
                  >
                    {user.is_active ? "Active" : "Disabled"}
                  </span>
                  {user.id === currentUserId && (
                    <span className="text-xs text-cyan-300">Current account</span>
                  )}
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Created {new Date(user.created_at).toLocaleString()}
                  {" · "}
                  Last login {user.last_login_timestamp
                    ? new Date(user.last_login_timestamp).toLocaleString()
                    : "never"}
                  {" · "}
                  IP {user.last_login_ip_address ?? "not recorded"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {user.id !== currentUserId && (
                  <button
                    type="button"
                    disabled={isWorking}
                    onClick={() => toggleActive(user)}
                    className="min-h-10 rounded-xl border border-white/10 px-3 text-xs font-medium text-slate-300 transition hover:border-cyan-300/30 hover:text-white disabled:opacity-50"
                  >
                    {user.is_active ? "Deactivate" : "Activate"}
                  </button>
                )}
              </div>
            </div>
            <details className="mt-4 border-t border-white/[0.06] pt-3">
              <summary className="cursor-pointer text-xs font-medium text-slate-400 hover:text-white">
                Reset password and revoke sessions
              </summary>
              <form
                onSubmit={(event) => resetPassword(event, user)}
                className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end"
              >
                <label className="block flex-1 text-xs font-medium text-slate-400">
                  New password (12+ characters)
                  <input
                    required
                    minLength={12}
                    maxLength={1024}
                    type="password"
                    name="password"
                    autoComplete="new-password"
                    className="mt-2 min-h-10 w-full rounded-xl border border-white/10 bg-slate-950/50 px-3 text-sm text-white outline-none focus:border-cyan-400/60"
                  />
                </label>
                <button
                  type="submit"
                  disabled={isWorking}
                  className="min-h-10 rounded-xl border border-amber-300/20 px-4 text-xs font-semibold text-amber-200 transition hover:bg-amber-300/[0.06] disabled:opacity-50"
                >
                  Reset password
                </button>
              </form>
            </details>
          </article>
        ))}
      </div>
    </div>
  );
}
