
import EmployerProjectCard from "./employer-project-card";
import type { Project } from "@/lib/project.types";

interface EmployerProjectListProps {
  projects: Project[];
  loading: boolean;
  error: string | null;
}

export default function EmployerProjectList({
  projects,
  loading,
  error,
}: EmployerProjectListProps) {
  if (loading) {
    return (
      <div className="space-y-4" aria-label="Loading projects">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-52 animate-pulse rounded-2xl border border-[#E5E7E1] bg-white"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
      >
        {error}
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#CDD6CE] bg-white px-6 py-12 text-center">
        <h3 className="text-lg font-semibold text-[#202923]">
          No projects found
        </h3>
        <p className="mt-2 text-sm text-[#68736C]">
          You have no projects matching the selected status.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {projects.map((project) => (
        <EmployerProjectCard key={project.id} project={project} />
      ))}
    </div>
  );
}
