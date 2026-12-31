"use client";

import { useEffect, useState } from "react";

import ProjectFiltersPanel from "./_components/project-filters";
import ProjectList from "./_components/project-list";
import ProjectPagination from "./_components/project-pagination";

import { getProjects } from "@/lib/projects-api";
import type {
  PaginatedProjects,
  ProjectFilters,
} from "@/lib/project.types";

const initialFilters: ProjectFilters = {
  page: 1,
  limit: 10,
  status: "OPEN",
};

export default function ProjectsPage() {
  const [filters, setFilters] = useState<ProjectFilters>(initialFilters);
  const [result, setResult] = useState<PaginatedProjects>({
    data: [],
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadProjects() {
      setLoading(true);
      setError(null);

      try {
        const response = await getProjects(filters);

        if (active) {
          setResult(response);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load projects. Please try again.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadProjects();

    return () => {
      active = false;
    };
  }, [filters]);

  function handlePageChange(page: number) {
    setFilters((current) => ({
      ...current,
      page,
    }));
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Explore projects
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Discover available projects and find opportunities that match your
          skills.
        </p>
      </header>

      <div className="space-y-6">
        <ProjectFiltersPanel
          initialFilters={filters}
          onApply={setFilters}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-foreground">
            Available projects
          </h2>

          {!loading && !error && (
            <p className="text-sm text-muted-foreground">
              {result.total} {result.total === 1 ? "project" : "projects"} found
            </p>
          )}
        </div>

        <ProjectList
          projects={result.data}
          loading={loading}
          error={error}
        />

        {!loading && !error && result.totalPages > 1 && (
          <ProjectPagination
            page={result.page}
            totalPages={result.totalPages}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </main>
  );
}