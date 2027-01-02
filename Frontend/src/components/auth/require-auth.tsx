"use client";

import Link from "next/link";
import { useEffect, type ReactNode } from "react";

import { redirectToLogin } from "@/helpers/authHelper";
import { useAuthSession } from "@/hooks/use-auth-session";
import { roleLabel, type UserRole } from "@/lib/account";

type RequireAuthProps = {
  children: ReactNode;
  roles?: readonly UserRole[];
};

function StatusScreen({ message }: { message: string }) {
  return (
    <main className="flex flex-1 items-center justify-center bg-auth-paper px-6 py-16 font-body text-sm text-auth-muted">
      <p role="status">{message}</p>
    </main>
  );
}

export function RequireAuth({ children, roles }: RequireAuthProps) {
  const { user, isReady } = useAuthSession();

  useEffect(() => {
    if (isReady && !user) {
      redirectToLogin();
    }
  }, [isReady, user]);

  if (!isReady) {
    return <StatusScreen message="Checking your session..." />;
  }

  if (!user) {
    return <StatusScreen message="Redirecting to login..." />;
  }

  if (roles && !roles.includes(user.role)) {
    const requiredRoles = roles.map(roleLabel).join(" or ");

    return (
      <main className="flex flex-1 items-center justify-center bg-auth-paper px-6 py-16 font-body">
        <div
          role="alert"
          className="w-full max-w-md rounded-2xl border border-auth-green/10 bg-white p-8 text-center shadow-sm"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[2px] text-auth-amber">
            RESTRICTED ACCESS
          </p>
          <h1 className="mt-2 font-display text-2xl font-semibold text-auth-green">
            Access required
          </h1>
          <p className="mt-3 text-sm leading-6 text-auth-muted">
            You are signed in as {roleLabel(user.role)}. This page is available
            to {requiredRoles} accounts only.
          </p>
          <Link
            href="/dashboard"
            className="mt-6 inline-flex h-10 items-center justify-center rounded-full bg-auth-green px-5 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
          >
            Go to dashboard
          </Link>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
