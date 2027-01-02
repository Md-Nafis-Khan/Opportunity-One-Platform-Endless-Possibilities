import Link from "next/link";
import { notFound } from "next/navigation";

import { ProjectForm } from "../../_components/project-form";
import { getProjectById } from "@/lib/projects-api";
import type { Project } from "@/lib/project.types";

export const instant = false;

interface EditProjectPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProjectPage({
  params,
}: EditProjectPageProps) {
  const { id } = await params;

  let project: Project;

  try {
    project = await getProjectById(id);
  } catch {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-4xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <Link
          href="/employer/projects"
          className="text-sm text-muted-foreground transition hover:text-foreground"
        >
          &larr; Back to my projects
        </Link>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Edit project
          </h1>
          <p className="text-sm text-muted-foreground">
            Update your project details and review its current publication
            status.
          </p>
        </div>
      </div>

      <ProjectForm mode="edit" initialProject={project} />
    </main>
  );
}