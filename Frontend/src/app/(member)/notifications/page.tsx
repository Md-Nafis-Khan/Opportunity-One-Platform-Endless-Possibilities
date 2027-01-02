"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";

import { OpenConversationButton } from "@/components/conversations/open-conversation-button";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDateTime } from "@/lib/format";
import {
  getConversationContext,
  getConversationLink,
} from "@/lib/notifications";
import { cn } from "@/lib/utils";
import type { NotificationType } from "@/Resources/Notification/API/NotificationApi";
import { NotificationServiceInstance } from "@/Resources/Notification/Services/NotificationServices";

const PAGE_SIZE = 10;

const TYPE_OPTIONS: { value: NotificationType | ""; label: string }[] = [
  { value: "", label: "All types" },
  { value: "NEW_MESSAGE", label: "New message" },
  { value: "APPLICATION_SUBMITTED", label: "Application submitted" },
  { value: "APPLICATION_STATUS_CHANGED", label: "Application status" },
  { value: "PROPOSAL_SUBMITTED", label: "Proposal submitted" },
  { value: "PROPOSAL_STATUS_CHANGED", label: "Proposal status" },
  { value: "ENGAGEMENT_CREATED", label: "Engagement created" },
  { value: "MILESTONE_UPDATED", label: "Milestone updated" },
  { value: "ENGAGEMENT_COMPLETED", label: "Engagement completed" },
  { value: "REVIEW_RECEIVED", label: "Review received" },
  { value: "SYSTEM", label: "System" },
];

const REFERENCE_LABELS: Record<string, string> = {
  APPLICATION: "application",
  PROPOSAL: "proposal",
  ENGAGEMENT: "engagement",
  CONVERSATION: "conversation",
  SYSTEM: "system",
};

const selectClass =
  "h-10 rounded-full border border-auth-green/15 bg-white px-4 text-sm font-medium text-auth-green outline-none focus:border-auth-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green";
const pagerButtonClass =
  "rounded-full border border-auth-green/15 bg-white px-4 py-1.5 text-sm font-medium text-auth-green transition hover:bg-auth-green/5 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green";

function typeLabel(type: NotificationType): string {
  return (
    TYPE_OPTIONS.find((option) => option.value === type)?.label ??
    type.replaceAll("_", " ").toLowerCase()
  );
}

export default function NotificationsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [readFilter, setReadFilter] = useState<"all" | "unread">("all");
  const [typeFilter, setTypeFilter] = useState<NotificationType | "">("");

  const listQuery = useQuery({
    queryKey: [
      "notifications",
      "list",
      {
        page,
        limit: PAGE_SIZE,
        isRead: readFilter === "unread" ? false : undefined,
        type: typeFilter || undefined,
      },
    ],
    queryFn: () =>
      NotificationServiceInstance.list({
        page,
        limit: PAGE_SIZE,
        ...(readFilter === "unread" ? { isRead: false } : {}),
        ...(typeFilter ? { type: typeFilter } : {}),
      }),
  });

  const invalidateNotifications = () =>
    queryClient.invalidateQueries({ queryKey: ["notifications"] });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => NotificationServiceInstance.markRead(id),
    onSuccess: async () => {
      await invalidateNotifications();
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error) || "Unable to mark as read."),
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => NotificationServiceInstance.markAllRead(),
    onSuccess: async (result) => {
      toast.success(
        result.updatedCount > 0
          ? `${result.updatedCount} notification${result.updatedCount === 1 ? "" : "s"} marked as read.`
          : "No unread notifications to mark.",
      );
      await invalidateNotifications();
    },
    onError: (error) =>
      toast.error(
        getApiErrorMessage(error) || "Unable to mark all as read.",
      ),
  });

  const meta = listQuery.data?.meta;
  const notifications = listQuery.data?.data ?? [];

  function handleReadFilterChange(value: "all" | "unread") {
    setReadFilter(value);
    setPage(1);
  }

  function handleTypeFilterChange(value: NotificationType | "") {
    setTypeFilter(value);
    setPage(1);
  }

  return (
    <main className="flex-1 bg-auth-paper px-6 py-10 font-body text-auth-ink lg:px-10 lg:py-14">
      <div className="mx-auto w-full max-w-[860px] space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-auth-green/10 pb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[2px] text-auth-amber">
              NOTIFICATIONS
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-auth-green lg:text-4xl">
              Notifications
            </h1>
            <p className="mt-2 text-sm text-auth-muted">
              {meta
                ? `${meta.unreadCount} unread · ${meta.total} total`
                : "Updates about your applications, proposals, engagements, and messages."}
            </p>
          </div>
          <button
            type="button"
            disabled={
              markAllReadMutation.isPending || (meta?.unreadCount ?? 0) === 0
            }
            onClick={() => markAllReadMutation.mutate()}
            className="inline-flex h-10 items-center justify-center rounded-full bg-auth-green px-5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
          >
            {markAllReadMutation.isPending ? "Marking…" : "Mark all read"}
          </button>
        </header>

        <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Notification filters">
          <div className="flex overflow-hidden rounded-full border border-auth-green/15 bg-white">
            {(
              [
                { value: "all", label: "All" },
                { value: "unread", label: "Unread" },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={readFilter === option.value}
                onClick={() => handleReadFilterChange(option.value)}
                className={cn(
                  "h-10 px-5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-auth-green",
                  readFilter === option.value
                    ? "bg-auth-green text-white"
                    : "text-auth-green hover:bg-auth-green/5",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
          <label className="sr-only" htmlFor="notification-type-filter">
            Filter by notification type
          </label>
          <select
            id="notification-type-filter"
            value={typeFilter}
            onChange={(event) =>
              handleTypeFilterChange(event.target.value as NotificationType | "")
            }
            className={selectClass}
          >
            {TYPE_OPTIONS.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {listQuery.isLoading ? (
          <p role="status" className="text-sm text-auth-muted">
            Loading notifications…
          </p>
        ) : listQuery.isError ? (
          <div
            role="alert"
            className="rounded-2xl border border-auth-danger/20 bg-auth-danger-soft p-6 text-center"
          >
            <p className="font-semibold text-auth-danger">
              We couldn&apos;t load your notifications.
            </p>
            <p className="mt-1 text-sm text-auth-muted">
              {getApiErrorMessage(listQuery.error) ||
                "Check your connection and try again."}
            </p>
            <button
              type="button"
              onClick={() => void listQuery.refetch()}
              className={cn(pagerButtonClass, "mt-4")}
            >
              Retry
            </button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="rounded-2xl border border-auth-green/10 bg-white p-8 text-center shadow-sm">
            <p className="text-sm text-auth-muted">
              {readFilter === "unread" || typeFilter
                ? "No notifications match these filters."
                : "You have no notifications yet."}
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {notifications.map((item) => {
              const context = getConversationContext(item);
              const conversationLink = getConversationLink(item);
              const isConversationNotification = Boolean(conversationLink);

              return (
                <li
                  key={item.id}
                  className={cn(
                    "rounded-2xl border bg-white p-5 shadow-sm",
                    item.isRead
                      ? "border-auth-green/10"
                      : "border-auth-amber/40",
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-auth-ink">
                        {item.title}
                        {!item.isRead && (
                          <span className="ml-2 inline-flex rounded-full bg-auth-amber px-2 py-0.5 align-middle text-[11px] font-semibold text-white">
                            New
                          </span>
                        )}
                      </p>
                      <p className="mt-1 text-sm leading-6 text-auth-muted">
                        {item.body}
                      </p>
                      <p className="mt-2 text-xs text-auth-subtle">
                        {typeLabel(item.type)}
                        {item.referenceType
                          ? ` · ${REFERENCE_LABELS[item.referenceType] ?? item.referenceType.toLowerCase()}`
                          : ""}
                        {" · "}
                        {formatDateTime(item.createdAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {conversationLink && (
                        <Link
                          href={conversationLink}
                          onClick={() => {
                            if (!item.isRead) {
                              markReadMutation.mutate(item.id);
                            }
                          }}
                          className="inline-flex h-9 items-center justify-center rounded-full bg-auth-green px-4 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
                        >
                          View conversation
                        </Link>
                      )}
                      {context && (
                        <OpenConversationButton
                          contextType={context.contextType}
                          contextId={context.contextId}
                          label="Open conversation"
                          variant="secondary"
                          onOpen={() => {
                            if (!item.isRead) {
                              markReadMutation.mutate(item.id);
                            }
                          }}
                        />
                      )}
                      {!item.isRead &&
                        !isConversationNotification &&
                        !context && (
                          <button
                            type="button"
                            disabled={markReadMutation.isPending}
                            onClick={() => markReadMutation.mutate(item.id)}
                            className="inline-flex h-9 items-center justify-center rounded-full border border-auth-green/20 bg-white px-4 text-sm font-medium text-auth-green transition hover:bg-auth-green/5 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
                          >
                            Mark read
                          </button>
                        )}
                    </div>
                  </div>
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
