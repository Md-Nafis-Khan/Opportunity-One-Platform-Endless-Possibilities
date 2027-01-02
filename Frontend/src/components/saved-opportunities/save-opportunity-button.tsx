"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, BookmarkCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import toast from "react-hot-toast";

import { useAuthSession } from "@/hooks/use-auth-session";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import type { SavedTargetType } from "@/Resources/SavedOpportunity/API/SavedOpportunityApi";
import { SavedOpportunityServiceInstance } from "@/Resources/SavedOpportunity/Services/SavedOpportunityServices";

type Variant = "primary" | "secondary" | "small";

const variantClasses: Record<Variant, string> = {
  primary:
    "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-auth-green px-5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green",
  secondary:
    "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-auth-green/20 bg-white px-5 text-sm font-semibold text-auth-green transition hover:bg-auth-green/5 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green",
  small:
    "inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-auth-green transition hover:bg-auth-green/10 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green",
};

export type SaveOpportunityButtonProps = {
  targetType: SavedTargetType;
  targetId: string;
  savedId?: string | null;
  variant?: Variant;
  className?: string;
  disabled?: boolean;
  onSaved?: () => void;
  onRemoved?: () => void;
} & Omit<ComponentProps<"button">, "onClick" | "children" | "type">;

export function SaveOpportunityButton({
  targetType,
  targetId,
  savedId: savedIdProp,
  variant = "secondary",
  className,
  disabled = false,
  onSaved,
  onRemoved,
  ...props
}: SaveOpportunityButtonProps) {
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const { user, isReady } = useAuthSession();

  const lookupQuery = useQuery({
    queryKey: ["saved-opportunities", "targets", { limit: 100 }],
    queryFn: () =>
      SavedOpportunityServiceInstance.list({ page: 1, limit: 100 }),
    enabled: isReady && Boolean(user) && savedIdProp === undefined,
  });

  const invalidateSaved = () =>
    queryClient.invalidateQueries({
      queryKey: ["saved-opportunities"],
    });

  const createMutation = useMutation({
    mutationFn: () =>
      SavedOpportunityServiceInstance.create({ targetType, targetId }),
    onSuccess: async () => {
      toast.success("Saved to your opportunities.");
      onSaved?.();
      await invalidateSaved();
    },
    onError: async (error) => {
      const status = getApiErrorStatus(error);

      if (status === 409) {
        toast.success("Already saved.");
        onSaved?.();
        await invalidateSaved();
        return;
      }

      toast.error(
        status === 404
          ? "This opportunity is no longer available to save."
          : getApiErrorMessage(error) || "Unable to save this opportunity.",
      );
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => SavedOpportunityServiceInstance.remove(id),
    onSuccess: async () => {
      toast.success("Removed from saved opportunities.");
      onRemoved?.();
      await invalidateSaved();
    },
    onError: async (error) => {
      const status = getApiErrorStatus(error);

      if (status === 404) {
        toast.success("Removed from saved opportunities.");
        onRemoved?.();
        await invalidateSaved();
        return;
      }

      toast.error(
        getApiErrorMessage(error) ||
          "Unable to remove this saved opportunity.",
      );
    },
  });

  const classes = cn(variantClasses[variant], className);

  // Avoid showing a login link while the stored session is being restored.
  if (!isReady) {
    return (
      <button
        type="button"
        disabled
        className={classes}
        aria-label="Loading authentication"
      >
        <Bookmark className="size-4" aria-hidden="true" />
        Save
      </button>
    );
  }

  // A disabled opportunity must not redirect to login or allow saving.
  if (!user) {
    if (disabled) {
      return (
        <button
          type="button"
          disabled
          className={classes}
          {...props}
        >
          <Bookmark className="size-4" aria-hidden="true" />
          Save
        </button>
      );
    }

    const next = encodeURIComponent(pathname ?? "/saved-opportunities");

    return (
      <Link href={`/login?next=${next}`} className={classes}>
        <Bookmark className="size-4" aria-hidden="true" />
        Save
      </Link>
    );
  }

  const lookedUpSavedId =
    lookupQuery.data?.data.find(
      (item) =>
        item.targetType === targetType && item.targetId === targetId,
    )?.id ?? null;

  const savedId =
    savedIdProp === undefined ? lookedUpSavedId : savedIdProp;

  const isSaved = Boolean(savedId);

  const isPending =
    createMutation.isPending ||
    removeMutation.isPending ||
    (savedIdProp === undefined && lookupQuery.isLoading);

  function handleClick() {
    if (
      disabled ||
      createMutation.isPending ||
      removeMutation.isPending
    ) {
      return;
    }

    if (isSaved && savedId) {
      removeMutation.mutate(savedId);
    } else {
      createMutation.mutate();
    }
  }

  return (
    <button
      type="button"
      disabled={disabled || isPending}
      aria-pressed={isSaved}
      onClick={handleClick}
      className={classes}
      {...props}
    >
      {isSaved ? (
        <BookmarkCheck className="size-4" aria-hidden="true" />
      ) : (
        <Bookmark className="size-4" aria-hidden="true" />
      )}

      {createMutation.isPending
        ? "Saving…"
        : removeMutation.isPending
          ? "Removing…"
          : isSaved
            ? "Saved"
            : "Save"}
    </button>
  );
}