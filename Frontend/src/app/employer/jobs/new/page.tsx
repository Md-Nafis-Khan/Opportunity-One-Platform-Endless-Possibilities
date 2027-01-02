"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";

import { RequireAuth } from "@/components/auth/require-auth";
import { Container } from "@/components/layout/container";
import { JobForm } from "@/components/jobs/job-form";
import { SurfaceCard } from "@/components/ui/opportunity-ui";
import type { CreateJobPayload } from "@/Resources/Job/API/JobApi";
import { JobServiceInstance } from "@/Resources/Job/Services/JobServices";

function NewJobContent() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const handleCreate = async (payload: CreateJobPayload) => {
    await JobServiceInstance.create(payload);
    await queryClient.invalidateQueries({ queryKey: ["jobs"] });
    toast.success("Job created!");
    router.push("/employer/jobs");
  };

  return (
    <main className="flex-1 bg-auth-paper py-10">
      <Container className="max-w-3xl">
        <Link
          href="/employer/jobs"
          className="inline-flex items-center gap-1.5 text-sm text-auth-muted hover:text-auth-green hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to my jobs
        </Link>

        <div className="mb-6 mt-4">
          <p className="eyebrow text-auth-muted">Employer workspace</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-auth-green">
            Post a job
          </h1>
        </div>

        <SurfaceCard>
          <JobForm submitLabel="Create job" onSubmit={handleCreate} />
        </SurfaceCard>
      </Container>
    </main>
  );
}

export default function NewJobPage() {
  return (
    <RequireAuth roles={["EMPLOYER"]}>
      <NewJobContent />
    </RequireAuth>
  );
}
