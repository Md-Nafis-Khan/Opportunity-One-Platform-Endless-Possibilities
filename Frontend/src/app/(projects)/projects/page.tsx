import ProjectsClient from "./_components/projects-client";

import { getProjectCategories } from "@/lib/projects-api";

export const instant = false;

type ProjectsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const [params, categories] = await Promise.all([
    searchParams,
    getProjectCategories(),
  ]);

  const raw = Array.isArray(params.category)
    ? params.category[0]
    : params.category;
  const requested = raw?.trim().toLowerCase();
  const initialCategory = categories.some((item) => item.key === requested)
    ? requested
    : undefined;

  return (
    <ProjectsClient
      key={initialCategory ?? "all"}
      initialCategories={categories}
      initialCategory={initialCategory}
    />
  );
}
