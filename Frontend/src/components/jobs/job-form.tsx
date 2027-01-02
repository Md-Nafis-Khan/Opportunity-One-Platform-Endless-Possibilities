"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";

import { getApiErrorMessage } from "@/lib/api-error";
import type {
  CreateJobPayload,
  JobItem,
  JobType,
  SalaryPeriod,
  WorkMode,
} from "@/Resources/Job/API/JobApi";
import { OrganizationServiceInstance } from "@/Resources/Organization/Services/OrganizationServices";
import {
  ActionButton,
  Field,
  inputCls,
  JOB_TYPE_OPTIONS,
  NoticeBanner,
  SALARY_PERIOD_OPTIONS,
  Spinner,
  toDateInput,
  WORK_MODE_OPTIONS,
} from "@/components/ui/opportunity-ui";

export function JobForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: JobItem;
  submitLabel: string;
  onSubmit: (payload: CreateJobPayload) => Promise<void>;
}) {
  const orgsQuery = useQuery({
    queryKey: ["organizations", "employer-select"],
    queryFn: () => OrganizationServiceInstance.list({ page: 1, limit: 100 }),
  });

  const orgs = orgsQuery.data?.data ?? [];

  const [values, setValues] = useState({
    organizationId: initial?.organizationId ?? "",
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    jobType: (initial?.jobType ?? "FULL_TIME") as JobType,
    workMode: (initial?.workMode ?? "ON_SITE") as WorkMode,
    location: initial?.location ?? "",
    salaryMin:
      initial?.salaryMin !== null && initial?.salaryMin !== undefined
        ? String(initial.salaryMin)
        : "",
    salaryMax:
      initial?.salaryMax !== null && initial?.salaryMax !== undefined
        ? String(initial.salaryMax)
        : "",
    currency: initial?.currency ?? "BDT",
    salaryPeriod: (initial?.salaryPeriod ?? "MONTH") as SalaryPeriod,
    deadline: toDateInput(initial?.deadline),
    status: (initial?.status === "DRAFT" ? "DRAFT" : "OPEN") as "DRAFT" | "OPEN",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set =
    (key: keyof typeof values) =>
    (e: { target: { value: string } }) =>
      setValues((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};

    const orgId =
      values.organizationId || (orgs.length === 1 ? orgs[0].id : "");
    if (!initial && !orgId) errs.organizationId = "Select an organization.";
    if (!values.title.trim()) errs.title = "Job title is required.";
    else if (values.title.trim().length > 180)
      errs.title = "Title must be 180 characters or fewer.";

    if (values.description.trim().length < 10)
      errs.description = "Description must be at least 10 characters.";
    if (!values.location.trim()) errs.location = "Location is required.";

    const min =
      values.salaryMin.trim() === "" ? undefined : Number(values.salaryMin);
    const max =
      values.salaryMax.trim() === "" ? undefined : Number(values.salaryMax);
    if (min !== undefined && (Number.isNaN(min) || min < 0))
      errs.salaryMin = "Enter a valid non-negative number.";
    if (max !== undefined && (Number.isNaN(max) || max < 0))
      errs.salaryMax = "Enter a valid non-negative number.";
    if (min !== undefined && max !== undefined && min > max)
      errs.salaryMax = "Maximum salary must be greater than or equal to minimum.";

    if (values.currency && !/^[A-Za-z]{3}$/.test(values.currency.trim())) {
      errs.currency = "Use a 3-letter currency code (e.g. BDT, USD).";
    }

    if (values.deadline) {
      const deadlineDate = new Date(`${values.deadline}T23:59:59.000Z`);
      if (deadlineDate.getTime() <= Date.now()) {
        errs.deadline = "Deadline must be in the future.";
      }
    }

    setErrors(errs);
    setFormError(null);
    if (Object.keys(errs).length > 0) return;

    const payload: CreateJobPayload = {
      organizationId: orgId || initial?.organizationId || "",
      title: values.title.trim(),
      description: values.description.trim(),
      jobType: values.jobType,
      workMode: values.workMode,
      location: values.location.trim(),
      currency: values.currency.trim().toUpperCase() || "BDT",
      salaryPeriod: values.salaryPeriod,
      ...(min !== undefined ? { salaryMin: min } : {}),
      ...(max !== undefined ? { salaryMax: max } : {}),
      ...(values.deadline
        ? { deadline: new Date(`${values.deadline}T23:59:59.000Z`).toISOString() }
        : {}),
      ...(!initial ? { status: values.status } : {}),
    };

    setBusy(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      setFormError(
        getApiErrorMessage(err) ||
          (err instanceof Error ? err.message : "Failed to save job."),
      );
    } finally {
      setBusy(false);
    }
  };

  if (orgsQuery.isLoading && !initial) return <Spinner label="Loading organizations…" />;

  if (!initial && orgs.length === 0) {
    return (
      <NoticeBanner tone="amber">
        You need an organization before posting a job.{" "}
        <Link
          href="/employer/organizations/new"
          className="font-semibold underline"
        >
          Create an organization
        </Link>
        .
      </NoticeBanner>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Field
        label="Organization"
        required
        hint={initial ? "Cannot change after creation" : "Select an organization you own"}
        error={errors.organizationId}
      >
        <select
          className={inputCls}
          value={values.organizationId}
          onChange={set("organizationId")}
          disabled={Boolean(initial)}
        >
          <option value="">Select organization…</option>
          {orgs.map((org) => (
            <option key={org.id} value={org.id}>
              {org.name}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Job title" required error={errors.title}>
        <input
          className={inputCls}
          value={values.title}
          onChange={set("title")}
          maxLength={180}
          placeholder="e.g. Full-stack Developer"
        />
      </Field>

      <Field
        label="Description"
        required
        hint="Minimum 10 characters"
        error={errors.description}
      >
        <textarea
          className={`${inputCls} min-h-40 resize-y`}
          value={values.description}
          onChange={set("description")}
          placeholder="Describe responsibilities, qualifications, and tech stack."
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Job type" required>
          <select
            className={inputCls}
            value={values.jobType}
            onChange={set("jobType")}
          >
            {JOB_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Work mode" required>
          <select
            className={inputCls}
            value={values.workMode}
            onChange={set("workMode")}
          >
            {WORK_MODE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Location" required error={errors.location}>
          <input
            className={inputCls}
            value={values.location}
            onChange={set("location")}
            placeholder="e.g. Banani, Dhaka or Remote"
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Salary min" error={errors.salaryMin}>
          <input
            className={inputCls}
            inputMode="numeric"
            value={values.salaryMin}
            onChange={set("salaryMin")}
            placeholder="50000"
          />
        </Field>

        <Field label="Salary max" error={errors.salaryMax}>
          <input
            className={inputCls}
            inputMode="numeric"
            value={values.salaryMax}
            onChange={set("salaryMax")}
            placeholder="80000"
          />
        </Field>

        <Field label="Currency" error={errors.currency}>
          <input
            className={inputCls}
            maxLength={3}
            value={values.currency}
            onChange={set("currency")}
            placeholder="BDT"
          />
        </Field>

        <Field label="Salary period">
          <select
            className={inputCls}
            value={values.salaryPeriod}
            onChange={set("salaryPeriod")}
          >
            {SALARY_PERIOD_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Application deadline"
          hint="Optional future date"
          error={errors.deadline}
        >
          <input
            className={inputCls}
            type="date"
            value={values.deadline}
            onChange={set("deadline")}
          />
        </Field>

        {!initial && (
          <Field label="Initial status">
            <select
              className={inputCls}
              value={values.status}
              onChange={set("status")}
            >
              <option value="DRAFT">Draft (publish later)</option>
              <option value="OPEN">Open (publish immediately)</option>
            </select>
          </Field>
        )}
      </div>

      {formError && <NoticeBanner tone="red">{formError}</NoticeBanner>}

      <ActionButton type="submit" disabled={busy}>
        {busy ? "Saving…" : submitLabel}
      </ActionButton>
    </form>
  );
}
