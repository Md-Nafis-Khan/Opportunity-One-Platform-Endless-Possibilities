
import Link from "next/link";
import { CalendarDays, UserRound } from "lucide-react";

import type { Project } from "@/lib/project.types";
import { SaveOpportunityButton } from "@/components/saved-opportunities/save-opportunity-button";
interface ProjectCardProps {
  project: Project;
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

function formatDate(date?: string | null): string {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not specified";
  }

  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const isHourly = project.projectType === "HOURLY";
  const isOpen = project.status === "OPEN";

  return (
    <article className="rounded-2xl border border-border bg-white p-5 transition hover:border-primary/40 hover:shadow-md sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/projects/${project.id}`}
            className="text-lg font-semibold text-foreground transition hover:text-primary"
          >
            {project.title}
          </Link>

          <p className="mt-1 text-sm text-muted-foreground">
            Posted {formatDate(project.createdAt)}
          </p>
        </div>

        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          {isHourly ? "Hourly" : "Fixed price"}
        </span>
      </div>

      <p className="mt-4 line-clamp-3 whitespace-pre-line text-sm leading-6 text-muted-foreground">
        {project.description}
      </p>

      {project.skills && project.skills.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {project.skills.map((skill) => (
            <span
              key={skill.id}
              className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground"
            >
              {skill.name}
            </span>
          ))}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-border pt-4 text-sm">
        <div className="font-semibold text-foreground">
          {formatBudget(project)}
          <span className="ml-1 font-normal text-muted-foreground">
            {isHourly ? "/ hour" : ""}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-muted-foreground">
          <CalendarDays size={15} />
          <span>Deadline: {formatDate(project.deadline)}</span>
        </div>

        <div className="ml-auto flex items-center gap-1.5 text-muted-foreground">
          <UserRound size={15} />
          <span>{project.client.fullName}</span>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
        <SaveOpportunityButton
          targetType="PROJECT"
          targetId={project.id}
          variant="small"
          disabled={!isOpen}
        />

        <Link
          href={`/projects/${project.id}`}
          className="text-sm font-semibold text-primary transition hover:underline"
        >
          View project →
        </Link>
      </div>
    </article>
  );
}
