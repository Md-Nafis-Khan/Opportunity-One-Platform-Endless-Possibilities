
import Link from "next/link";

import { ProjectForm } from "../_components/project-form";

export default function NewProjectPage() {
  return (
    <main className="mx-auto w-full max-w-4xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <Link
          href="/employer/projects"
          className="text-sm text-muted-foreground transition hover:text-foreground"
        >
          ← Back to projects
        </Link>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Create a project
          </h1>
          <p className="text-muted-foreground">
            Provide the project details and publish it when you are ready.
          </p>
        </div>
      </div>

      <ProjectForm mode="create" />
    </main>
  );
}
