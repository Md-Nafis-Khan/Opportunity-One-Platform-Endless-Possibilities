import { Suspense } from "react";

import ConversationThreadPage from "./_components/message-thread";

export default async function MessageThreadRoutePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center bg-auth-paper px-6 py-16 font-body text-sm text-auth-muted">
          <p role="status">Loading conversation…</p>
        </main>
      }
    >
      <ConversationThreadPage id={id} />
    </Suspense>
  );
}
