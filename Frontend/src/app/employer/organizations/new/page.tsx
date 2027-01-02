"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";

import { RequireAuth } from "@/components/auth/require-auth";
import { Container } from "@/components/layout/container";
import { OrganizationForm } from "@/components/organizations/organization-form";
import {
  ConfirmDialog,
  NoticeBanner,
  SurfaceCard,
} from "@/components/ui/opportunity-ui";
import { updateStoredUser } from "@/helpers/authHelper";
import { useAuthSession } from "@/hooks/use-auth-session";
import { getApiErrorMessage } from "@/lib/api-error";
import type { CreateOrganizationPayload } from "@/Resources/Organization/API/OrganizationApi";
import { OrganizationServiceInstance } from "@/Resources/Organization/Services/OrganizationServices";

function NewOrganizationContent() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuthSession();

  const [pendingPayload, setPendingPayload] =
    useState<CreateOrganizationPayload | null>(null);
  const [busy, setBusy] = useState(false);

  const willUpgradeRole = user?.role === "JOB_SEEKER";

  const createOrg = async (payload: CreateOrganizationPayload) => {
    const created = await OrganizationServiceInstance.create(payload);
    if (willUpgradeRole) {
      updateStoredUser({ role: "EMPLOYER" });
    }
    await queryClient.invalidateQueries({ queryKey: ["organizations"] });
    toast.success("Organization created!");
    router.push(`/employer/organizations/${created.id}`);
  };

  const handleFormSubmit = async (payload: CreateOrganizationPayload) => {
    if (willUpgradeRole) {
      setPendingPayload(payload);
      return;
    }
    await createOrg(payload);
  };

  const confirmCreate = async () => {
    if (!pendingPayload) return;
    setBusy(true);
    try {
      await createOrg(pendingPayload);
    } catch (err) {
      toast.error(
        getApiErrorMessage(err) || "Unable to create organization.",
      );
      setPendingPayload(null);
      setBusy(false);
    }
  };

  return (
    <main className="flex-1 bg-auth-paper py-10">
      <Container className="max-w-3xl">
        <Link
          href="/employer/organizations"
          className="inline-flex items-center gap-1.5 text-sm text-auth-muted hover:text-auth-green hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to organizations
        </Link>

        <div className="mb-6 mt-4">
          <p className="eyebrow text-auth-muted">Employer workspace</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-auth-green">
            Create organization
          </h1>
        </div>

        {willUpgradeRole && (
          <div className="mb-5">
            <NoticeBanner tone="amber">
              Creating an organization upgrades your account role to{" "}
              <strong>EMPLOYER</strong>. Job-seeker actions (such as applying to
              jobs and submitting proposals) will no longer be available.
            </NoticeBanner>
          </div>
        )}

        <SurfaceCard>
          <OrganizationForm
            submitLabel="Create organization"
            onSubmit={handleFormSubmit}
          />
        </SurfaceCard>

        <ConfirmDialog
          open={Boolean(pendingPayload)}
          busy={busy}
          title="Upgrade role to Employer?"
          confirmLabel="Create organization"
          message="Creating this organization will permanently upgrade your account to EMPLOYER, and job-seeker actions will no longer be available."
          onCancel={() => setPendingPayload(null)}
          onConfirm={confirmCreate}
        />
      </Container>
    </main>
  );
}

export default function NewOrganizationPage() {
  return (
    <RequireAuth>
      <NewOrganizationContent />
    </RequireAuth>
  );
}
