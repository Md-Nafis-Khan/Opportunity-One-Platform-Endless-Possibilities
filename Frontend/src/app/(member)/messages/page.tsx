"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";

import { useAuthSession } from "@/hooks/use-auth-session";
import { roleLabel } from "@/lib/account";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ConversationContextType } from "@/Resources/Conversation/API/ConversationApi";
import { ConversationServiceInstance } from "@/Resources/Conversation/Services/ConversationServices";

const PAGE_SIZE = 10;

const CONTEXT_OPTIONS: { value: ConversationContextType | ""; label: string }[] = [
  { value: "", label: "All conversations" },
  { value: "APPLICATION", label: "Applications" },
  { value: "PROPOSAL", label: "Proposals" },
  { value: "ENGAGEMENT", label: "Engagements" },
];

const pagerButtonClass =
  "rounded-full border border-auth-green/15 bg-white px-4 py-1.5 text-sm font-medium text-auth-green transition hover:bg-auth-green/5 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green";

export default function MessagesPage() {
  const { user } = useAuthSession();
  const [page, setPage] = useState(1);
  const [contextFilter, setContextFilter] =
    useState<ConversationContextType | "">("");

  const query = useQuery({
    queryKey: [
      "conversations",
      {
        page,
        limit: PAGE_SIZE,
        contextType: contextFilter || undefined,
      },
    ],
    queryFn: () =>
      ConversationServiceInstance.list({
        page,
        limit: PAGE_SIZE,
        ...(contextFilter ? { contextType: contextFilter } : {}),
      }),
    enabled: Boolean(user),
  });

  const meta = query.data?.meta;
  const conversations = query.data?.data ?? [];

  return (
    <main className="flex-1 bg-auth-paper px-6 py-10 font-body text-auth-ink lg:px-10 lg:py-14">
      <div className="mx-auto w-full max-w-[860px] space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-auth-green/10 pb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[2px] text-auth-amber">
              MESSAGES
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-auth-green lg:text-4xl">
              Messages
            </h1>
            <p className="mt-2 text-sm text-auth-muted">
              Conversations tied to your applications, proposals, and
              engagements.
            </p>
          </div>
          <label className="sr-only" htmlFor="conversation-context-filter">
            Filter conversations by context
          </label>
          <select
            id="conversation-context-filter"
            value={contextFilter}
            onChange={(event) => {
              setContextFilter(
                event.target.value as ConversationContextType | "",
              );
              setPage(1);
            }}
            className="h-10 rounded-full border border-auth-green/15 bg-white px-4 text-sm font-medium text-auth-green outline-none focus:border-auth-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
          >
            {CONTEXT_OPTIONS.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </header>

        {query.isLoading ? (
          <p role="status" className="text-sm text-auth-muted">
            Loading conversations…
          </p>
        ) : query.isError ? (
          <div
            role="alert"
            className="rounded-2xl border border-auth-danger/20 bg-auth-danger-soft p-6 text-center"
          >
            <p className="font-semibold text-auth-danger">
              We couldn&apos;t load your conversations.
            </p>
            <p className="mt-1 text-sm text-auth-muted">
              {getApiErrorMessage(query.error) ||
                "Check your connection and try again."}
            </p>
            <button
              type="button"
              onClick={() => void query.refetch()}
              className={cn(pagerButtonClass, "mt-4")}
            >
              Retry
            </button>
          </div>
        ) : conversations.length === 0 ? (
          <div className="rounded-2xl border border-auth-green/10 bg-white p-8 text-center shadow-sm">
            <p className="text-sm leading-6 text-auth-muted">
              {contextFilter
                ? "No conversations match this filter yet."
                : "No conversations yet. Conversations are created from applications, proposals, and engagements — open one from your notifications or activity."}
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {conversations.map((conversation) => {
              const others = conversation.participants.filter(
                (participant) => participant.userId !== user?.id,
              );
              const title =
                others.map((participant) => participant.user.fullName).join(", ") ||
                "Conversation";
              return (
                <li key={conversation.id}>
                  <Link
                    href={`/messages/${conversation.id}`}
                    className="block rounded-2xl border border-auth-green/10 bg-white p-5 shadow-sm transition hover:border-auth-green/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-auth-ink">
                          {title}
                        </p>
                        <p className="mt-1 text-xs text-auth-subtle">
                          {others
                            .map(
                              (participant) =>
                                `${participant.user.fullName} · ${roleLabel(participant.user.role)}`,
                            )
                            .join(" · ") ||
                            "No other participants listed"}
                        </p>
                      </div>
                      <span className="rounded-full bg-auth-green/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-auth-green">
                        {conversation.contextType}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-auth-subtle">
                      {conversation.lastMessageAt
                        ? `Last message ${formatDateTime(conversation.lastMessageAt)}`
                        : `Started ${formatDateTime(conversation.createdAt)}`}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        {meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-between text-sm text-auth-muted">
            <span>
              Page {meta.page} of {meta.totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className={pagerButtonClass}
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((current) => current + 1)}
                className={pagerButtonClass}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
