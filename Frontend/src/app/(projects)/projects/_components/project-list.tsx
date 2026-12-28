
import type { Project } from "@/lib/project.types";
import ProjectCard from "./project-card";

interface ProjectListProps {
  projects: Project[];
  loading?: boolean;
  error?: string | null;
}

export default function ProjectList({
  projects,
  loading = false,
  error = null,
}: ProjectListProps) {
  if (loading) {
    return (
      <div className="space-y-4" aria-label="Loading projects">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-2xl border border-border bg-white p-6"
          >
            <div className="h-5 w-2/5 rounded bg-muted" />
            <div className="mt-4 h-3 w-full rounded bg-muted" />
            <div className="mt-2 h-3 w-4/5 rounded bg-muted" />
            <div className="mt-6 h-4 w-1/3 rounded bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700"
      >
        {error}
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-14 text-center">
        <h3 className="text-lg font-semibold text-foreground">
          No projects found
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Try changing your search or filters to find available projects.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  );
}
