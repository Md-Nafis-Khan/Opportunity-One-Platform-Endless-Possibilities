
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import type { Project } from "@/lib/project.types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5001/api";

interface ProjectFormProps {
  mode: "create" | "edit";
  initialProject?: Project;
}

interface ProjectFormData {
  title: string;
  description: string;
  projectType: "FIXED_PRICE" | "HOURLY";
  budgetMin: string;
  budgetMax: string;
  currency: string;
  deadline: string;
  status: Project["status"];
}

function getInitialFormData(project?: Project): ProjectFormData {
  return {
    title: project?.title ?? "",
    description: project?.description ?? "",
    projectType: project?.projectType ?? "FIXED_PRICE",
    budgetMin: String(project?.budgetMin ?? ""),
    budgetMax: String(project?.budgetMax ?? ""),
    currency: project?.currency ?? "BDT",
    deadline: project?.deadline ? project.deadline.slice(0, 10) : "",
    status: project?.status ?? "DRAFT",
  };
}

async function getErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  const data = await response.json().catch(() => null);

  const message = Array.isArray(data?.message)
    ? data.message.join(", ")
    : data?.message;

  return message ?? fallback;
}

export function ProjectForm({
  mode,
  initialProject,
}: ProjectFormProps) {
  const router = useRouter();

  const [formData, setFormData] = useState<ProjectFormData>(
    () => getInitialFormData(initialProject),
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isEditing = mode === "edit";
  const initialProjectId = initialProject?.id;
  const initialProjectStatus = initialProject?.status;

  const canChoosePublicationStatus =
    !isEditing || initialProjectStatus === "DRAFT";

  function updateField<K extends keyof ProjectFormData>(
    field: K,
    value: ProjectFormData[K],
  ) {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const title = formData.title.trim();
    const description = formData.description.trim();

    const budgetMin =
      formData.budgetMin.trim() === ""
        ? null
        : Number(formData.budgetMin);

    const budgetMax =
      formData.budgetMax.trim() === ""
        ? null
        : Number(formData.budgetMax);

    if (!title || !description) {
      setError("Please provide a project title and description.");
      return;
    }

    if (title.length < 5 || title.length > 200) {
      setError("The project title must contain 5 to 200 characters.");
      return;
    }

    if (description.length < 20) {
      setError(
        "The project description must contain at least 20 characters.",
      );
      return;
    }

    if (
      (budgetMin !== null &&
        (!Number.isFinite(budgetMin) || budgetMin < 0)) ||
      (budgetMax !== null &&
        (!Number.isFinite(budgetMax) || budgetMax < 0))
    ) {
      setError("Please enter valid non-negative budget amounts.");
      return;
    }

    if (
      budgetMin !== null &&
      budgetMax !== null &&
      budgetMin > budgetMax
    ) {
      setError("The minimum budget cannot exceed the maximum budget.");
      return;
    }

    if (!/^[A-Z]{3}$/.test(formData.currency)) {
      setError("Please select a valid three-letter currency code.");
      return;
    }

    if (formData.deadline) {
      const deadlineDate = new Date(`${formData.deadline}T00:00:00`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (
        Number.isNaN(deadlineDate.getTime()) ||
        deadlineDate < today
      ) {
        setError("The project deadline cannot be in the past.");
        return;
      }
    }

    if (isEditing && !initialProjectId) {
      setError("The project ID is missing. Unable to update this project.");
      return;
    }

    const payload = {
      title,
      description,
      projectType: formData.projectType,
      budgetMin,
      budgetMax,
      currency: formData.currency,
      deadline: formData.deadline || null,
    };

    setLoading(true);

    try {
      const url = isEditing
        ? `${API_BASE_URL}/projects/${initialProjectId}`
        : `${API_BASE_URL}/projects`;

      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        credentials: "include",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(
            response,
            `Unable to ${isEditing ? "update" : "create"} project (${response.status}).`,
          ),
        );
      }

      const savedProject = await response.json().catch(() => null);

      const projectId = isEditing
        ? initialProjectId
        : savedProject?.id;

      if (!projectId) {
        throw new Error(
          "The project was saved, but the server did not return its ID.",
        );
      }

      const shouldPublish =
        canChoosePublicationStatus &&
        formData.status === "OPEN" &&
        (!isEditing || initialProjectStatus === "DRAFT");

      if (shouldPublish) {
        const publishResponse = await fetch(
          `${API_BASE_URL}/projects/${projectId}/publish`,
          {
            method: "PATCH",
            credentials: "include",
            headers: {
              Accept: "application/json",
            },
          },
        );

        if (!publishResponse.ok) {
          throw new Error(
            await getErrorMessage(
              publishResponse,
              "Project details were saved, but publication failed. The project remains a draft.",
            ),
          );
        }
      }

      router.push("/employer/projects");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <section className="space-y-6 rounded-2xl border border-border bg-card p-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Project information
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Provide the essential details about your project.
          </p>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="title"
            className="block text-sm font-medium text-foreground"
          >
            Project title
          </label>

          <input
            id="title"
            type="text"
            required
            minLength={5}
            maxLength={200}
            value={formData.title}
            onChange={(event) =>
              updateField("title", event.target.value)
            }
            placeholder="e.g. Build a responsive business website"
            className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none transition focus:border-primary"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="description"
            className="block text-sm font-medium text-foreground"
          >
            Project description
          </label>

          <textarea
            id="description"
            required
            minLength={20}
            rows={7}
            value={formData.description}
            onChange={(event) =>
              updateField("description", event.target.value)
            }
            placeholder="Describe the project requirements, expected deliverables, and relevant details..."
            className="w-full resize-y rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none transition focus:border-primary"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="projectType"
            className="block text-sm font-medium text-foreground"
          >
            Pricing type
          </label>

          <select
            id="projectType"
            value={formData.projectType}
            onChange={(event) =>
              updateField(
                "projectType",
                event.target.value as ProjectFormData["projectType"],
              )
            }
            className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none transition focus:border-primary"
          >
            <option value="FIXED_PRICE">Fixed price</option>
            <option value="HOURLY">Hourly rate</option>
          </select>
        </div>
      </section>

      <section className="space-y-6 rounded-2xl border border-border bg-card p-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Budget and schedule
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Specify your budget range and expected completion date.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="budgetMin"
              className="block text-sm font-medium text-foreground"
            >
              Minimum budget
            </label>

            <input
              id="budgetMin"
              type="number"
              min="0"
              step="0.01"
              value={formData.budgetMin}
              onChange={(event) =>
                updateField("budgetMin", event.target.value)
              }
              placeholder="Optional"
              className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none transition focus:border-primary"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="budgetMax"
              className="block text-sm font-medium text-foreground"
            >
              Maximum budget
            </label>

            <input
              id="budgetMax"
              type="number"
              min="0"
              step="0.01"
              value={formData.budgetMax}
              onChange={(event) =>
                updateField("budgetMax", event.target.value)
              }
              placeholder="Optional"
              className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none transition focus:border-primary"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="currency"
            className="block text-sm font-medium text-foreground"
          >
            Currency
          </label>

          <select
            id="currency"
            value={formData.currency}
            onChange={(event) =>
              updateField("currency", event.target.value)
            }
            className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none transition focus:border-primary"
          >
            <option value="BDT">BDT - Bangladeshi Taka</option>
            <option value="USD">USD - US Dollar</option>
          </select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="deadline"
            className="block text-sm font-medium text-foreground"
          >
            Project deadline
          </label>

          <input
            id="deadline"
            type="date"
            value={formData.deadline}
            onChange={(event) =>
              updateField("deadline", event.target.value)
            }
            className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none transition focus:border-primary"
          />
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-border bg-card p-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Publication status
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Save a new project as a draft or publish it for freelancers.
          </p>
        </div>

        {canChoosePublicationStatus ? (
          <select
            id="status"
            value={formData.status}
            onChange={(event) =>
              updateField(
                "status",
                event.target.value as ProjectFormData["status"],
              )
            }
            className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none transition focus:border-primary"
          >
            <option value="DRAFT">Draft</option>
            <option value="OPEN">Open - publish project</option>
          </select>
        ) : (
          <div className="rounded-lg border border-border bg-muted/40 px-4 py-3">
            <p className="text-sm font-medium text-foreground">
              Current status: {initialProjectStatus?.replaceAll("_", " ")}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              The publication status cannot be changed from this form.
            </p>
          </div>
        )}

        {isEditing && initialProjectStatus === "OPEN" && (
          <p className="text-sm text-muted-foreground">
            This project is already published. Saving changes will keep it open.
          </p>
        )}
      </section>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <button
          type="button"
          disabled={loading}
          onClick={() => router.push("/employer/projects")}
          className="rounded-lg border border-border px-6 py-3 text-sm font-medium transition hover:bg-muted disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading
            ? isEditing
              ? "Saving changes..."
              : "Creating project..."
            : isEditing
              ? "Save changes"
              : "Create project"}
        </button>
      </div>
    </form>
  );
}
