"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import toast from "react-hot-toast";

import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import type { ConversationContextType } from "@/Resources/Conversation/API/ConversationApi";
import { ConversationServiceInstance } from "@/Resources/Conversation/Services/ConversationServices";

type Variant = "primary" | "secondary" | "small";

const variantClasses: Record<Variant, string> = {
  primary:
    "inline-flex h-10 items-center justify-center rounded-full bg-auth-green px-5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green",
  secondary:
    "inline-flex h-10 items-center justify-center rounded-full border border-auth-green/20 bg-white px-5 text-sm font-semibold text-auth-green transition hover:bg-auth-green/5 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green",
  small:
    "inline-flex items-center justify-center rounded-full px-3 py-1.5 text-xs font-semibold text-auth-green transition hover:bg-auth-green/10 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green",
};

export type OpenConversationButtonProps = {
  contextType: ConversationContextType;
  contextId: string;
  label?: string;
  pendingLabel?: string;
  variant?: Variant;
  className?: string;
  disabled?: boolean;
  onOpen?: () => void;
} & Omit<ComponentProps<"button">, "onClick" | "children" | "type">;

export function OpenConversationButton({
  contextType,
  contextId,
  label = "Message",
  pendingLabel = "Opening…",
  variant = "secondary",
  className,
  disabled,
  onOpen,
  ...props
}: OpenConversationButtonProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () =>
      ConversationServiceInstance.openConversation({ contextType, contextId }),
    onSuccess: async (conversation) => {
      await queryClient.invalidateQueries({ queryKey: ["conversations"] });
      onOpen?.();
      router.push(`/messages/${conversation.id}`);
    },
    onError: (error) => {
      const status = getApiErrorStatus(error);
      if (status === 403) {
        toast.error("You no longer have access to this conversation.");
      } else if (status === 404) {
        toast.error("That conversation context no longer exists.");
      } else {
        toast.error(
          getApiErrorMessage(error) || "Unable to open this conversation.",
        );
      }
    },
  });

  return (
    <button
      type="button"
      disabled={disabled || mutation.isPending}
      onClick={() => mutation.mutate()}
      className={cn(variantClasses[variant], className)}
      {...props}
    >
      {mutation.isPending ? pendingLabel : label}
    </button>
  );
}
