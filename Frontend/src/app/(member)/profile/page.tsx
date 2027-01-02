"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import toast from "react-hot-toast";

import { useAuthSession } from "@/hooks/use-auth-session";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api-error";
import { formatDateRange } from "@/lib/format";
import {
  ProfileServiceInstance,
} from "@/Resources/Profile/Services/ProfileServices";
import type {
  CreateEducationPayload,
  CreateExperiencePayload,
  CreatePortfolioItemPayload,
  Education,
  Experience,
  PortfolioItem,
  ProfessionalProfile,
  UpdateEducationPayload,
  UpdateExperiencePayload,
  UpdatePortfolioItemPayload,
} from "@/Resources/Profile/API/ProfileApi";

const sectionClass =
  "rounded-2xl border border-auth-green/10 bg-white p-6 shadow-sm";
const inputClass =
  "mt-1.5 w-full rounded-xl border border-auth-green/15 bg-white px-3 py-2 text-sm text-auth-ink outline-none focus:border-auth-green";
const labelClass = "block text-sm font-medium text-auth-ink";
const primaryButtonClass =
  "inline-flex h-10 items-center justify-center rounded-full bg-auth-green px-5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green";
const secondaryButtonClass =
  "inline-flex h-9 items-center justify-center rounded-full border border-auth-green/20 bg-white px-4 text-sm font-medium text-auth-green transition hover:bg-auth-green/5 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green";
const dangerButtonClass =
  "inline-flex h-9 items-center justify-center rounded-full px-4 text-sm font-medium text-auth-danger transition hover:bg-auth-danger-soft disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-danger";

function optional(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

function nullable(value: string): string | null {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function isValidOptionalUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className={labelClass}>
      {label}
      {children}
      {hint && (
        <span className="mt-1 block text-xs font-normal text-auth-subtle">
          {hint}
        </span>
      )}
    </label>
  );
}

function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-sm text-auth-danger">
      {message}
    </p>
  );
}

function validateProfileForm(values: {
  headline: string;
  location: string;
  resumeUrl: string;
}): string | null {
  if (values.headline.trim().length > 200)
    return "Headline must be 200 characters or fewer.";
  if (values.location.trim().length > 150)
    return "Location must be 150 characters or fewer.";
  if (!isValidOptionalUrl(values.resumeUrl))
    return "Resume URL must be a valid http or https URL.";
  if (values.resumeUrl.trim().length > 500)
    return "Resume URL must be 500 characters or fewer.";
  return null;
}

function ProfileForm({
  initial,
}: {
  initial: ProfessionalProfile | null;
}) {
  const queryClient = useQueryClient();
  const [headline, setHeadline] = useState(initial?.headline ?? "");
  const [bio, setBio] = useState(initial?.bio ?? "");
  const [location, setLocation] = useState(initial?.location ?? "");
  const [resumeUrl, setResumeUrl] = useState(initial?.resumeUrl ?? "");
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      const payload = {
        headline: optional(headline),
        bio: optional(bio),
        location: optional(location),
        resumeUrl: optional(resumeUrl),
      };
      return initial
        ? ProfileServiceInstance.updateMyProfile(payload)
        : ProfileServiceInstance.createProfile(payload);
    },
    onSuccess: async () => {
      toast.success(
        initial ? "Profile updated." : "Profile created.",
      );
      setError(null);
      await queryClient.invalidateQueries({ queryKey: ["profile", "me"] });
    },
    onError: (mutationError) => {
      setError(
        getApiErrorMessage(mutationError) || "Unable to save your profile.",
      );
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mutation.isPending) return;
    const validationError = validateProfileForm({
      headline,
      location,
      resumeUrl,
    });
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    mutation.mutate();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Field label="Headline">
        <input
          type="text"
          value={headline}
          maxLength={200}
          onChange={(event) => setHeadline(event.target.value)}
          className={inputClass}
          placeholder="e.g. Frontend developer focused on accessible products"
        />
      </Field>
      <Field label="Bio">
        <textarea
          value={bio}
          rows={5}
          onChange={(event) => setBio(event.target.value)}
          className={inputClass}
          placeholder="Tell people about your background and strengths."
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Location">
          <input
            type="text"
            value={location}
            maxLength={150}
            onChange={(event) => setLocation(event.target.value)}
            className={inputClass}
            placeholder="City, country"
          />
        </Field>
        <Field label="Resume URL">
          <input
            type="url"
            value={resumeUrl}
            maxLength={500}
            onChange={(event) => setResumeUrl(event.target.value)}
            className={inputClass}
            placeholder="https://…"
          />
        </Field>
      </div>
      <FormError message={error} />
      <button
        type="submit"
        disabled={mutation.isPending}
        className={primaryButtonClass}
      >
        {mutation.isPending
          ? "Saving…"
          : initial
            ? "Save profile"
            : "Create profile"}
      </button>
    </form>
  );
}

type ExperienceFormValues = {
  organization: string;
  jobTitle: string;
  employmentType: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
};

const emptyExperience: ExperienceFormValues = {
  organization: "",
  jobTitle: "",
  employmentType: "",
  location: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
  description: "",
};

function validateExperience(values: ExperienceFormValues): string | null {
  if (values.organization.trim().length < 1)
    return "Organization is required.";
  if (values.organization.trim().length > 150)
    return "Organization must be 150 characters or fewer.";
  if (values.jobTitle.trim().length < 1) return "Job title is required.";
  if (values.jobTitle.trim().length > 150)
    return "Job title must be 150 characters or fewer.";
  if (values.employmentType.trim().length > 50)
    return "Employment type must be 50 characters or fewer.";
  if (values.location.trim().length > 150)
    return "Location must be 150 characters or fewer.";
  if (!values.startDate) return "Start date is required.";
  if (!values.isCurrent && values.endDate && values.endDate < values.startDate)
    return "End date cannot be earlier than start date.";
  return null;
}

function ExperienceSection() {
  const queryClient = useQueryClient();
  const [values, setValues] = useState<ExperienceFormValues>(emptyExperience);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ["profile", "experiences"],
    queryFn: () => ProfileServiceInstance.getExperiences(),
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["profile", "experiences"] });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const validationError = validateExperience(values);
      if (validationError) throw new Error(validationError);
      if (editingId) {
        const payload: UpdateExperiencePayload = {
          organization: values.organization.trim(),
          jobTitle: values.jobTitle.trim(),
          employmentType: nullable(values.employmentType),
          location: nullable(values.location),
          startDate: values.startDate,
          endDate: values.isCurrent ? null : nullable(values.endDate),
          isCurrent: values.isCurrent,
          description: nullable(values.description),
        };
        return ProfileServiceInstance.updateExperience(editingId, payload);
      }
      const payload: CreateExperiencePayload = {
        organization: values.organization.trim(),
        jobTitle: values.jobTitle.trim(),
        employmentType: optional(values.employmentType),
        location: optional(values.location),
        startDate: values.startDate,
        endDate: values.isCurrent ? undefined : optional(values.endDate),
        isCurrent: values.isCurrent,
        description: optional(values.description),
      };
      return ProfileServiceInstance.createExperience(payload);
    },
    onSuccess: async () => {
      toast.success(editingId ? "Experience updated." : "Experience added.");
      setValues(emptyExperience);
      setEditingId(null);
      setError(null);
      await invalidate();
    },
    onError: (mutationError) =>
      setError(
        mutationError instanceof Error && mutationError.message
          ? getApiErrorMessage(mutationError) || mutationError.message
          : "Unable to save experience.",
      ),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => ProfileServiceInstance.deleteExperience(id),
    onSuccess: async () => {
      toast.success("Experience deleted.");
      setConfirmDeleteId(null);
      if (editingId) {
        setEditingId(null);
        setValues(emptyExperience);
      }
      await invalidate();
    },
    onError: (mutationError) =>
      toast.error(
        getApiErrorMessage(mutationError) || "Unable to delete experience.",
      ),
  });

  function startEdit(item: Experience) {
    setError(null);
    setEditingId(item.id);
    setValues({
      organization: item.organization,
      jobTitle: item.jobTitle,
      employmentType: item.employmentType ?? "",
      location: item.location ?? "",
      startDate: item.startDate?.slice(0, 10) ?? "",
      endDate: item.endDate?.slice(0, 10) ?? "",
      isCurrent: item.isCurrent,
      description: item.description ?? "",
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateExperience(values);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    saveMutation.mutate();
  }

  return (
    <section className={sectionClass} aria-label="Experience">
      <h2 className="font-display text-xl font-semibold text-auth-green">
        Experience
      </h2>
      {query.isLoading ? (
        <p className="mt-4 text-sm text-auth-muted">Loading experience…</p>
      ) : query.isError ? (
        <p role="alert" className="mt-4 text-sm text-auth-danger">
          {getApiErrorMessage(query.error) ||
            "We couldn't load your experience."}
        </p>
      ) : (query.data?.length ?? 0) === 0 ? (
        <p className="mt-4 text-sm text-auth-muted">No experience added yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-auth-green/10">
          {query.data?.map((item) => (
            <li key={item.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-auth-ink">
                  {item.jobTitle} · {item.organization}
                </p>
                <p className="mt-0.5 text-xs text-auth-subtle">
                  {formatDateRange(item.startDate, item.endDate, item.isCurrent)}
                  {item.location ? ` · ${item.location}` : ""}
                </p>
                {item.description && (
                  <p className="mt-1 text-sm text-auth-muted">{item.description}</p>
                )}
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  className={secondaryButtonClass}
                >
                  Edit
                </button>
                {confirmDeleteId === item.id ? (
                  <>
                    <button
                      type="button"
                      disabled={deleteMutation.isPending}
                      onClick={() => deleteMutation.mutate(item.id)}
                      className={dangerButtonClass}
                    >
                      Confirm delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className={secondaryButtonClass}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(item.id)}
                    className={dangerButtonClass}
                  >
                    Delete
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4 border-t border-auth-green/10 pt-6" noValidate>
        <h3 className="text-sm font-semibold text-auth-ink">
          {editingId ? "Edit experience" : "Add experience"}
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Organization *">
            <input type="text" value={values.organization} maxLength={150} onChange={(e) => setValues({ ...values, organization: e.target.value })} className={inputClass} required />
          </Field>
          <Field label="Job title *">
            <input type="text" value={values.jobTitle} maxLength={150} onChange={(e) => setValues({ ...values, jobTitle: e.target.value })} className={inputClass} required />
          </Field>
          <Field label="Employment type">
            <input type="text" value={values.employmentType} maxLength={50} onChange={(e) => setValues({ ...values, employmentType: e.target.value })} className={inputClass} placeholder="Full-time, Contract…" />
          </Field>
          <Field label="Location">
            <input type="text" value={values.location} maxLength={150} onChange={(e) => setValues({ ...values, location: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Start date *">
            <input type="date" value={values.startDate} onChange={(e) => setValues({ ...values, startDate: e.target.value })} className={inputClass} required />
          </Field>
          <Field label="End date">
            <input type="date" value={values.endDate} disabled={values.isCurrent} onChange={(e) => setValues({ ...values, endDate: e.target.value })} className={inputClass} />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm text-auth-ink">
          <input type="checkbox" checked={values.isCurrent} onChange={(e) => setValues({ ...values, isCurrent: e.target.checked })} className="size-4 accent-auth-green" />
          I currently work in this role
        </label>
        <Field label="Description">
          <textarea value={values.description} rows={3} onChange={(e) => setValues({ ...values, description: e.target.value })} className={inputClass} />
        </Field>
        <FormError message={error} />
        <div className="flex gap-2">
          <button type="submit" disabled={saveMutation.isPending} className={primaryButtonClass}>
            {saveMutation.isPending ? "Saving…" : editingId ? "Save experience" : "Add experience"}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setValues(emptyExperience); setError(null); }} className={secondaryButtonClass}>
              Cancel edit
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

type EducationFormValues = {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
  grade: string;
  description: string;
};

const emptyEducation: EducationFormValues = {
  institution: "",
  degree: "",
  fieldOfStudy: "",
  startDate: "",
  endDate: "",
  grade: "",
  description: "",
};

function validateEducation(values: EducationFormValues): string | null {
  if (!values.institution.trim()) return "Institution is required.";
  if (values.institution.trim().length > 200)
    return "Institution must be 200 characters or fewer.";
  if (!values.degree.trim()) return "Degree is required.";
  if (values.degree.trim().length > 150)
    return "Degree must be 150 characters or fewer.";
  if (values.fieldOfStudy.trim().length > 150)
    return "Field of study must be 150 characters or fewer.";
  if (values.grade.trim().length > 50)
    return "Grade must be 50 characters or fewer.";
  if (values.startDate && values.endDate && values.endDate < values.startDate)
    return "End date cannot be earlier than start date.";
  return null;
}

function EducationSection() {
  const queryClient = useQueryClient();
  const [values, setValues] = useState<EducationFormValues>(emptyEducation);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ["profile", "educations"],
    queryFn: () => ProfileServiceInstance.getEducations(),
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["profile", "educations"] });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const validationError = validateEducation(values);
      if (validationError) throw new Error(validationError);
      if (editingId) {
        const payload: UpdateEducationPayload = {
          institution: values.institution.trim(),
          degree: values.degree.trim(),
          fieldOfStudy: nullable(values.fieldOfStudy),
          startDate: nullable(values.startDate),
          endDate: nullable(values.endDate),
          grade: nullable(values.grade),
          description: nullable(values.description),
        };
        return ProfileServiceInstance.updateEducation(editingId, payload);
      }
      const payload: CreateEducationPayload = {
        institution: values.institution.trim(),
        degree: values.degree.trim(),
        fieldOfStudy: optional(values.fieldOfStudy),
        startDate: optional(values.startDate),
        endDate: optional(values.endDate),
        grade: optional(values.grade),
        description: optional(values.description),
      };
      return ProfileServiceInstance.createEducation(payload);
    },
    onSuccess: async () => {
      toast.success(editingId ? "Education updated." : "Education added.");
      setValues(emptyEducation);
      setEditingId(null);
      setError(null);
      await invalidate();
    },
    onError: (mutationError) =>
      setError(
        mutationError instanceof Error && mutationError.message
          ? getApiErrorMessage(mutationError) || mutationError.message
          : "Unable to save education.",
      ),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => ProfileServiceInstance.deleteEducation(id),
    onSuccess: async () => {
      toast.success("Education deleted.");
      setConfirmDeleteId(null);
      if (editingId) {
        setEditingId(null);
        setValues(emptyEducation);
      }
      await invalidate();
    },
    onError: (mutationError) =>
      toast.error(
        getApiErrorMessage(mutationError) || "Unable to delete education.",
      ),
  });

  function startEdit(item: Education) {
    setError(null);
    setEditingId(item.id);
    setValues({
      institution: item.institution,
      degree: item.degree,
      fieldOfStudy: item.fieldOfStudy ?? "",
      startDate: item.startDate?.slice(0, 10) ?? "",
      endDate: item.endDate?.slice(0, 10) ?? "",
      grade: item.grade ?? "",
      description: item.description ?? "",
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateEducation(values);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    saveMutation.mutate();
  }

  return (
    <section className={sectionClass} aria-label="Education">
      <h2 className="font-display text-xl font-semibold text-auth-green">
        Education
      </h2>
      {query.isLoading ? (
        <p className="mt-4 text-sm text-auth-muted">Loading education…</p>
      ) : query.isError ? (
        <p role="alert" className="mt-4 text-sm text-auth-danger">
          {getApiErrorMessage(query.error) ||
            "We couldn't load your education."}
        </p>
      ) : (query.data?.length ?? 0) === 0 ? (
        <p className="mt-4 text-sm text-auth-muted">No education added yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-auth-green/10">
          {query.data?.map((item) => (
            <li key={item.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-auth-ink">
                  {item.degree}
                  {item.fieldOfStudy ? ` · ${item.fieldOfStudy}` : ""} —{" "}
                  {item.institution}
                </p>
                <p className="mt-0.5 text-xs text-auth-subtle">
                  {formatDateRange(item.startDate, item.endDate)}
                  {item.grade ? ` · ${item.grade}` : ""}
                </p>
                {item.description && (
                  <p className="mt-1 text-sm text-auth-muted">{item.description}</p>
                )}
              </div>
              <div className="flex shrink-0 gap-1">
                <button type="button" onClick={() => startEdit(item)} className={secondaryButtonClass}>
                  Edit
                </button>
                {confirmDeleteId === item.id ? (
                  <>
                    <button type="button" disabled={deleteMutation.isPending} onClick={() => deleteMutation.mutate(item.id)} className={dangerButtonClass}>
                      Confirm delete
                    </button>
                    <button type="button" onClick={() => setConfirmDeleteId(null)} className={secondaryButtonClass}>
                      Cancel
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => setConfirmDeleteId(item.id)} className={dangerButtonClass}>
                    Delete
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4 border-t border-auth-green/10 pt-6" noValidate>
        <h3 className="text-sm font-semibold text-auth-ink">
          {editingId ? "Edit education" : "Add education"}
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Institution *">
            <input type="text" value={values.institution} maxLength={200} onChange={(e) => setValues({ ...values, institution: e.target.value })} className={inputClass} required />
          </Field>
          <Field label="Degree *">
            <input type="text" value={values.degree} maxLength={150} onChange={(e) => setValues({ ...values, degree: e.target.value })} className={inputClass} required />
          </Field>
          <Field label="Field of study">
            <input type="text" value={values.fieldOfStudy} maxLength={150} onChange={(e) => setValues({ ...values, fieldOfStudy: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Grade">
            <input type="text" value={values.grade} maxLength={50} onChange={(e) => setValues({ ...values, grade: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Start date">
            <input type="date" value={values.startDate} onChange={(e) => setValues({ ...values, startDate: e.target.value })} className={inputClass} />
          </Field>
          <Field label="End date">
            <input type="date" value={values.endDate} onChange={(e) => setValues({ ...values, endDate: e.target.value })} className={inputClass} />
          </Field>
        </div>
        <Field label="Description">
          <textarea value={values.description} rows={3} onChange={(e) => setValues({ ...values, description: e.target.value })} className={inputClass} />
        </Field>
        <FormError message={error} />
        <div className="flex gap-2">
          <button type="submit" disabled={saveMutation.isPending} className={primaryButtonClass}>
            {saveMutation.isPending ? "Saving…" : editingId ? "Save education" : "Add education"}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setValues(emptyEducation); setError(null); }} className={secondaryButtonClass}>
              Cancel edit
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

type PortfolioFormValues = {
  title: string;
  description: string;
  projectUrl: string;
  repositoryUrl: string;
  technologies: string;
};

const emptyPortfolio: PortfolioFormValues = {
  title: "",
  description: "",
  projectUrl: "",
  repositoryUrl: "",
  technologies: "",
};

function parseTechnologies(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function validatePortfolio(values: PortfolioFormValues): string | null {
  if (!values.title.trim()) return "Title is required.";
  if (values.title.trim().length > 200)
    return "Title must be 200 characters or fewer.";
  if (!isValidOptionalUrl(values.projectUrl))
    return "Project URL must be a valid http or https URL.";
  if (!isValidOptionalUrl(values.repositoryUrl))
    return "Repository URL must be a valid http or https URL.";
  if (values.projectUrl.trim().length > 500 || values.repositoryUrl.trim().length > 500)
    return "URLs must be 500 characters or fewer.";
  const technologies = parseTechnologies(values.technologies);
  if (technologies.length > 30) return "Add at most 30 technologies.";
  if (technologies.some((item) => item.length > 50))
    return "Each technology must be 50 characters or fewer.";
  return null;
}

function PortfolioSection() {
  const queryClient = useQueryClient();
  const [values, setValues] = useState<PortfolioFormValues>(emptyPortfolio);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ["profile", "portfolio"],
    queryFn: () => ProfileServiceInstance.getPortfolioItems(),
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["profile", "portfolio"] });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const validationError = validatePortfolio(values);
      if (validationError) throw new Error(validationError);
      const technologies = parseTechnologies(values.technologies);
      if (editingId) {
        const payload: UpdatePortfolioItemPayload = {
          title: values.title.trim(),
          description: nullable(values.description),
          projectUrl: nullable(values.projectUrl),
          repositoryUrl: nullable(values.repositoryUrl),
          technologies,
        };
        return ProfileServiceInstance.updatePortfolioItem(editingId, payload);
      }
      const payload: CreatePortfolioItemPayload = {
        title: values.title.trim(),
        description: optional(values.description),
        projectUrl: optional(values.projectUrl),
        repositoryUrl: optional(values.repositoryUrl),
        technologies,
      };
      return ProfileServiceInstance.createPortfolioItem(payload);
    },
    onSuccess: async () => {
      toast.success(editingId ? "Portfolio item updated." : "Portfolio item added.");
      setValues(emptyPortfolio);
      setEditingId(null);
      setError(null);
      await invalidate();
    },
    onError: (mutationError) =>
      setError(
        mutationError instanceof Error && mutationError.message
          ? getApiErrorMessage(mutationError) || mutationError.message
          : "Unable to save portfolio item.",
      ),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => ProfileServiceInstance.deletePortfolioItem(id),
    onSuccess: async () => {
      toast.success("Portfolio item deleted.");
      setConfirmDeleteId(null);
      if (editingId) {
        setEditingId(null);
        setValues(emptyPortfolio);
      }
      await invalidate();
    },
    onError: (mutationError) =>
      toast.error(
        getApiErrorMessage(mutationError) ||
          "Unable to delete portfolio item.",
      ),
  });

  function startEdit(item: PortfolioItem) {
    setError(null);
    setEditingId(item.id);
    setValues({
      title: item.title,
      description: item.description ?? "",
      projectUrl: item.projectUrl ?? "",
      repositoryUrl: item.repositoryUrl ?? "",
      technologies: item.technologies.join(", "),
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validatePortfolio(values);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    saveMutation.mutate();
  }

  return (
    <section className={sectionClass} aria-label="Portfolio">
      <h2 className="font-display text-xl font-semibold text-auth-green">
        Portfolio
      </h2>
      {query.isLoading ? (
        <p className="mt-4 text-sm text-auth-muted">Loading portfolio…</p>
      ) : query.isError ? (
        <p role="alert" className="mt-4 text-sm text-auth-danger">
          {getApiErrorMessage(query.error) ||
            "We couldn't load your portfolio."}
        </p>
      ) : (query.data?.length ?? 0) === 0 ? (
        <p className="mt-4 text-sm text-auth-muted">No portfolio items yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-auth-green/10">
          {query.data?.map((item) => (
            <li key={item.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-auth-ink">{item.title}</p>
                {item.description && (
                  <p className="mt-1 text-sm text-auth-muted">{item.description}</p>
                )}
                <p className="mt-1 flex flex-wrap gap-3 text-xs">
                  {item.projectUrl && (
                    <a href={item.projectUrl} target="_blank" rel="noreferrer" className="font-medium text-auth-green underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green">
                      Project
                    </a>
                  )}
                  {item.repositoryUrl && (
                    <a href={item.repositoryUrl} target="_blank" rel="noreferrer" className="font-medium text-auth-green underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green">
                      Repository
                    </a>
                  )}
                </p>
                {item.technologies.length > 0 && (
                  <p className="mt-2 flex flex-wrap gap-1.5">
                    {item.technologies.map((tech) => (
                      <span key={tech} className="rounded-full bg-auth-green/10 px-2.5 py-0.5 text-[11px] font-semibold text-auth-green">
                        {tech}
                      </span>
                    ))}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 gap-1">
                <button type="button" onClick={() => startEdit(item)} className={secondaryButtonClass}>
                  Edit
                </button>
                {confirmDeleteId === item.id ? (
                  <>
                    <button type="button" disabled={deleteMutation.isPending} onClick={() => deleteMutation.mutate(item.id)} className={dangerButtonClass}>
                      Confirm delete
                    </button>
                    <button type="button" onClick={() => setConfirmDeleteId(null)} className={secondaryButtonClass}>
                      Cancel
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => setConfirmDeleteId(item.id)} className={dangerButtonClass}>
                    Delete
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4 border-t border-auth-green/10 pt-6" noValidate>
        <h3 className="text-sm font-semibold text-auth-ink">
          {editingId ? "Edit portfolio item" : "Add portfolio item"}
        </h3>
        <Field label="Title *">
          <input type="text" value={values.title} maxLength={200} onChange={(e) => setValues({ ...values, title: e.target.value })} className={inputClass} required />
        </Field>
        <Field label="Description">
          <textarea value={values.description} rows={3} onChange={(e) => setValues({ ...values, description: e.target.value })} className={inputClass} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Project URL">
            <input type="url" value={values.projectUrl} maxLength={500} onChange={(e) => setValues({ ...values, projectUrl: e.target.value })} className={inputClass} placeholder="https://…" />
          </Field>
          <Field label="Repository URL">
            <input type="url" value={values.repositoryUrl} maxLength={500} onChange={(e) => setValues({ ...values, repositoryUrl: e.target.value })} className={inputClass} placeholder="https://…" />
          </Field>
        </div>
        <Field label="Technologies" hint="Separate technologies with commas.">
          <input type="text" value={values.technologies} onChange={(e) => setValues({ ...values, technologies: e.target.value })} className={inputClass} placeholder="React, TypeScript, Node.js" />
        </Field>
        <FormError message={error} />
        <div className="flex gap-2">
          <button type="submit" disabled={saveMutation.isPending} className={primaryButtonClass}>
            {saveMutation.isPending ? "Saving…" : editingId ? "Save item" : "Add item"}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setValues(emptyPortfolio); setError(null); }} className={secondaryButtonClass}>
              Cancel edit
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

function SkillsSection({ userId }: { userId: string }) {
  const query = useQuery({
    queryKey: ["profile", "public", userId],
    queryFn: () => ProfileServiceInstance.getPublicProfile(userId),
    enabled: Boolean(userId),
  });

  const skills = query.data?.profile?.skills ?? [];

  return (
    <section className={sectionClass} aria-label="Skills">
      <h2 className="font-display text-xl font-semibold text-auth-green">
        Skills
      </h2>
      {query.isLoading ? (
        <p className="mt-4 text-sm text-auth-muted">Loading skills…</p>
      ) : query.isError ? (
        <p role="alert" className="mt-4 text-sm text-auth-danger">
          {getApiErrorMessage(query.error) || "We couldn't load your skills."}
        </p>
      ) : skills.length === 0 ? (
        <p className="mt-4 text-sm text-auth-muted">
          No skills on your public profile yet. You can add skills on your public profile page.
        </p>
      ) : (
        <>
          <ul className="mt-4 flex flex-wrap gap-2">
            {skills.map((skill) => (
              <li
                key={skill.name}
                className="rounded-full bg-auth-green/10 px-3 py-1 text-xs font-semibold text-auth-green"
              >
                {skill.name}
                {skill.proficiency ? ` · ${skill.proficiency}` : ""}
                {skill.category ? ` · ${skill.category}` : ""}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-auth-subtle">
            Skills are read-only — there is no skills editing endpoint yet.
          </p>
        </>
      )}
    </section>
  );
}

export default function ProfilePage() {
  const { user } = useAuthSession();

  const profileQuery = useQuery({
    queryKey: ["profile", "me"],
    queryFn: () => ProfileServiceInstance.getMyProfile(),
    enabled: Boolean(user),
    retry: false,
  });

  const profileMissing = getApiErrorStatus(profileQuery.error) === 404;
  const profile = profileQuery.data ?? null;

  return (
    <main className="flex-1 bg-auth-paper px-6 py-10 font-body text-auth-ink lg:px-10 lg:py-14">
      <div className="mx-auto w-full max-w-[1180px] space-y-8">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-auth-green/10 pb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[2px] text-auth-amber">
              PROFESSIONAL PROFILE
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-auth-green lg:text-4xl">
              Your profile
            </h1>
            <p className="mt-2 text-sm text-auth-muted">
              This is the editable profile shown on your public page. Email and
              resume details stay private to your account.
            </p>
          </div>
          {profile && user && (
            <Link href={`/profiles/${user.id}`} className={primaryButtonClass}>
              View public profile
            </Link>
          )}
        </header>

        {profileQuery.isLoading ? (
          <p role="status" className="text-sm text-auth-muted">
            Loading your profile…
          </p>
        ) : profileQuery.isError && !profileMissing ? (
          <div
            role="alert"
            className="rounded-2xl border border-auth-danger/20 bg-auth-danger-soft p-6"
          >
            <p className="font-semibold text-auth-danger">
              We couldn&apos;t load your profile.
            </p>
            <p className="mt-1 text-sm text-auth-muted">
              {getApiErrorMessage(profileQuery.error) ||
                "Check your connection and try again."}
            </p>
            <button
              type="button"
              onClick={() => void profileQuery.refetch()}
              className="mt-4 rounded-full bg-auth-green px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <section className={sectionClass} aria-label="Profile details">
              <h2 className="font-display text-xl font-semibold text-auth-green">
                {profile ? "Profile details" : "Create your profile"}
              </h2>
              <div className="mt-5">
                <ProfileForm key={profile?.id ?? "new"} initial={profile} />
              </div>
            </section>

            {profile && (
              <>
                <ExperienceSection />
                <EducationSection />
                <PortfolioSection />
                {user && <SkillsSection userId={user.id} />}
                
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}
