"use client";

import { useState, type FormEvent } from "react";

import { getApiErrorMessage } from "@/lib/api-error";
import type {
  CreateOrganizationPayload,
  OrganizationItem,
} from "@/Resources/Organization/API/OrganizationApi";
import { ActionButton, Field, inputCls, NoticeBanner } from "@/components/ui/opportunity-ui";

export function OrganizationForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: OrganizationItem;
  submitLabel: string;
  onSubmit: (payload: CreateOrganizationPayload) => Promise<void>;
}) {
  const [values, setValues] = useState({
    name: initial?.name ?? "",
    description: initial?.description ?? "",
    website: initial?.website ?? "",
    logo: initial?.logo ?? "",
    industry: initial?.industry ?? "",
    location: initial?.location ?? "",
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

    if (!values.name.trim()) {
      errs.name = "Organization name is required.";
    } else if (values.name.trim().length > 150) {
      errs.name = "Name must be 150 characters or fewer.";
    }

    if (values.website.trim()) {
      try {
        const u = new URL(values.website.trim());
        if (!/^https?:$/.test(u.protocol)) throw new Error();
      } catch {
        errs.website = "Enter a valid URL starting with http:// or https://";
      }
    }

    if (values.logo.trim()) {
      try {
        const u = new URL(values.logo.trim());
        if (!/^https?:$/.test(u.protocol)) throw new Error();
      } catch {
        errs.logo = "Enter a valid logo URL starting with http:// or https://";
      }
    }

    setErrors(errs);
    setFormError(null);
    if (Object.keys(errs).length > 0) return;

    const payload: CreateOrganizationPayload = { name: values.name.trim() };
    if (values.description.trim()) payload.description = values.description.trim();
    if (values.website.trim()) payload.website = values.website.trim();
    if (values.logo.trim()) payload.logo = values.logo.trim();
    if (values.industry.trim()) payload.industry = values.industry.trim();
    if (values.location.trim()) payload.location = values.location.trim();

    setBusy(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      setFormError(
        getApiErrorMessage(err) ||
          (err instanceof Error ? err.message : "Failed to save organization."),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Field label="Organization name" required error={errors.name}>
        <input
          className={inputCls}
          value={values.name}
          onChange={set("name")}
          maxLength={150}
          placeholder="e.g. Innovate Labs"
        />
      </Field>

      <Field label="Description">
        <textarea
          className={`${inputCls} min-h-28 resize-y`}
          value={values.description}
          onChange={set("description")}
          placeholder="Tell candidates about your organization, mission, and team."
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Website" hint="https://..." error={errors.website}>
          <input
            className={inputCls}
            type="url"
            value={values.website}
            onChange={set("website")}
            placeholder="https://example.com"
          />
        </Field>

        <Field label="Logo URL" hint="Optional image URL" error={errors.logo}>
          <input
            className={inputCls}
            type="url"
            value={values.logo}
            onChange={set("logo")}
            placeholder="https://example.com/logo.png"
          />
        </Field>

        <Field label="Industry">
          <input
            className={inputCls}
            value={values.industry}
            onChange={set("industry")}
            maxLength={100}
            placeholder="e.g. Software Engineering"
          />
        </Field>

        <Field label="Location">
          <input
            className={inputCls}
            value={values.location}
            onChange={set("location")}
            maxLength={255}
            placeholder="e.g. Dhaka, Bangladesh"
          />
        </Field>
      </div>

      {formError && <NoticeBanner tone="red">{formError}</NoticeBanner>}

      <ActionButton type="submit" disabled={busy}>
        {busy ? "Saving…" : submitLabel}
      </ActionButton>
    </form>
  );
}
