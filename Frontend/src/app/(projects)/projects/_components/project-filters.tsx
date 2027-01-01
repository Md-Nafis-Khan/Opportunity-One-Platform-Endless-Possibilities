"use client";

import { useState, type FormEvent } from "react";
import { RotateCcw, Search } from "lucide-react";
import type {
  ProjectCategoryOption,
  ProjectFilters,
  ProjectPricingType,
} from "@/lib/project.types";

interface ProjectFiltersProps {
  initialFilters: ProjectFilters;
  categories: ProjectCategoryOption[];
  onApply: (filters: ProjectFilters) => void;
}

export default function ProjectFiltersPanel({
  initialFilters,
  categories,
  onApply,
}: ProjectFiltersProps) {
  const [q, setQ] = useState(initialFilters.q ?? "");
  const [pricingType, setPricingType] = useState<
    ProjectPricingType | ""
  >(initialFilters.pricingType ?? "");
  const [category, setCategory] = useState(initialFilters.category ?? "");
  const [minBudget, setMinBudget] = useState(
    initialFilters.minBudget?.toString() ?? "",
  );
  const [maxBudget, setMaxBudget] = useState(
    initialFilters.maxBudget?.toString() ?? "",
  );
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const parsedMinBudget =
      minBudget === "" ? undefined : Number(minBudget);
    const parsedMaxBudget =
      maxBudget === "" ? undefined : Number(maxBudget);

    if (
      (parsedMinBudget !== undefined &&
        (!Number.isFinite(parsedMinBudget) || parsedMinBudget < 0)) ||
      (parsedMaxBudget !== undefined &&
        (!Number.isFinite(parsedMaxBudget) || parsedMaxBudget < 0))
    ) {
      setError("Budget values must be valid non-negative numbers.");
      return;
    }

    if (
      parsedMinBudget !== undefined &&
      parsedMaxBudget !== undefined &&
      parsedMinBudget > parsedMaxBudget
    ) {
      setError("Minimum budget cannot exceed maximum budget.");
      return;
    }

    onApply({
      ...initialFilters,
      q: q.trim() || undefined,
      pricingType: pricingType || undefined,
      minBudget: parsedMinBudget,
      maxBudget: parsedMaxBudget,
      category: category || undefined,
      minBudget: minBudget === "" ? undefined : Number(minBudget),
      maxBudget: maxBudget === "" ? undefined : Number(maxBudget),
      page: 1,
      status: "OPEN",
    });
  }

  function handleReset() {
    setQ("");
    setPricingType("");
    setCategory("");
    setMinBudget("");
    setMaxBudget("");
    setError(null);

    onApply({
      page: 1,
      limit: initialFilters.limit,
      status: "OPEN",
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-white p-5 shadow-sm"
    >
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-base font-semibold text-foreground">
          Find projects
        </h2>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-primary"
        >
          <RotateCcw size={15} />
          Reset
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
        <div className="xl:col-span-2">
          <label
            htmlFor="project-search"
            className="mb-2 block text-sm font-medium text-foreground"
          >
            Search
          </label>

          <div className="flex h-11 items-center gap-2 rounded-lg border border-border px-3 focus-within:border-primary">
            <Search size={18} className="text-muted-foreground" />

            <input
              id="project-search"
              type="search"
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder="Search by project title or keyword"
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="pricing-type"
            className="mb-2 block text-sm font-medium text-foreground"
          >
            Pricing type
          </label>

          <select
            id="pricing-type"
            value={pricingType}
            onChange={(event) =>
              setPricingType(event.target.value as ProjectPricingType | "")
            }
            className="h-11 w-full rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-primary"
          >
            <option value="">All pricing types</option>
            <option value="FIXED_PRICE">Fixed price</option>
            <option value="HOURLY">Hourly</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="project-category"
            className="mb-2 block text-sm font-medium text-foreground"
          >
            Category
          </label>

          <select
            id="project-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="h-11 w-full rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-primary"
          >
            <option value="">All categories</option>
            {categories.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-foreground">
            Budget range
          </label>

          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0"
              step="0.01"
              value={minBudget}
              onChange={(event) => setMinBudget(event.target.value)}
              placeholder="Min"
              aria-label="Minimum budget"
              className="h-11 w-full min-w-0 rounded-lg border border-border px-3 text-sm outline-none focus:border-primary"
            />

            <span className="text-muted-foreground">–</span>

            <input
              type="number"
              min="0"
              step="0.01"
              value={maxBudget}
              onChange={(event) => setMaxBudget(event.target.value)}
              placeholder="Max"
              aria-label="Maximum budget"
              className="h-11 w-full min-w-0 rounded-lg border border-border px-3 text-sm outline-none focus:border-primary"
            />
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
        >
          <Search size={16} />
          Apply filters
        </button>
      </div>
    </form>
  );
}