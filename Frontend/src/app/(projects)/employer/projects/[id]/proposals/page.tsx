
import Link from "next/link";
import { notFound } from "next/navigation";

import { getProjectById } from "@/lib/projects-api";
import EmployerProposalList from "./_components/employer-proposal-list";

interface EmployerProjectProposalsPageProps {
  params: Promise<{ id: string }>;
}

function formatBudget(
  currency: string,
  budgetMin: number | null,
  budgetMax: number | null,
): string {
  const formatter = new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
  });

  const minimum =
    budgetMin === null
      ? "Not specified"
      : formatter.format(budgetMin);

  const maximum =
    budgetMax === null
      ? "Not specified"
      : formatter.format(budgetMax);

  return `${currency} ${minimum} – ${maximum}`;
}

export default async function EmployerProjectProposalsPage({
  params,
}: EmployerProjectProposalsPageProps) {
  const { id } = await params;

  let project: Awaited<ReturnType<typeof getProjectById>>;

  try {
    project = await getProjectById(id);
  } catch {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <header className="space-y-4">
        <Link
          href="/employer/projects"
          className="text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          ← Back to employer projects
        </Link>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Project proposals
          </h1>

          <p className="text-sm leading-6 text-muted-foreground">
            Review the proposals submitted for your project.
          </p>
        </div>
      </header>

      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-foreground">
            {project.title}
          </h2>

          <p className="text-sm leading-6 text-muted-foreground">
            {project.description}
          </p>

          <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-sm text-muted-foreground">
            <span>
              Pricing:{" "}
              {project.projectType === "HOURLY"
                ? "Hourly"
                : "Fixed price"}
            </span>

            <span>
              Budget:{" "}
              {formatBudget(
                project.currency,
                project.budgetMin,
                project.budgetMax,
              )}
            </span>

            <span>
              Status: {project.status.replaceAll("_", " ")}
            </span>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">
          Received proposals
        </h2>

        <EmployerProposalList projectId={project.id} />
      </section>
    </main>
  );
}
