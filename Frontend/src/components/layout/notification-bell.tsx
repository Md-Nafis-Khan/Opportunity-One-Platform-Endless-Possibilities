"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import toast from "react-hot-toast";

import { OpenConversationButton } from "@/components/conversations/open-conversation-button";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDateTime } from "@/lib/format";
import {
  getConversationContext,
  getConversationLink,
} from "@/lib/notifications";
import { cn } from "@/lib/utils";
import type { NotificationItem } from "@/Resources/Notification/API/NotificationApi";
import { NotificationServiceInstance } from "@/Resources/Notification/Services/NotificationServices";

const RECENT_LIMIT = 8;

type NotificationBellProps = {
  unreadCount: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  className?: string;
  idPrefix: string;
};

export function NotificationBell({
  unreadCount,
  open,
  onOpenChange,
  className,
  idPrefix,
}: NotificationBellProps) {
  const queryClient = useQueryClient();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const recentQuery = useQuery({
    queryKey: [
      "notifications",
      "list",
      { page: 1, limit: RECENT_LIMIT, isRead: undefined, type: undefined },
    ],
    queryFn: () =>
      NotificationServiceInstance.list({ page: 1, limit: RECENT_LIMIT }),
    enabled: open,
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

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        onOpenChange(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      onOpenChange(false);
      buttonRef.current?.focus();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onOpenChange]);

  function markRead(item: NotificationItem) {
    if (!item.isRead) {
      markReadMutation.mutate(item.id);
    }
  }

  const notifications = recentQuery.data?.data ?? [];
  const panelId = `${idPrefix}-notifications-panel`;
  const buttonLabel =
    unreadCount > 0
      ? `Notifications, ${unreadCount} unread`
      : "Notifications";

  return (
    <div ref={wrapperRef} className={cn("relative", className)}>
      <button
        ref={buttonRef}
        type="button"
        aria-label={buttonLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => onOpenChange(!open)}
        className="relative flex size-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-md transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-amber"
      >
        <Bell className="size-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-0.5 -top-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-nav-amber px-1 py-0.5 text-[11px] font-semibold leading-4 text-nav-green ring-2 ring-nav-green"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 top-[calc(100%+10px)] z-50 w-[380px] max-w-[calc(100vw-48px)] rounded-2xl border border-[#12241c14] bg-white text-auth-ink shadow-[0_18px_50px_-12px_rgba(9,28,21,0.45)]"
        >
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div>
              <p className="text-sm font-semibold leading-5 text-auth-green">
                Notifications
              </p>
              <p className="text-xs leading-4 text-auth-muted">
                {unreadCount > 0
                  ? `${unreadCount} unread`
                  : "You're all caught up"}
              </p>
            </div>
            <button
              type="button"
              disabled={markAllReadMutation.isPending || unreadCount === 0}
              onClick={() => markAllReadMutation.mutate()}
              className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-auth-green/20 bg-white px-3 text-xs font-semibold text-auth-green transition hover:bg-auth-green/5 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
            >
              {markAllReadMutation.isPending ? "Marking…" : "Mark all read"}
            </button>
          </div>

          <div className="h-px bg-[#12241c14]" />

          {recentQuery.isLoading ? (
            <p role="status" className="px-4 py-6 text-sm text-auth-muted">
              Loading notifications…
            </p>
          ) : recentQuery.isError ? (
            <div className="px-4 py-6 text-center">
              <p className="text-sm font-medium text-auth-danger">
                We couldn&apos;t load your notifications.
              </p>
              <p className="mt-1 text-sm text-auth-muted">
                {getApiErrorMessage(recentQuery.error) ||
                  "Check your connection and try again."}
              </p>
              <button
                type="button"
                onClick={() => void recentQuery.refetch()}
                className="mt-3 inline-flex h-9 items-center justify-center rounded-full bg-auth-green px-4 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
              >
                Retry
              </button>
            </div>
          ) : notifications.length === 0 ? (
            <p className="px-4 py-6 text-sm text-auth-muted">
              You have no notifications yet.
            </p>
          ) : (
            <ul className="max-h-[420px] divide-y divide-[#12241c14] overflow-y-auto">
              {notifications.map((item) => {
                const context = getConversationContext(item);
                const conversationLink = getConversationLink(item);

                return (
                  <li key={item.id} className="flex items-start gap-2 px-4 py-3">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-1.5 size-2 shrink-0 rounded-full",
                        item.isRead ? "bg-transparent" : "bg-auth-amber",
                      )}
                    />
                    <div className="min-w-0 flex-1">
                      {conversationLink ? (
                        <Link
                          href={conversationLink}
                          onClick={() => markRead(item)}
                          className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
                        >
                          <NotificationText item={item} />
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            markRead(item);
                            onOpenChange(false);
                          }}
                          className="block w-full rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
                        >
                          <NotificationText item={item} />
                        </button>
                      )}
                    </div>
                    {context && (
                      <OpenConversationButton
                        contextType={context.contextType}
                        contextId={context.contextId}
                        label="Open"
                        variant="small"
                        className="shrink-0"
                        onOpen={() => markRead(item)}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <div className="h-px bg-[#12241c14]" />
          <Link
            href="/notifications"
            className="flex items-center justify-center rounded-b-2xl px-4 py-3 text-sm font-semibold text-auth-green transition-colors hover:bg-[#f6f7f3] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-auth-green"
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
}

function NotificationText({ item }: { item: NotificationItem }) {
  return (
    <>
      <span className="block truncate text-sm font-semibold leading-5 text-auth-ink">
        {item.title}
      </span>
      <span className="mt-0.5 line-clamp-2 block text-sm leading-5 text-auth-muted">
        {item.body}
      </span>
      <span className="mt-1 block text-xs leading-4 text-auth-subtle">
        {formatDateTime(item.createdAt)}
      </span>
    </>
  );
}
