"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";

import { updateStoredUser } from "@/helpers/authHelper";
import { useAuthSession } from "@/hooks/use-auth-session";
import { roleLabel } from "@/lib/account";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api-error";
import { formatDateTime } from "@/lib/format";
import { UserServiceInstance } from "@/Resources/User/Services/UserServices";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-auth-green/15 bg-white px-3 py-2 text-sm text-auth-ink outline-none focus:border-auth-green";
const primaryButtonClass =
  "inline-flex h-10 items-center justify-center rounded-full bg-auth-green px-5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green";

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

export default function AccountPage() {
  const { user } = useAuthSession();
  const userId = user?.id ?? "";
  const queryClient = useQueryClient();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [hydratedFor, setHydratedFor] = useState<string | null>(null);

  const accountQuery = useQuery({
    queryKey: ["account", userId],
    queryFn: () => UserServiceInstance.getUserById(userId),
    enabled: Boolean(userId),
  });

  const account = accountQuery.data?.user;

  useEffect(() => {
    if (account && hydratedFor !== account.id) {
      setHydratedFor(account.id);
      setFullName(account.fullName);
      setEmail(account.email);
    }
  }, [account, hydratedFor]);

  const mutation = useMutation({
    mutationFn: async (payload: { fullName: string; email: string }) =>
      UserServiceInstance.updateUser(userId, payload),
    onSuccess: async (response) => {
      const updated = response.user;
      updateStoredUser({
        id: updated.id,
        fullName: updated.fullName,
        email: updated.email,
        role: updated.role,
      });
      setError(null);
      toast.success("Account updated.");
      await queryClient.invalidateQueries({ queryKey: ["account", userId] });
    },
    onError: (mutationError) => {
      const status = getApiErrorStatus(mutationError);
      setError(
        status === 409
          ? "That email address is already in use by another account."
          : getApiErrorMessage(mutationError) ||
              "Unable to update your account.",
      );
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mutation.isPending) return;

    const nextFullName = fullName.trim();
    const nextEmail = email.trim().toLowerCase();

    if (nextFullName.length < 2 || nextFullName.length > 150) {
      setError("Full name must be between 2 and 150 characters.");
      return;
    }
    if (
      nextEmail.length > 255 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)
    ) {
      setError("Enter a valid email address.");
      return;
    }

    setError(null);
    mutation.mutate({ fullName: nextFullName, email: nextEmail });
  }

  return (
    <main className="flex-1 bg-auth-paper px-6 py-10 font-body text-auth-ink lg:px-10 lg:py-14">
      <div className="mx-auto w-full max-w-[720px] space-y-6">
        <header className="border-b border-auth-green/10 pb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[2px] text-auth-amber">
            ACCOUNT
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-auth-green lg:text-4xl">
            Account settings
          </h1>
          <p className="mt-2 text-sm text-auth-muted">
            Update the name and email tied to your sign-in. Your role and
            account status are managed by the platform.
          </p>
        </header>

        {accountQuery.isLoading ? (
          <p role="status" className="text-sm text-auth-muted">
            Loading your account…
          </p>
        ) : accountQuery.isError || !account ? (
          <div
            role="alert"
            className="rounded-2xl border border-auth-danger/20 bg-auth-danger-soft p-6"
          >
            <p className="font-semibold text-auth-danger">
              We couldn&apos;t load your account.
            </p>
            <p className="mt-1 text-sm text-auth-muted">
              {getApiErrorMessage(accountQuery.error) ||
                "Check your connection and try again."}
            </p>
            <button
              type="button"
              onClick={() => void accountQuery.refetch()}
              className="mt-4 rounded-full bg-auth-green px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <section
              className="rounded-2xl border border-auth-green/10 bg-white p-6 shadow-sm"
              aria-label="Account details"
            >
              <h2 className="font-display text-xl font-semibold text-auth-green">
                Profile information
              </h2>
              <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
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
                {error && (
                  <p role="alert" className="text-sm text-auth-danger">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={mutation.isPending}
                  className={primaryButtonClass}
                >
                  {mutation.isPending ? "Saving…" : "Save changes"}
                </button>
              </form>
            </section>

            <section
              className="rounded-2xl border border-auth-green/10 bg-white p-6 shadow-sm"
              aria-label="Account status"
            >
              <h2 className="font-display text-xl font-semibold text-auth-green">
                Account status
              </h2>
              <dl className="mt-3 divide-y divide-auth-green/10">
                <DetailRow label="Role" value={roleLabel(account.role)} />
                <DetailRow
                  label="Status"
                  value={account.isActive ? "Active" : "Inactive"}
                />
                <DetailRow
                  label="Member since"
                  value={formatDateTime(account.createdAt)}
                />
                <DetailRow
                  label="Last updated"
                  value={formatDateTime(account.updatedAt)}
                />
              </dl>
              <p className="mt-4 text-xs leading-5 text-auth-subtle">
                Password changes are not available here yet — the backend does
                not expose a password-change endpoint. Account deactivation is
                handled by administrators.
              </p>
              {user && (
                <p className="mt-3 text-sm">
                  <Link
                    href={`/profiles/${user.id}`}
                    className="font-semibold text-auth-green underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
                  >
                    View your public profile
                  </Link>
                </p>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
