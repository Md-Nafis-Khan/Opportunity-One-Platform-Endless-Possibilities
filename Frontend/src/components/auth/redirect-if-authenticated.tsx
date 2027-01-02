"use client";

import { useEffect, type ReactNode } from "react";

import { getSafeNextPath } from "@/helpers/authHelper";
import { useAuthSession } from "@/hooks/use-auth-session";

export function RedirectIfAuthenticated({
  children,
}: {
  children: ReactNode;
}) {
  const { user, isReady } = useAuthSession();

  useEffect(() => {
    if (isReady && user) {
      window.location.replace(getSafeNextPath());
    }
  }, [isReady, user]);

  if (!isReady) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-auth-paper px-6 font-body text-sm text-auth-muted">
        <p role="status">Checking your session...</p>
      </main>
    );
  }

  if (user) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-auth-paper px-6 font-body text-sm text-auth-muted">
        <p role="status">Redirecting to your dashboard...</p>
      </main>
    );
  }

  return <>{children}</>;
}
