
import Link from "next/link";
import { getProjectById } from "@/lib/projects-api";
import type { Project } from "@/lib/project.types";

import ProposalForm from "./_components/proposal-form";
import { SaveOpportunityButton } from "@/components/saved-opportunities/save-opportunity-button";
interface ProjectDetailPageProps {
  params: Promise<{ id: string }>;
}

function formatDate(value?: string | null): string {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatBudget(project: Project): string {
  const formatter = new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
  });

  const minimum = project.budgetMin;
  const maximum = project.budgetMax;

  if (minimum === null && maximum === null) {
    return "Not specified";
  }

  if (minimum === null) {
    return `Up to ${project.currency} ${formatter.format(maximum!)}`;
  }

  if (maximum === null) {
    return `From ${project.currency} ${formatter.format(minimum)}`;
  }

  return `${project.currency} ${formatter.format(minimum)} – ${formatter.format(maximum)}`;
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { id } = await params;

  let project: Project;

  try {
    project = await getProjectById(id);
  } catch {
    return (
      <main className="min-h-screen bg-[#F7F6F0] px-5 py-12">
        <div className="mx-auto max-w-4xl rounded-2xl border border-[#E5E7E1] bg-white p-8">
          <h1 className="text-2xl font-semibold text-[#202923]">
            Project unavailable
          </h1>

          <p className="mt-3 text-[#68736C]">
            This project could not be loaded. It may have been removed or
            the server may be temporarily unavailable.
          </p>

          <Link
            href="/projects"
            className="mt-6 inline-flex rounded-lg bg-[#174C3C] px-5 py-3 text-sm font-medium text-white hover:bg-[#10392D]"
          >
            Back to projects
          </Link>
        </div>
      </main>
    );
  }

  const isHourly = project.projectType === "HOURLY";
  const isOpen = project.status === "OPEN";

  return (
    <main className="min-h-screen bg-[#F7F6F0] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#174C3C] hover:underline"
        >
          <span aria-hidden="true">←</span>
          Back to projects
        </Link>

        <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_320px]">
          <section className="min-w-0 rounded-2xl border border-[#E5E7E1] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#E8F0EB] px-3 py-1 text-xs font-semibold text-[#174C3C]">
                {isHourly ? "Hourly project" : "Fixed-price project"}
              </span>

              <span className="rounded-full bg-[#F1F2EF] px-3 py-1 text-xs font-medium text-[#68736C]">
                {project.status.replaceAll("_", " ")}
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-[#202923] sm:text-4xl">
              {project.title}
            </h1>

            <p className="mt-3 text-sm text-[#68736C]">
              Posted {formatDate(project.createdAt)}
            </p>

            <div className="my-8 border-t border-[#E5E7E1]" />

            <h2 className="text-xl font-semibold text-[#202923]">
              Project description
            </h2>

            <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#46534B]">
              {project.description}
            </p>

            {project.skills && project.skills.length > 0 && (
              <div className="mt-8">
                <h2 className="text-lg font-semibold text-[#202923]">
                  Required skills
                </h2>

                <div className="mt-4 flex flex-wrap gap-2">
                  {project.skills.map((skill) => (
                    <span
                      key={skill.id}
                      className="rounded-lg border border-[#E5E7E1] bg-[#F7F6F0] px-3 py-2 text-sm text-[#46534B]"
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 border-t border-[#E5E7E1] pt-6">
              <h2 className="text-lg font-semibold text-[#202923]">
                About the client
              </h2>

              <p className="mt-3 font-medium text-[#202923]">
                {project.client.fullName}
              </p>
            </div>
          </section>

          <aside className="h-fit rounded-2xl border border-[#E5E7E1] bg-white p-6">
            <h2 className="text-lg font-semibold text-[#202923]">
              Project overview
            </h2>

            <div className="mt-6 space-y-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[#68736C]">
                  {isHourly ? "Hourly rate range" : "Project budget"}
                </p>

                <p className="mt-1 text-xl font-semibold text-[#174C3C]">
                  {formatBudget(project)}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[#68736C]">
                  Pricing type
                </p>

                <p className="mt-1 text-sm font-medium text-[#202923]">
                  {isHourly ? "Hourly" : "Fixed price"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[#68736C]">
                  Application deadline
                </p>

                <p className="mt-1 text-sm font-medium text-[#202923]">
                  {formatDate(project.deadline)}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[#68736C]">
                  Posted on
                </p>

                <p className="mt-1 text-sm font-medium text-[#202923]">
                  {formatDate(project.createdAt)}
                </p>
              </div>
            </div>

            <div className="mt-6 border-t border-[#E5E7E1] pt-6">
              <SaveOpportunityButton
                targetType="PROJECT"
                targetId={project.id}
                variant="secondary"
                disabled={!isOpen}
              />
            </div>

            {isOpen && (
              <div className="mt-6 border-t border-[#E5E7E1] pt-6">
                <ProposalForm
                  projectId={project.id}
                  projectType={project.projectType}
                />
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
