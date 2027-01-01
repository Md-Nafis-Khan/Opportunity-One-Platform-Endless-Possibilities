
import Link from "next/link";

import type { Project } from "@/lib/project.types";

import { ProjectLifecycleActions } from "./project-lifecycle-actions";

interface EmployerProjectCardProps {
  project: Project;
}

const statusStyles: Record<Project["status"], string> = {
  DRAFT: "bg-amber-50 text-amber-700",
  OPEN: "bg-emerald-50 text-emerald-700",
  IN_PROGRESS: "bg-blue-50 text-blue-700",
  COMPLETED: "bg-gray-100 text-gray-700",
  CLOSED: "bg-red-50 text-red-700",
};

function formatDate(value?: string | null): string {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not specified";
  }

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatBudget(project: Project): string {
  const formatter = new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
  });

  const minimum =
    project.budgetMin === null
      ? "Not specified"
      : formatter.format(project.budgetMin);

  const maximum =
    project.budgetMax === null
      ? "Not specified"
      : formatter.format(project.budgetMax);

  return `${project.currency} ${minimum} – ${maximum}`;
}

export default function EmployerProjectCard({
  project,
}: EmployerProjectCardProps) {
  const canEdit =
    project.status === "DRAFT" || project.status === "OPEN";

  return (
    <article className="rounded-2xl border border-[#E5E7E1] bg-white p-5 transition hover:border-[#C8D7CD] sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[project.status]}`}
            >
              {project.status.replaceAll("_", " ")}
            </span>

            <span className="rounded-full bg-[#F1F2EF] px-3 py-1 text-xs font-medium text-[#68736C]">
              {project.projectType === "HOURLY"
                ? "Hourly"
                : "Fixed price"}
            </span>
          </div>

          <ProjectLifecycleActions
            projectId={project.id}
            status={project.status}
          />

          <h2 className="mt-4 text-lg font-semibold text-[#202923]">
            {project.title}
          </h2>

          <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#68736C]">
            {project.description}
          </p>
        </div>

        <p className="shrink-0 text-sm font-semibold text-[#174C3C]">
          {formatBudget(project)}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-[#E5E7E1] pt-4 text-xs text-[#68736C]">
        <span>Posted: {formatDate(project.createdAt)}</span>
        <span>Deadline: {formatDate(project.deadline)}</span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Link
          href={`/projects/${project.id}`}
          className="rounded-lg border border-[#DDE2DC] px-4 py-2 text-sm font-medium text-[#202923] transition hover:bg-[#F7F6F0]"
        >
          View project
        </Link>

        {canEdit && (
          <Link
            href={`/employer/projects/${project.id}/edit`}
            className="rounded-lg border border-[#DDE2DC] px-4 py-2 text-sm font-medium text-[#202923] transition hover:bg-[#F7F6F0]"
          >
            Edit
          </Link>
        )}

        <Link
          href={`/employer/projects/${project.id}/proposals`}
          className="rounded-lg bg-[#174C3C] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#10392D]"
        >
          View proposals
        </Link>
      </div>
    </article>
  );
}
