import { Suspense } from "react";

import AdminUserDetailPage from "./_components/admin-user-detail";

export default async function AdminUserDetailRoutePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center bg-auth-paper px-6 py-16 font-body text-sm text-auth-muted">
          <p role="status">Loading user…</p>
        </main>
      }
    >
      <AdminUserDetailPage id={id} />
    </Suspense>
  );
}
