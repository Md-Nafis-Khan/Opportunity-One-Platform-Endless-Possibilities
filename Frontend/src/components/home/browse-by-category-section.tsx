import Link from "next/link";

import {
  HomeArrowIcon,
  HomeCloudIcon,
  HomeCodeIcon,
  HomeDatabaseIcon,
  HomeDesignIcon,
  HomeMobileIcon,
  HomeTagIcon,
  HomeTerminalIcon,
} from "@/components/home/home-icons";
import type { BrowseCategory } from "@/lib/home-stats";

function CategoryIcon({
  categoryKey,
  className,
}: {
  categoryKey: string;
  className?: string;
}) {
  const value = categoryKey.toLowerCase();

  if (value.includes("cloud")) return <HomeCloudIcon className={className} />;
  if (
    value.includes("devops") ||
    value.includes("qa") ||
    value.includes("test") ||
    value.includes("infra") ||
    value.includes("security")
  ) {
    return <HomeTerminalIcon className={className} />;
  }
  if (value.includes("data")) return <HomeDatabaseIcon className={className} />;
  if (
    value.includes("design") ||
    value.includes("ui") ||
    value.includes("ux") ||
    value.includes("figma")
  ) {
    return <HomeDesignIcon className={className} />;
  }
  if (
    value.includes("mobile") ||
    value.includes("ios") ||
    value.includes("android")
  ) {
    return <HomeMobileIcon className={className} />;
  }
  if (
    value.includes("code") ||
    value.includes("front") ||
    value.includes("back") ||
    value.includes("full") ||
    value.includes("web")
  ) {
    return <HomeCodeIcon className={className} />;
  }

  return <HomeTagIcon className={className} />;
}

function CategoryTile({ category }: { category: BrowseCategory }) {
  const countLabel = category.count === 1 ? "open job" : "open jobs";

  return (
    <Link
      href={`/projects?category=${encodeURIComponent(category.key)}`}
      className="group flex min-h-[148px] flex-col justify-between rounded-[6px] border border-white/[0.16] bg-white/[0.04] p-5 transition-colors duration-200 hover:border-white/25 hover:bg-white/[0.09] focus-visible:border-white/25 focus-visible:bg-white/[0.09] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-amber motion-reduce:transition-none"
    >
      <div className="flex items-start justify-between gap-3">
        <CategoryIcon
          categoryKey={category.key}
          className="size-5 text-white/65 transition-colors duration-200 group-hover:text-auth-amber group-focus-visible:text-auth-amber motion-reduce:transition-none"
        />
        <HomeArrowIcon className="size-3.5 text-white/45 transition-[transform,color] duration-200 group-hover:translate-x-0.5 group-hover:text-auth-amber group-focus-visible:translate-x-0.5 group-focus-visible:text-auth-amber motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-focus-visible:translate-x-0" />
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="font-display text-[22px] font-semibold leading-tight tracking-[-0.015em] text-auth-amber transition-colors duration-200 group-hover:text-auth-amber group-focus-visible:text-auth-amber motion-reduce:transition-none">
          {category.label}
        </h3>
        <p className="flex items-baseline gap-2 font-auth-body">
          <span className="font-display text-[30px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-white">
            {category.count}
          </span>
          <span className="text-[12px] leading-4 text-white/60">
            {countLabel}
          </span>
        </p>
      </div>
    </Link>
  );
}

type BrowseByCategorySectionProps = {
  categories: BrowseCategory[] | null;
};

export function BrowseByCategorySection({
  categories,
}: BrowseByCategorySectionProps) {
  return (
    <section
      aria-labelledby="browse-by-category-heading"
      className="w-full bg-auth-green font-auth-body text-white"
    >
      <div className="mx-auto w-full max-w-[1180px] px-6 py-12 sm:px-10 sm:py-14 lg:py-16 xl:px-0">
        <div className="mb-7 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-10 bg-auth-amber" />
              <p className="text-[11px] font-normal uppercase leading-4 tracking-[0.18em] text-white/70">
                Explore by skill
              </p>
            </div>
            <h2
              id="browse-by-category-heading"
              className="font-display text-[34px] font-semibold leading-tight tracking-[-0.02em] text-white sm:text-[42px] lg:text-[46px]"
            >
              Browse by category
            </h2>
            <p className="text-[14px] leading-6 text-white/70">
              Open jobs grouped by the skills they need.
            </p>
          </div>

          <Link
            href="/projects"
            className="inline-flex w-fit items-center gap-2 pb-1 text-[14px] font-semibold leading-[22px] text-white underline decoration-white/35 decoration-1 underline-offset-[6px] transition-colors hover:decoration-auth-amber focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-auth-amber"
          >
            Browse all briefs
            <HomeArrowIcon className="size-3.5 text-auth-amber" />
          </Link>
        </div>

        {categories === null ? (
          <div role="status" className="border-y border-white/[0.15] py-9">
            <p className="font-display text-[22px] font-semibold leading-tight tracking-[-0.01em] text-white">
              Categories are unavailable right now.
            </p>
            <p className="mt-2 font-auth-body text-[14px] leading-6 text-white/70">
              Please try again later.
            </p>
          </div>
        ) : categories.length === 0 ? (
          <div role="status" className="border-y border-white/[0.15] py-9">
            <p className="font-display text-[22px] font-semibold leading-tight tracking-[-0.01em] text-white">
              No skill categories yet.
            </p>
            <p className="mt-2 font-auth-body text-[14px] leading-6 text-white/70">
              Check back once briefs have been tagged.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <CategoryTile key={category.key} category={category} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
