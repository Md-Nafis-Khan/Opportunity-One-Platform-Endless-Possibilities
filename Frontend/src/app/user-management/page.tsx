"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";

import { logout, redirectToLogin } from "@/helpers/authHelper";
import { useAuthSession } from "@/hooks/use-auth-session";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api-error";
import { roleLabel, USER_ROLES, type UserRole } from "@/lib/account";
import type { UserItem } from "@/Resources/User/API/UserApi";
import { UserServiceInstance } from "@/Resources/User/Services/UserServices";

const PAGE_SIZE = 10;

type EditDraft = {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
};

export default function UserManagementPage() {
  const { user, isReady } = useAuthSession();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [editDraft, setEditDraft] = useState<EditDraft | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<UserItem | null>(null);

  const isAdmin = isReady && user?.role === "ADMIN";

  useEffect(() => {
    if (isReady && !user) {
      redirectToLogin("/user-management");
    }
  }, [isReady, user]);

  const usersQuery = useQuery({
    queryKey: ["all_users", page],
    queryFn: () => UserServiceInstance.getAllUsers({ page, limit: PAGE_SIZE }),
    enabled: isAdmin,
  });

  function handleMutationError(error: unknown, fallback: string) {
    const status = getApiErrorStatus(error);
    if (status === 401) {
      logout();
      redirectToLogin("/user-management");
      return;
    }
    if (status === 403) {
      toast.error("Admin access is required for this action.");
      return;
    }
    toast.error(getApiErrorMessage(error) || fallback);
  }

  const saveMutation = useMutation({
    mutationFn: async (draft: EditDraft) => {
      const current = usersQuery.data?.data.find((item) => item.id === draft.id);
      if (!current) throw new Error("User not found.");

      if (
        draft.fullName !== current.fullName ||
        draft.email !== current.email
      ) {
        await UserServiceInstance.updateUser(draft.id, {
          fullName: draft.fullName,
          email: draft.email,
        });
      }

      if (draft.role !== current.role) {
        await UserServiceInstance.updateUserRole(draft.id, draft.role);
      }
    },
    onSuccess: async () => {
      toast.success("User updated successfully.");
      setEditDraft(null);
      setFormError(null);
      await queryClient.invalidateQueries({ queryKey: ["all_users"] });
    },
    onError: (error) => handleMutationError(error, "Unable to update user."),
  });

  const deactivateMutation = useMutation({
    mutationFn: (id: string) => UserServiceInstance.deactivateUser(id),
    onSuccess: async () => {
      toast.success("User account deactivated.");
      setDeactivateTarget(null);
      await queryClient.invalidateQueries({ queryKey: ["all_users"] });
    },
    onError: (error) =>
      handleMutationError(error, "Unable to deactivate user account."),
  });

  function openEdit(item: UserItem) {
    setFormError(null);
    setEditDraft({
      id: item.id,
      fullName: item.fullName,
      email: item.email,
      role: item.role,
    });
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editDraft || saveMutation.isPending) return;

    const fullName = editDraft.fullName.trim();
    const email = editDraft.email.trim().toLowerCase();

    if (fullName.length < 2) {
      setFormError("Enter a name with at least 2 characters.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError("Enter a valid email address.");
      return;
    }

    setFormError(null);
    saveMutation.mutate({ ...editDraft, fullName, email });
  }

  if (!isReady) {
    return (
      <main className="flex flex-1 items-center justify-center bg-auth-paper font-body text-auth-muted">
        Loading session…
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex flex-1 items-center justify-center bg-auth-paper font-body text-auth-muted">
        Redirecting to login…
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="flex flex-1 items-center justify-center bg-auth-paper px-6 py-16 font-body">
        <div className="w-full max-w-md rounded-2xl border border-auth-green/10 bg-white p-8 text-center shadow-sm">
          <h1 className="font-display text-2xl font-semibold text-auth-green">
            Admin access required
          </h1>
          <p className="mt-3 text-sm leading-6 text-auth-muted">
            Your account is signed in, but user management is limited to
            administrators.
          </p>
        </div>
      </main>
    );
  }

  const status = getApiErrorStatus(usersQuery.error);
  const users = usersQuery.data?.data ?? [];
  const meta = usersQuery.data?.meta;

  return (
    <main className="flex-1 bg-auth-paper px-6 py-10 font-body text-auth-ink lg:px-10 lg:py-14">
      <div className="mx-auto w-full max-w-[1180px]">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-auth-green/10 pb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[2px] text-auth-amber">
              ADMINISTRATION
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-auth-green lg:text-4xl">
              User Management
            </h1>
            <p className="mt-2 text-sm text-auth-muted">
              Accounts registered through the NestJS API.
            </p>
          </div>
          {meta && (
            <p className="text-sm text-auth-muted">
              {meta.total} {meta.total === 1 ? "user" : "users"} total
            </p>
          )}
        </div>

        <div className="mt-8">
          {usersQuery.isLoading ? (
            <div className="rounded-2xl border border-auth-green/10 bg-white p-8 text-center text-sm text-auth-muted">
              Loading users…
            </div>
          ) : usersQuery.isError ? (
            <div
              role="alert"
              className="rounded-2xl border border-auth-danger/20 bg-auth-danger-soft p-6 text-center"
            >
              <p className="font-semibold text-auth-danger">
                {status === 403
                  ? "Admin access is required to view users."
                  : "We couldn't load users."}
              </p>
              {status !== 403 && (
                <>
                  <p className="mt-1 text-sm text-auth-muted">
                    {getApiErrorMessage(usersQuery.error) ||
                      "Check your connection and try again."}
                  </p>
                  <button
                    type="button"
                    onClick={() => void usersQuery.refetch()}
                    className="mt-4 rounded-full bg-auth-green px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90"
                  >
                    Retry
                  </button>
                </>
              )}
            </div>
          ) : users.length === 0 ? (
            <div className="rounded-2xl border border-auth-green/10 bg-white p-8 text-center text-sm text-auth-muted">
              No users found.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-auth-green/10 bg-white shadow-sm">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead className="bg-auth-green text-white">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Name</th>
                    <th className="px-5 py-4 font-semibold">Email</th>
                    <th className="px-5 py-4 font-semibold">Role</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-auth-green/10">
                  {users.map((item) => (
                    <tr key={item.id} className="hover:bg-auth-paper/60">
                      <td className="px-5 py-4 font-medium text-auth-ink">
                        {item.fullName}
                      </td>
                      <td className="px-5 py-4 text-auth-muted">
                        {item.email}
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-full bg-auth-green/10 px-2.5 py-1 text-xs font-semibold text-auth-green">
                          {roleLabel(item.role)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={
                            item.isActive
                              ? "text-xs font-semibold text-[#2f6b4f]"
                              : "text-xs font-semibold text-auth-danger"
                          }
                        >
                          {item.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg px-3 py-1.5 text-xs font-semibold text-auth-green transition hover:bg-auth-green/10"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={!item.isActive || deactivateMutation.isPending}
                          onClick={() => setDeactivateTarget(item)}
                          className="ml-2 rounded-lg px-3 py-1.5 text-xs font-semibold text-auth-danger transition hover:bg-auth-danger-soft disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Deactivate
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {meta && meta.totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between text-sm text-auth-muted">
              <span>
                Page {meta.page} of {meta.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  className="rounded-full border border-auth-green/15 bg-white px-4 py-1.5 font-medium text-auth-green transition hover:bg-auth-green/5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-full border border-auth-green/15 bg-white px-4 py-1.5 font-medium text-auth-green transition hover:bg-auth-green/5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {editDraft && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-user-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-auth-green/50 px-4"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2
              id="edit-user-title"
              className="font-display text-xl font-semibold text-auth-green"
            >
              Edit user
            </h2>
            <div className="mt-5 space-y-4">
              <label className="block text-sm font-medium text-auth-ink">
                Full name
                <input
                  type="text"
                  value={editDraft.fullName}
                  onChange={(event) =>
                    setEditDraft({ ...editDraft, fullName: event.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-auth-green/15 px-3 py-2 text-sm outline-none focus:border-auth-green"
                />
              </label>
              <label className="block text-sm font-medium text-auth-ink">
                Email
                <input
                  type="email"
                  value={editDraft.email}
                  onChange={(event) =>
                    setEditDraft({ ...editDraft, email: event.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-auth-green/15 px-3 py-2 text-sm outline-none focus:border-auth-green"
                />
              </label>
              <label className="block text-sm font-medium text-auth-ink">
                Role
                <select
                  value={editDraft.role}
                  onChange={(event) =>
                    setEditDraft({
                      ...editDraft,
                      role: event.target.value as UserRole,
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-auth-green/15 bg-white px-3 py-2 text-sm outline-none focus:border-auth-green"
                >
                  {USER_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {roleLabel(role)}
                    </option>
                  ))}
                </select>
              </label>
              {formError && (
                <p role="alert" className="text-xs text-auth-danger">
                  {formError}
                </p>
              )}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditDraft(null);
                  setFormError(null);
                }}
                className="rounded-full px-4 py-2 text-sm font-medium text-auth-muted hover:bg-auth-paper"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="rounded-full bg-auth-green px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
              >
                {saveMutation.isPending ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {deactivateTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="deactivate-user-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-auth-green/50 px-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2
              id="deactivate-user-title"
              className="font-display text-xl font-semibold text-auth-green"
            >
              Deactivate account?
            </h2>
            <p className="mt-3 text-sm leading-6 text-auth-muted">
              {deactivateTarget.fullName} ({deactivateTarget.email}) will be
              marked inactive and signed out.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeactivateTarget(null)}
                className="rounded-full px-4 py-2 text-sm font-medium text-auth-muted hover:bg-auth-paper"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deactivateMutation.isPending}
                onClick={() =>
                  deactivateMutation.mutate(deactivateTarget.id)
                }
                className="rounded-full bg-auth-danger px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
              >
                {deactivateMutation.isPending
                  ? "Deactivating…"
                  : "Deactivate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
