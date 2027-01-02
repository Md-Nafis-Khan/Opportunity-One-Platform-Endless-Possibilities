"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";

import { RequireAuth } from "@/components/auth/require-auth";
import { Container } from "@/components/layout/container";
import { OrganizationForm } from "@/components/organizations/organization-form";
import {
  ActionButton,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  Field,
  inputCls,
  Spinner,
  StatusBadge,
  SurfaceCard,
  VerifiedBadge,
} from "@/components/ui/opportunity-ui";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api-error";
import { formatDateTime } from "@/lib/format";
import type { CreateOrganizationPayload } from "@/Resources/Organization/API/OrganizationApi";
import { OrganizationServiceInstance } from "@/Resources/Organization/Services/OrganizationServices";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function ManageOrganizationContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const orgQuery = useQuery({
    queryKey: ["organizations", "detail", id],
    queryFn: () => OrganizationServiceInstance.getById(id),
    enabled: Boolean(id),
  });

  const verificationQuery = useQuery({
    queryKey: ["organizations", "verification", id],
    queryFn: () => OrganizationServiceInstance.getVerification(id),
    enabled: Boolean(id) && Boolean(orgQuery.data) && !orgQuery.data?.isVerified,
    retry: false,
  });

  const [addUserId, setAddUserId] = useState("");
  const [removeUserId, setRemoveUserId] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (orgQuery.isLoading) {
    return (
      <main className="flex-1 bg-auth-paper py-10">
        <Container>
          <Spinner label="Loading organization…" />
        </Container>
      </main>
    );
  }

  if (orgQuery.isError) {
    if (getApiErrorStatus(orgQuery.error) === 404) {
      return (
        <main className="flex-1 bg-auth-paper py-16">
          <Container>
            <EmptyState title="Organization not found">
              <Link
                href="/employer/organizations"
                className="font-semibold text-auth-green underline"
              >
                Back to organizations
              </Link>
            </EmptyState>
          </Container>
        </main>
      );
    }
    return (
      <main className="flex-1 bg-auth-paper py-10">
        <Container>
          <ErrorBanner
            message={
              getApiErrorMessage(orgQuery.error) ||
              "Unable to load organization."
            }
            onRetry={() => void orgQuery.refetch()}
          />
        </Container>
      </main>
    );
  }

  const org = orgQuery.data;
  if (!org) return null;

  const noVerificationRequest =
    verificationQuery.isError &&
    getApiErrorStatus(verificationQuery.error) === 404;

  const handleUpdate = async (payload: CreateOrganizationPayload) => {
    await OrganizationServiceInstance.update(org.id, payload);
    toast.success("Organization updated.");
    await orgQuery.refetch();
    await queryClient.invalidateQueries({ queryKey: ["organizations"] });
  };

  const handleRequestVerification = async () => {
    setBusy(true);
    try {
      await OrganizationServiceInstance.requestVerification(org.id);
      toast.success("Verification request submitted.");
      await verificationQuery.refetch();
    } catch (err) {
      toast.error(
        getApiErrorMessage(err) || "Unable to request verification.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleAddMember = async (e: FormEvent) => {
    e.preventDefault();
    const uid = addUserId.trim();
    if (!UUID_REGEX.test(uid)) {
      toast.error("Please enter a valid user UUID.");
      return;
    }
    setBusy(true);
    try {
      await OrganizationServiceInstance.addMember(org.id, uid);
      setAddUserId("");
      toast.success("Member added to organization.");
    } catch (err) {
      toast.error(getApiErrorMessage(err) || "Unable to add member.");
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveMember = async (e: FormEvent) => {
    e.preventDefault();
    const uid = removeUserId.trim();
    if (!UUID_REGEX.test(uid)) {
      toast.error("Please enter a valid user UUID.");
      return;
    }
    setBusy(true);
    try {
      await OrganizationServiceInstance.removeMember(org.id, uid);
      setRemoveUserId("");
      toast.success("Member removed from organization.");
    } catch (err) {
      toast.error(getApiErrorMessage(err) || "Unable to remove member.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await OrganizationServiceInstance.remove(org.id);
      toast.success("Organization deleted.");
      await queryClient.invalidateQueries({ queryKey: ["organizations"] });
      router.push("/employer/organizations");
    } catch (err) {
      toast.error(getApiErrorMessage(err) || "Unable to delete organization.");
      setBusy(false);
      setConfirmDelete(false);
    }
  };

  return (
    <main className="flex-1 bg-auth-paper py-10">
      <Container className="max-w-4xl">
        <Link
          href="/employer/organizations"
          className="inline-flex items-center gap-1.5 text-sm text-auth-muted hover:text-auth-green hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to organizations
        </Link>

        <div className="mb-6 mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow text-auth-muted">Manage organization</p>
            <h1 className="mt-1 font-display text-3xl font-bold text-auth-green">
              {org.name}
            </h1>
          </div>
          <Link
            href={`/organizations/${org.id}`}
            className="text-sm font-semibold text-auth-green underline"
          >
            View public page →
          </Link>
        </div>

        <div className="space-y-6">
          <SurfaceCard>
            <h2 className="mb-4 font-display text-lg font-semibold text-auth-green">
              Organization details
            </h2>
            <OrganizationForm
              initial={org}
              submitLabel="Save changes"
              onSubmit={handleUpdate}
            />
          </SurfaceCard>

          <SurfaceCard>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-auth-green">
                Verification status
              </h2>
              {org.isVerified && <VerifiedBadge />}
            </div>

            {org.isVerified ? (
              <p className="mt-2 text-sm text-auth-muted">
                This organization is verified. A verified badge is displayed on
                your public profile and job listings.
              </p>
            ) : verificationQuery.isLoading ? (
              <Spinner label="Checking verification status…" />
            ) : noVerificationRequest ? (
              <div className="mt-3 space-y-3">
                <p className="text-sm text-auth-muted">
                  No verification request has been submitted yet.
                </p>
                <ActionButton
                  disabled={busy}
                  onClick={handleRequestVerification}
                >
                  {busy ? "Submitting…" : "Request verification"}
                </ActionButton>
              </div>
            ) : verificationQuery.isError ? (
              <div className="mt-3">
                <ErrorBanner
                  message={
                    getApiErrorMessage(verificationQuery.error) ||
                    "Unable to check verification status."
                  }
                  onRetry={() => void verificationQuery.refetch()}
                />
              </div>
            ) : verificationQuery.data ? (
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                <StatusBadge status={verificationQuery.data.status} />
                <span className="text-auth-muted">
                  Submitted {formatDateTime(verificationQuery.data.createdAt)}
                </span>
              </div>
            ) : null}
          </SurfaceCard>

          <SurfaceCard className="space-y-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-auth-green">
                Members
              </h2>
              <p className="mt-1 text-sm text-auth-muted">
                Add or remove organization members using their user UUID.
              </p>
            </div>

            <form
              onSubmit={handleAddMember}
              className="flex flex-wrap items-end gap-3"
            >
              <div className="min-w-64 flex-1">
                <Field label="Add member by user UUID">
                  <input
                    className={inputCls}
                    value={addUserId}
                    onChange={(e) => setAddUserId(e.target.value)}
                    placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  />
                </Field>
              </div>
              <ActionButton type="submit" disabled={busy}>
                Add member
              </ActionButton>
            </form>

            <form
              onSubmit={handleRemoveMember}
              className="flex flex-wrap items-end gap-3 border-t border-auth-green/10 pt-5"
            >
              <div className="min-w-64 flex-1">
                <Field label="Remove member by user UUID">
                  <input
                    className={inputCls}
                    value={removeUserId}
                    onChange={(e) => setRemoveUserId(e.target.value)}
                    placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  />
                </Field>
              </div>
              <ActionButton type="submit" variant="danger" disabled={busy}>
                Remove member
              </ActionButton>
            </form>
          </SurfaceCard>

          <SurfaceCard className="border-auth-danger/30">
            <h2 className="font-display text-lg font-semibold text-auth-danger">
              Danger zone
            </h2>
            <p className="mt-1 text-sm text-auth-muted">
              Deleting this organization permanently removes it and cannot be
              undone.
            </p>
            <ActionButton
              variant="danger"
              className="mt-4"
              onClick={() => setConfirmDelete(true)}
            >
              Delete organization
            </ActionButton>
          </SurfaceCard>
        </div>

        <ConfirmDialog
          open={confirmDelete}
          danger
          busy={busy}
          title={`Delete ${org.name}?`}
          confirmLabel="Delete"
          message="This permanently removes the organization and its associated records. This action cannot be undone."
          onCancel={() => setConfirmDelete(false)}
          onConfirm={handleDelete}
        />
      </Container>
    </main>
  );
}

export default function ManageOrganizationPage() {
  return (
    <RequireAuth>
      <Suspense fallback={<Spinner label="Loading organization…" />}>
        <ManageOrganizationContent />
      </Suspense>
    </RequireAuth>
  );
}
