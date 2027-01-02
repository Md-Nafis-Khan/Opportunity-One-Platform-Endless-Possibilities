"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";

import { logout, redirectToLogin } from "@/helpers/authHelper";
import { roleLabel, USER_ROLES, type UserRole } from "@/lib/account";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api-error";
import { formatDateTime } from "@/lib/format";
import type { UserItem } from "@/Resources/User/API/UserApi";
import { UserServiceInstance } from "@/Resources/User/Services/UserServices";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-auth-green/15 bg-white px-3 py-2 text-sm text-auth-ink outline-none focus:border-auth-green";
const primaryButtonClass =
  "inline-flex h-10 items-center justify-center rounded-full bg-auth-green px-5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green";
const dangerButtonClass =
  "inline-flex h-10 items-center justify-center rounded-full bg-auth-danger px-5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-danger";
const secondaryButtonClass =
  "inline-flex h-10 items-center justify-center rounded-full border border-auth-green/20 bg-white px-5 text-sm font-medium text-auth-green transition hover:bg-auth-green/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green";
const sectionClass =
  "rounded-2xl border border-auth-green/10 bg-white p-6 shadow-sm";

function handleAdminError(
  error: unknown,
  fallback: string,
  setFormError?: (message: string) => void,
) {
  const status = getApiErrorStatus(error);
  if (status === 401) {
    logout();
    redirectToLogin("/admin/users");
    return;
  }
  if (status === 403) {
    toast.error("Admin access is required for this action.");
    return;
  }
  const message =
    status === 409
      ? "That email address is already in use by another account."
      : getApiErrorMessage(error) || fallback;
  if (setFormError) setFormError(message);
  else toast.error(message);
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 py-3">
      <dt className="text-xs font-semibold uppercase tracking-[1.5px] text-auth-subtle">
        {label}
      </dt>
      <dd className="text-sm font-medium text-auth-ink">{value}</dd>
    </div>
  );
}

function AdminUserContent({ user }: { user: UserItem }) {
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [role, setRole] = useState<UserRole>(user.role);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);

  async function invalidateUser() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["all_users"] }),
      queryClient.invalidateQueries({
        queryKey: ["all_users", user.id],
        exact: true,
      }),
    ]);
  }

  const saveDetailsMutation = useMutation({
    mutationFn: () =>
      UserServiceInstance.updateUser(user.id, {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
      }),
    onSuccess: async () => {
      toast.success("User updated successfully.");
      setFormError(null);
      await invalidateUser();
    },
    onError: (error) =>
      handleAdminError(error, "Unable to update user.", setFormError),
  });

  const saveRoleMutation = useMutation({
    mutationFn: () => UserServiceInstance.updateUserRole(user.id, role),
    onSuccess: async () => {
      toast.success("User role updated successfully.");
      setFormError(null);
      await invalidateUser();
    },
    onError: (error) =>
      handleAdminError(error, "Unable to update user role.", setFormError),
  });

  const deactivateMutation = useMutation({
    mutationFn: () => UserServiceInstance.deactivateUser(user.id),
    onSuccess: async () => {
      toast.success("User account deactivated.");
      setConfirmDeactivate(false);
      await invalidateUser();
    },
    onError: (error) =>
      handleAdminError(error, "Unable to deactivate user account."),
  });

  function handleDetailsSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextFullName = fullName.trim();
    const nextEmail = email.trim().toLowerCase();
    if (nextFullName.length < 2 || nextFullName.length > 150) {
      setFormError("Enter a name between 2 and 150 characters.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail) || nextEmail.length > 255) {
      setFormError("Enter a valid email address.");
      return;
    }
    setFormError(null);
    saveDetailsMutation.mutate();
  }

  function handleRoleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    saveRoleMutation.mutate();
  }

  return (
    <div className="space-y-6">
      <section className={sectionClass} aria-label="Account details">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-auth-green">
              {user.fullName}
            </h2>
            <p className="mt-1 text-sm text-auth-muted">{user.email}</p>
          </div>
          <span
            className={
              user.isActive
                ? "rounded-full bg-auth-green/10 px-3 py-1 text-xs font-semibold text-auth-green"
                : "rounded-full bg-auth-danger-soft px-3 py-1 text-xs font-semibold text-auth-danger"
            }
          >
            {user.isActive ? "Active" : "Inactive"}
          </span>
        </div>
        <dl className="mt-4 divide-y divide-auth-green/10">
          <DetailRow label="Role" value={roleLabel(user.role)} />
          <DetailRow label="Status" value={user.isActive ? "Active" : "Inactive"} />
          <DetailRow label="Created" value={formatDateTime(user.createdAt)} />
          <DetailRow label="Updated" value={formatDateTime(user.updatedAt)} />
        </dl>
        {user.isActive && (
          <p className="mt-4 text-sm">
            <Link
              href={`/profiles/${user.id}`}
              className="font-semibold text-auth-green underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
            >
              View public profile
            </Link>
          </p>
        )}
      </section>

      <section className={sectionClass} aria-label="Edit user">
        <h2 className="font-display text-xl font-semibold text-auth-green">
          Edit user
        </h2>
        <form onSubmit={handleDetailsSubmit} className="mt-5 space-y-4" noValidate>
          <label className="block text-sm font-medium text-auth-ink">
            Full name
            <input
              type="text"
              value={fullName}
              maxLength={150}
              onChange={(event) => setFullName(event.target.value)}
              className={inputClass}
              required
            />
          </label>
          <label className="block text-sm font-medium text-auth-ink">
            Email
            <input
              type="email"
              value={email}
              maxLength={255}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClass}
              required
            />
          </label>
          <button
            type="submit"
            disabled={saveDetailsMutation.isPending}
            className={primaryButtonClass}
          >
            {saveDetailsMutation.isPending ? "Saving…" : "Save changes"}
          </button>
        </form>

        <form
          onSubmit={handleRoleSubmit}
          className="mt-6 space-y-4 border-t border-auth-green/10 pt-6"
        >
          <label className="block text-sm font-medium text-auth-ink">
            Role
            <select
              value={role}
              onChange={(event) => setRole(event.target.value as UserRole)}
              className={inputClass}
            >
              {USER_ROLES.map((option) => (
                <option key={option} value={option}>
                  {roleLabel(option)}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={saveRoleMutation.isPending || role === user.role}
            className={primaryButtonClass}
          >
            {saveRoleMutation.isPending ? "Saving…" : "Save role"}
          </button>
        </form>

        {formError && (
          <p role="alert" className="mt-4 text-sm text-auth-danger">
            {formError}
          </p>
        )}
      </section>

      <section
        className="rounded-2xl border border-auth-danger/20 bg-white p-6 shadow-sm"
        aria-label="Deactivate user"
      >
        <h2 className="font-display text-xl font-semibold text-auth-danger">
          Deactivate account
        </h2>
        <p className="mt-2 text-sm leading-6 text-auth-muted">
          {user.fullName} ({user.email}) will be marked inactive and signed
          out. This does not delete the account record.
        </p>
        {confirmDeactivate ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={deactivateMutation.isPending}
              onClick={() => deactivateMutation.mutate()}
              className={dangerButtonClass}
            >
              {deactivateMutation.isPending ? "Deactivating…" : "Confirm deactivate"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeactivate(false)}
              className={secondaryButtonClass}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={!user.isActive}
            onClick={() => setConfirmDeactivate(true)}
            className={`${dangerButtonClass} mt-4`}
          >
            Deactivate user
          </button>
        )}
      </section>
    </div>
  );
}

export default function AdminUserDetailPage({ id: userId }: { id: string }) {

  const userQuery = useQuery({
    queryKey: ["all_users", userId],
    queryFn: () => UserServiceInstance.getUserById(userId),
    enabled: Boolean(userId),
    retry: false,
  });

  const status = getApiErrorStatus(userQuery.error);
  const user = userQuery.data?.user;

  return (
    <main className="flex-1 bg-auth-paper px-6 py-10 font-body text-auth-ink lg:px-10 lg:py-14">
      <div className="mx-auto w-full max-w-[860px] space-y-6">
        <p>
          <Link
            href="/admin/users"
            className="text-sm font-medium text-auth-muted underline-offset-4 hover:text-auth-green hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
          >
            ← Back to users
          </Link>
        </p>

        <header className="border-b border-auth-green/10 pb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[2px] text-auth-amber">
            ADMINISTRATION
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-auth-green">
            User details
          </h1>
        </header>

        {userQuery.isLoading ? (
          <p role="status" className="text-sm text-auth-muted">
            Loading user…
          </p>
        ) : status === 404 ? (
          <div
            role="alert"
            className="rounded-2xl border border-auth-green/10 bg-white p-8 text-center shadow-sm"
          >
            <h2 className="font-display text-xl font-semibold text-auth-green">
              User not found
            </h2>
            <p className="mt-2 text-sm text-auth-muted">
              This user does not exist or may have been removed.
            </p>
            <Link href="/admin/users" className={`${primaryButtonClass} mt-5`}>
              Back to users
            </Link>
          </div>
        ) : userQuery.isError || !user ? (
          <div
            role="alert"
            className="rounded-2xl border border-auth-danger/20 bg-auth-danger-soft p-6 text-center"
          >
            <p className="font-semibold text-auth-danger">
              {status === 403
                ? "Admin access is required to view this user."
                : "We couldn't load this user."}
            </p>
            {status !== 403 && (
              <>
                <p className="mt-1 text-sm text-auth-muted">
                  {getApiErrorMessage(userQuery.error) ||
                    "Check your connection and try again."}
                </p>
                <button
                  type="button"
                  onClick={() => void userQuery.refetch()}
                  className="mt-4 rounded-full bg-auth-green px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
                >
                  Retry
                </button>
              </>
            )}
          </div>
        ) : (
          <AdminUserContent
            key={`${user.id}-${user.updatedAt ?? ""}-${user.role}-${user.fullName}-${user.email}-${user.isActive}`}
            user={user}
          />
        )}
      </div>
    </main>
  );
}
