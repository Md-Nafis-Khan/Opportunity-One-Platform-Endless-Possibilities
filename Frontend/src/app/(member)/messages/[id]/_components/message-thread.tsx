"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Send } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { useAuthSession } from "@/hooks/use-auth-session";
import { roleLabel } from "@/lib/account";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api-error";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ConversationServiceInstance } from "@/Resources/Conversation/Services/ConversationServices";

const MESSAGE_PAGE_SIZE = 50;
const MAX_MESSAGE_LENGTH = 5000;

const pagerButtonClass =
  "rounded-full border border-auth-green/15 bg-white px-4 py-1.5 text-sm font-medium text-auth-green transition hover:bg-auth-green/5 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green";

export default function ConversationThreadPage({
  id: conversationId,
}: {
  id: string;
}) {
  const { user } = useAuthSession();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [content, setContent] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const markedReadRef = useRef<string | null>(null);

  const conversationQuery = useQuery({
    queryKey: ["conversations", conversationId],
    queryFn: () => ConversationServiceInstance.getOne(conversationId),
    enabled: Boolean(conversationId && user),
    retry: false,
  });

  const messagesQuery = useQuery({
    queryKey: [
      "conversations",
      conversationId,
      "messages",
      { page, limit: MESSAGE_PAGE_SIZE },
    ],
    queryFn: () =>
      ConversationServiceInstance.listMessages(conversationId, {
        page,
        limit: MESSAGE_PAGE_SIZE,
      }),
    enabled: Boolean(conversationId && user),
    retry: false,
  });

  // Opening the thread marks conversation notifications read on the backend.
  useEffect(() => {
    if (!messagesQuery.data || !conversationId) return;
    if (markedReadRef.current === conversationId) return;
    markedReadRef.current = conversationId;
    void queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }, [messagesQuery.data, conversationId, queryClient]);

  const sendMutation = useMutation({
    mutationFn: (text: string) =>
      ConversationServiceInstance.sendMessage(conversationId, {
        content: text,
      }),
    onSuccess: async () => {
      setContent("");
      setFormError(null);
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["conversations", conversationId, "messages"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["conversations", conversationId],
          exact: true,
        }),
        queryClient.invalidateQueries({ queryKey: ["notifications"] }),
      ]);
    },
    onError: (error) => {
      const status = getApiErrorStatus(error);
      setFormError(
        status === 404
          ? "Conversation not found or you no longer have access."
          : getApiErrorMessage(error) || "Unable to send your message.",
      );
    },
  });

  function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendMutation.isPending) return;
    const text = content.trim();
    if (!text) {
      setFormError("Write a message first.");
      return;
    }
    if (text.length > MAX_MESSAGE_LENGTH) {
      setFormError(
        `Messages must be ${MAX_MESSAGE_LENGTH} characters or fewer.`,
      );
      return;
    }
    setFormError(null);
    sendMutation.mutate(text);
  }

  const conversationStatus =
    getApiErrorStatus(conversationQuery.error) ||
    getApiErrorStatus(messagesQuery.error);
  const conversation = conversationQuery.data;
  const messagesMeta = messagesQuery.data?.meta;
  const messages = messagesQuery.data?.data ?? [];
  const others =
    conversation?.participants.filter(
      (participant) => participant.userId !== user?.id,
    ) ?? [];

  return (
    <main className="flex-1 bg-auth-paper px-6 py-10 font-body text-auth-ink lg:px-10 lg:py-14">
      <div className="mx-auto w-full max-w-[860px] space-y-6">
        <p>
          <Link
            href="/messages"
            className="text-sm font-medium text-auth-muted underline-offset-4 hover:text-auth-green hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
          >
            ← All conversations
          </Link>
        </p>

        {conversationQuery.isLoading || messagesQuery.isLoading ? (
          <p role="status" className="text-sm text-auth-muted">
            Loading conversation…
          </p>
        ) : conversationStatus === 404 ? (
          <div
            role="alert"
            className="rounded-2xl border border-auth-green/10 bg-white p-8 text-center shadow-sm"
          >
            <h1 className="font-display text-2xl font-semibold text-auth-green">
              Conversation not found
            </h1>
            <p className="mt-2 text-sm leading-6 text-auth-muted">
              This conversation does not exist, or you no longer have access
              to it.
            </p>
            <Link
              href="/messages"
              className="mt-6 inline-flex h-10 items-center justify-center rounded-full bg-auth-green px-5 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
            >
              Back to conversations
            </Link>
          </div>
        ) : conversationQuery.isError || messagesQuery.isError ? (
          <div
            role="alert"
            className="rounded-2xl border border-auth-danger/20 bg-auth-danger-soft p-6 text-center"
          >
            <p className="font-semibold text-auth-danger">
              We couldn&apos;t load this conversation.
            </p>
            <p className="mt-1 text-sm text-auth-muted">
              {getApiErrorMessage(conversationQuery.error) ||
                getApiErrorMessage(messagesQuery.error) ||
                "Check your connection and try again."}
            </p>
            <button
              type="button"
              onClick={() => {
                void conversationQuery.refetch();
                void messagesQuery.refetch();
              }}
              className="mt-4 rounded-full bg-auth-green px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
            >
              Retry
            </button>
          </div>
        ) : conversation ? (
          <>
            <header className="rounded-2xl border border-auth-green/10 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[2px] text-auth-amber">
                    {conversation.contextType} conversation
                  </p>
                  <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-auth-green">
                    {others.map((p) => p.user.fullName).join(", ") ||
                      "Conversation"}
                  </h1>
                  <p className="mt-1 text-xs text-auth-subtle">
                    Started {formatDateTime(conversation.createdAt)}
                    {conversation.lastMessageAt
                      ? ` · Last message ${formatDateTime(conversation.lastMessageAt)}`
                      : ""}
                  </p>
                </div>
                <span className="rounded-full bg-auth-green/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-auth-green">
                  {conversation.contextType}
                </span>
              </div>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Participants">
                {conversation.participants.map((participant) => (
                  <li
                    key={participant.userId}
                    className="rounded-full bg-auth-paper px-3 py-1 text-xs font-medium text-auth-ink"
                  >
                    {participant.user.fullName} ·{" "}
                    {roleLabel(participant.user.role)}
                    {participant.userId === user?.id ? " (you)" : ""}
                  </li>
                ))}
              </ul>
            </header>

            <section
              className="rounded-2xl border border-auth-green/10 bg-white p-6 shadow-sm"
              aria-label="Messages"
            >
              {messages.length === 0 ? (
                <p className="text-sm text-auth-muted">
                  No messages yet. Say hello below.
                </p>
              ) : (
                <ul className="space-y-4">
                  {messages.map((message) => {
                    const isOwn = message.senderUserId === user?.id;
                    return (
                      <li
                        key={message.id}
                        className={cn(
                          "flex flex-col",
                          isOwn ? "items-end" : "items-start",
                        )}
                      >
                        <p className="text-xs font-medium text-auth-subtle">
                          {message.sender.fullName} ·{" "}
                          {formatDateTime(message.createdAt)}
                        </p>
                        <p
                          className={cn(
                            "mt-1 max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-6 sm:max-w-[75%]",
                            isOwn
                              ? "rounded-br-md bg-auth-green text-white"
                              : "rounded-bl-md bg-auth-paper text-auth-ink",
                          )}
                        >
                          {message.content}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}

              {messagesMeta && messagesMeta.totalPages > 1 && (
                <div className="mt-6 flex items-center justify-between border-t border-auth-green/10 pt-4 text-sm text-auth-muted">
                  <span>
                    Page {messagesMeta.page} of {messagesMeta.totalPages} ·{" "}
                    {messagesMeta.total} messages
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() =>
                        setPage((current) => Math.max(1, current - 1))
                      }
                      className={pagerButtonClass}
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={page >= messagesMeta.totalPages}
                      onClick={() => setPage((current) => current + 1)}
                      className={pagerButtonClass}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
              <form
                onSubmit={handleSend}
                className="mt-6 border-t border-auth-green/10 pt-4"
                noValidate
              >
                <label className="sr-only" htmlFor="message-content">
                  Message
                </label>
                <textarea
                  id="message-content"
                  value={content}
                  rows={3}
                  maxLength={MAX_MESSAGE_LENGTH}
                  onChange={(event) => setContent(event.target.value)}
                  placeholder="Write your message…"
                  className="w-full rounded-xl border border-auth-green/15 bg-white px-3 py-2 text-sm text-auth-ink outline-none focus:border-auth-green"
                />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-auth-subtle">
                    {content.trim().length} / {MAX_MESSAGE_LENGTH}
                  </p>
                  {formError && (
                    <p role="alert" className="text-sm text-auth-danger">
                      {formError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={sendMutation.isPending}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-auth-green px-5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {sendMutation.isPending ? "Sending…" : "Send message"}
                  </button>
                </div>
              </form>
            </section>
          </>
        ) : null}
      </div>
    </main>
  );
}
