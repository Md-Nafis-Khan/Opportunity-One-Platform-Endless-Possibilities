
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import EmployerProjectList from "./_components/employer-project-list";
import type { Project, ProjectStatus } from "@/lib/project.types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5001/api";

const PAGE_LIMIT = 100;

type CurrentUserResponse = {
  id?: string;
  user?: {
    id?: string;
  };
};

type StatusFilter = "ALL" | ProjectStatus;

type ProjectsResponse = {
  data: Project[];
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

const statusOptions: { label: string; value: StatusFilter }[] = [
  { label: "All projects", value: "ALL" },
  { label: "Draft", value: "DRAFT" },
  { label: "Open", value: "OPEN" },
  { label: "In progress", value: "IN_PROGRESS" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Closed", value: "CLOSED" },
];

export default function EmployerProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadProjects() {
      setLoading(true);
      setError(null);

      try {
        const userResponse = await fetch(`${API_BASE_URL}/auth/me`, {
          method: "GET",
          headers: { Accept: "application/json" },
          credentials: "include",
          cache: "no-store",
        });

        if (!userResponse.ok) {
          throw new Error(
            userResponse.status === 401
              ? "Please sign in to view your projects."
              : "Unable to retrieve your account information.",
          );
        }

        const user =
          (await userResponse.json()) as CurrentUserResponse;

        const currentUserId = user.id ?? user.user?.id;

        if (!currentUserId) {
          throw new Error(
            "The authenticated user ID could not be retrieved.",
          );
        }

        const allProjects: Project[] = [];
        let page = 1;
        let totalPages = 1;

        do {
          const response = await fetch(
            `${API_BASE_URL}/projects?page=${page}&limit=${PAGE_LIMIT}`,
            {
              method: "GET",
              headers: { Accept: "application/json" },
              credentials: "include",
              cache: "no-store",
            },
          );

          if (!response.ok) {
            throw new Error("Unable to load projects.");
          }

          const result =
            (await response.json()) as ProjectsResponse;

          if (!Array.isArray(result.data)) {
            throw new Error("The projects response has an invalid format.");
          }

          allProjects.push(...result.data);

          totalPages = result.meta?.totalPages ?? (
            result.data.length === PAGE_LIMIT ? page + 1 : page
          );

          page += 1;
        } while (page <= totalPages);

        const ownProjects = allProjects.filter(
          (project) => project.client.id === currentUserId,
        );

        if (!cancelled) {
          setProjects(ownProjects);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading projects.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadProjects();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredProjects = useMemo(() => {
    if (statusFilter === "ALL") return projects;

    return projects.filter(
      (project) => project.status === statusFilter,
    );
  }, [projects, statusFilter]);

  const projectCounts = useMemo(
    () => ({
      total: projects.length,
      draft: projects.filter((project) => project.status === "DRAFT").length,
      open: projects.filter((project) => project.status === "OPEN").length,
      inProgress: projects.filter(
        (project) => project.status === "IN_PROGRESS",
      ).length,
      completed: projects.filter(
        (project) => project.status === "COMPLETED",
      ).length,
      closed: projects.filter(
        (project) => project.status === "CLOSED",
      ).length,
    }),
    [projects],
  );

  const countItems = [
    { label: "Total projects", value: projectCounts.total },
    { label: "Draft", value: projectCounts.draft },
    { label: "Open", value: projectCounts.open },
    { label: "In progress", value: projectCounts.inProgress },
    { label: "Completed", value: projectCounts.completed },
    { label: "Closed", value: projectCounts.closed },
  ];

  return (
    <main className="min-h-screen bg-[#F7F6F0]">
      <header className="border-b border-[#E5E7E1] bg-white">
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#174C3C]">
                Employer workspace
              </p>

              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#202923]">
                My projects
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-[#68736C]">
                Manage your projects, track their progress, and review
                proposals from talented professionals.
              </p>
            </div>

            <Link
              href="/employer/projects/new"
              className="inline-flex items-center justify-center rounded-xl bg-[#174C3C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#10392D]"
            >
              + Create project
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {countItems.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[#E5E7E1] bg-white p-4"
            >
              <p className="text-xs font-medium text-[#68736C]">
                {item.label}
              </p>
              <p className="mt-2 text-2xl font-semibold text-[#202923]">
                {item.value}
              </p>
            </div>
          ))}
        </section>

        <section className="mt-8">
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-[#202923]">
                Your projects
              </h2>

              <p className="mt-1 text-sm text-[#68736C]">
                {loading
                  ? "Loading your projects..."
                  : `${filteredProjects.length} projects found`}
              </p>
            </div>

            <div>
              <label
                htmlFor="projectStatus"
                className="mb-2 block text-xs font-medium text-[#68736C]"
              >
                Filter by status
              </label>

              <select
                id="projectStatus"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StatusFilter)
                }
                className="min-w-44 rounded-lg border border-[#DDE2DC] bg-white px-4 py-2.5 text-sm text-[#202923] outline-none focus:border-[#174C3C]"
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <EmployerProjectList
            projects={filteredProjects}
            loading={loading}
            error={error}
          />
        </section>
      </div>
    </main>
  );
}
