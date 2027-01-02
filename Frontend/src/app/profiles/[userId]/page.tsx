import { Suspense } from "react";

import PublicProfilePage from "./_components/public-profile";

export default async function PublicProfileRoutePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;

  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center bg-auth-paper px-6 py-16 font-body text-sm text-auth-muted">
          <p role="status">Loading profile…</p>
        </main>
      }
    >
      <PublicProfilePage userId={userId} />
    </Suspense>
  );
}
