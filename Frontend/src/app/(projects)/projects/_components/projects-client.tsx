"use client";

import { useEffect, useState } from "react";
import ProjectFiltersPanel from "./project-filters";
import ProjectList from "./project-list";
import ProjectPagination from "./project-pagination";

import { getProjects } from "@/lib/projects-api";
import type {
  PaginatedProjects,
  ProjectCategoryOption,
  ProjectFilters as ProjectFiltersType,
} from "@/lib/project.types";

interface ProjectsClientProps {
  initialCategories: ProjectCategoryOption[];
  initialCategory?: string;
}

export default function ProjectsClient({
  initialCategories,
  initialCategory,
}: ProjectsClientProps) {
  const [filters, setFilters] = useState<ProjectFiltersType>({
    page: 1,
    limit: 10,
    status: "OPEN",
    ...(initialCategory ? { category: initialCategory } : {}),
  });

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

    async function load() {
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

    void load();

    return () => {
      active = false;
    };
  }, [filters]);

  function handleApplyFilters(nextFilters: ProjectFiltersType) {
    setFilters(nextFilters);
  }

  function handlePageChange(nextPage: number) {
    setFilters((current) => ({
      ...current,
      page: nextPage,
    }));
  }

  return (
    <main className="min-h-screen bg-background">
      <section className="border-b border-border bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            Opportunity Marketplace
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Explore projects
          </h1>

          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
            Discover freelance opportunities, find projects that match
            your skills, and turn your expertise into meaningful work.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <ProjectFiltersPanel
          initialFilters={filters}
          categories={initialCategories}
          onApply={handleApplyFilters}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              Available projects
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {loading
                ? "Loading projects..."
                : `${result.total} projects available`}
            </p>
          </div>
        </div>

        <ProjectList
          projects={result.data}
          loading={loading}
          error={error}
        />

        {!loading && !error && (
          <ProjectPagination
            page={result.page}
            totalPages={result.totalPages}
            onPageChange={handlePageChange}
          />
        )}
      </section>
    </main>
  );
}
