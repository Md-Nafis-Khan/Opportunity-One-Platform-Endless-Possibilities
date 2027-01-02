"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Calendar, Clock, ExternalLink, MapPin } from "lucide-react";
import toast from "react-hot-toast";

import { Container } from "@/components/layout/container";
import { OrganizationLogo } from "@/components/organizations/organization-logo";
import { SaveOpportunityButton } from "@/components/saved-opportunities/save-opportunity-button";
import {
  ActionButton,
  ActionLink,
  Chip,
  daysUntil,
  EmptyState,
  ErrorBanner,
  Field,
  formatSalary,
  inputCls,
  JOB_TYPE_OPTIONS,
  jobTypeTone,
  labelOf,
  NoticeBanner,
  postedAgo,
  Spinner,
  SurfaceCard,
  VerifiedBadge,
  WORK_MODE_OPTIONS,
} from "@/components/ui/opportunity-ui";
import { useAuthSession } from "@/hooks/use-auth-session";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api-error";
import { formatDate } from "@/lib/format";
import { ApplicationServiceInstance } from "@/Resources/Application/Services/ApplicationServices";
import type { JobItem } from "@/Resources/Job/API/JobApi";
import { JobServiceInstance } from "@/Resources/Job/Services/JobServices";

function ApplyCard({ job }: { job: JobItem }) {
  const { user, isReady } = useAuthSession();
  const [resumeUrl, setResumeUrl] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [errors, setErrors] = useState<{
    resumeUrl?: string;
    coverLetter?: string;
  }>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);

  const daysLeft = daysUntil(job.deadline);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};

    try {
      const parsed = new URL(resumeUrl.trim());
      if (!/^https?:$/.test(parsed.protocol)) throw new Error();
    } catch {
      errs.resumeUrl = "Enter a valid public URL (https://…).";
    }

    const trimmedLetter = coverLetter.trim();
    if (trimmedLetter.length < 10 || trimmedLetter.length > 5000) {
      errs.coverLetter = "Cover letter must be between 10 and 5000 characters.";
    }

    setErrors(errs);
    setFormError(null);
    if (Object.keys(errs).length > 0) return;

    setBusy(true);
    try {
      const created = await ApplicationServiceInstance.apply(job.id, {
        resumeUrl: resumeUrl.trim(),
        coverLetter: trimmedLetter,
      });
      setSubmittedAppId(created.id);
      toast.success("Application submitted!");
    } catch (err) {
      if (getApiErrorStatus(err) === 409) {
        setFormError("You have already applied to this job.");
      } else {
        setFormError(
          getApiErrorMessage(err) || "Unable to submit your application.",
        );
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <SurfaceCard className="lg:sticky lg:top-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold text-auth-green">
          Apply for this role
        </h2>
        <SaveOpportunityButton
          targetType="JOB"
          targetId={job.id}
          variant="small"
        />
      </div>

      {daysLeft !== null && daysLeft >= 0 && (
        <p className="mt-3 rounded-lg bg-[#fcf2e2] px-3 py-2 text-xs font-medium text-[#8a5e1a]">
          Closes in {daysLeft} day{daysLeft === 1 ? "" : "s"}
        </p>
      )}

      {!isReady ? (
        <Spinner label="Checking session…" />
      ) : !user ? (
        <div className="mt-4 space-y-3 text-sm text-auth-muted">
          <p>Sign in with a job seeker account to apply for this position.</p>
          <ActionLink
            href={`/login?next=${encodeURIComponent(`/jobs/${job.id}`)}`}
            className="w-full"
          >
            Log in to apply
          </ActionLink>
        </div>
      ) : user.role !== "JOB_SEEKER" ? (
        <div className="mt-4">
          <NoticeBanner tone="amber">
            Only job seeker accounts can submit job applications.
          </NoticeBanner>
        </div>
      ) : submittedAppId ? (
        <div className="mt-4 space-y-3">
          <NoticeBanner tone="green">
            Application submitted! You can track status updates in your
            applications list.
          </NoticeBanner>
          <ActionLink
            href={`/applications/${submittedAppId}`}
            variant="secondary"
            className="w-full"
          >
            View my application
          </ActionLink>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
          <Field
            label="Resume URL"
            required
            hint="Public link"
            error={errors.resumeUrl}
          >
            <input
              className={inputCls}
              type="url"
              value={resumeUrl}
              onChange={(e) => setResumeUrl(e.target.value)}
              placeholder="https://drive.google.com/…"
            />
          </Field>

          <Field
            label="Cover letter"
            required
            hint="10–5000 characters"
            error={errors.coverLetter}
          >
            <textarea
              className={`${inputCls} min-h-32 resize-y`}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              maxLength={5000}
              placeholder="Share why you are a strong fit for this role…"
            />
            <span className="mt-1 block text-right text-[11px] text-auth-subtle">
              {coverLetter.length} / 5000
            </span>
          </Field>

          {formError && <NoticeBanner tone="red">{formError}</NoticeBanner>}

          <ActionButton type="submit" disabled={busy} className="w-full">
            {busy ? "Submitting…" : "Submit application"}
          </ActionButton>

          <p className="border-t border-auth-green/10 pt-3 text-[11px] leading-5 text-auth-muted">
            Your application is tracked with a full status history. You can
            withdraw it before the employer makes a final decision.
          </p>
        </form>
      )}
    </SurfaceCard>
  );
}

function JobDetailContent() {
  const { id } = useParams<{ id: string }>();

  const jobQuery = useQuery({
    queryKey: ["jobs", "detail", id],
    queryFn: () => JobServiceInstance.getById(id),
    enabled: Boolean(id),
  });

  const job = jobQuery.data;

  const similarQuery = useQuery({
    queryKey: ["jobs", "similar", job?.jobType],
    queryFn: () =>
      JobServiceInstance.list({
        jobType: job?.jobType,
        limit: 4,
      }),
    enabled: Boolean(job?.jobType),
  });

  if (jobQuery.isLoading) {
    return (
      <main className="flex-1 bg-auth-paper py-10">
        <Container>
          <Spinner label="Loading job details…" />
        </Container>
      </main>
    );
  }

  if (jobQuery.isError) {
    const status = getApiErrorStatus(jobQuery.error);
    if (status === 404) {
      return (
        <main className="flex-1 bg-auth-paper py-16">
          <Container>
            <EmptyState title="Job not found">
              This job may have closed or expired.{" "}
              <Link
                href="/jobs"
                className="font-semibold text-auth-green underline"
              >
                Browse open jobs
              </Link>
            </EmptyState>
          </Container>
        </main>
      );
    }
    return (
      <main className="flex-1 bg-auth-paper py-10">
        <Container>
          <ErrorBanner
            message={
              getApiErrorMessage(jobQuery.error) ||
              "Unable to load job details."
            }
            onRetry={() => void jobQuery.refetch()}
          />
        </Container>
      </main>
    );
  }

  if (!job) return null;

  const org = job.organization;
  const orgName = org?.name ?? "Organization";
  const salary = formatSalary(job);
  const daysLeft = daysUntil(job.deadline);
  const paragraphs = job.description.split(/\n+/).filter(Boolean);
  const similarJobs = (similarQuery.data?.data ?? [])
    .filter((item) => item.id !== job.id)
    .slice(0, 3);

  const metaTiles = [
    { label: "Job type", value: labelOf(JOB_TYPE_OPTIONS, job.jobType) },
    { label: "Work mode", value: labelOf(WORK_MODE_OPTIONS, job.workMode) },
    { label: "Location", value: job.location ?? "—" },
    { label: "Deadline", value: formatDate(job.deadline) },
  ];

  return (
    <main className="flex-1 bg-auth-paper py-8">
      <Container>
        <p className="eyebrow mb-4 text-auth-muted">
          <Link href="/jobs" className="hover:underline">
            Jobs
          </Link>{" "}
          / {labelOf(JOB_TYPE_OPTIONS, job.jobType)}
        </p>

        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            <section className="relative overflow-hidden rounded-2xl bg-auth-green p-7 text-white sm:p-8">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-2 -top-6 select-none font-display text-[140px] font-bold leading-none text-white/5"
              >
                {orgName.slice(0, 2).toUpperCase()}
              </span>

              <Link
                href="/jobs"
                className="inline-flex items-center gap-1.5 text-xs text-white/75 hover:text-white"
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                Back to jobs
              </Link>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <OrganizationLogo
                  name={orgName}
                  logo={org?.logo ?? null}
                  className="size-9 rounded-md border border-white/15 bg-auth-paper text-xs text-auth-green"
                />
                {org ? (
                  <Link
                    href={`/organizations/${org.id}`}
                    className="text-sm font-semibold hover:underline"
                  >
                    {org.name}
                  </Link>
                ) : null}
                <span className="rounded-full border border-[#6ba984] bg-[#1f4a39] px-2.5 py-0.5 text-[10px] font-semibold uppercase">
                  ● {job.status}
                </span>
                <span className="rounded-full border border-[#9b87c9] bg-[#3a2f63] px-2.5 py-0.5 text-[10px] font-semibold uppercase">
                  {labelOf(JOB_TYPE_OPTIONS, job.jobType)}
                </span>
              </div>

              <h1 className="mt-4 font-display text-3xl font-bold leading-tight sm:text-4xl">
                {job.title}
              </h1>

              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-white/80">
                {job.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {job.location}
                  </span>
                )}
                {job.deadline && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="size-3.5" aria-hidden="true" />
                    Closes {formatDate(job.deadline)}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3.5" aria-hidden="true" />
                  {postedAgo(job.createdAt)}
                </span>
              </div>

              <div className="mt-5 flex items-baseline gap-3 border-t border-white/15 pt-4">
                <span className="eyebrow text-white/55">Compensation</span>
                {salary ? (
                  <>
                    <span className="font-display text-2xl font-bold text-auth-amber">
                      {salary.amount}
                    </span>
                    <span className="text-xs text-white/75">
                      {salary.period}
                    </span>
                  </>
                ) : (
                  <span className="text-sm text-white/80">Negotiable</span>
                )}
              </div>
            </section>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {metaTiles.map((tile) => (
                <SurfaceCard key={tile.label} className="!p-3.5">
                  <p className="text-[11px] text-auth-muted">{tile.label}</p>
                  <p className="mt-1 text-sm font-semibold text-auth-ink">
                    {tile.value}
                  </p>
                </SurfaceCard>
              ))}
            </div>

            <SurfaceCard className="!p-6">
              <h2 className="mb-3 font-display text-base font-semibold text-auth-green">
                About the role
              </h2>
              <div className="space-y-3 text-sm leading-6 text-auth-muted">
                {paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </SurfaceCard>

            {org && (
              <SurfaceCard className="!p-6">
                <div className="flex items-start justify-between gap-2">
                  <p className="eyebrow text-auth-muted">Posted by</p>
                  <Link
                    href={`/organizations/${org.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-auth-green hover:underline"
                  >
                    View organization
                    <ExternalLink className="size-3" aria-hidden="true" />
                  </Link>
                </div>
                <div className="mt-3 flex flex-wrap items-start gap-4">
                  <OrganizationLogo name={org.name} logo={org.logo} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display font-semibold text-auth-green">
                        {org.name}
                      </p>
                      {org.isVerified && <VerifiedBadge />}
                    </div>
                    <p className="text-xs text-auth-muted">
                      {[org.industry, org.location].filter(Boolean).join(" · ")}
                    </p>
                    {org.description && (
                      <p className="mt-2 line-clamp-3 text-sm text-auth-muted">
                        {org.description}
                      </p>
                    )}
                  </div>
                </div>
              </SurfaceCard>
            )}
          </div>

          <aside>
            {daysLeft !== null && daysLeft < 0 ? (
              <NoticeBanner tone="red">
                This job is past its application deadline.
              </NoticeBanner>
            ) : (
              <ApplyCard job={job} />
            )}
          </aside>
        </div>

        {similarJobs.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-3 font-display text-xl font-bold text-auth-green">
              Similar jobs
            </h2>
            <div className="grid gap-4 md:grid-cols-3">
              {similarJobs.map((item) => {
                const itemSalary = formatSalary(item);
                return (
                  <SurfaceCard key={item.id}>
                    <Link
                      href={`/jobs/${item.id}`}
                      className="font-display text-base font-semibold text-auth-green hover:underline"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-1 text-xs text-auth-muted">
                      {[item.organization?.name, item.location]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <Chip tone={jobTypeTone(item.jobType)}>
                        {labelOf(JOB_TYPE_OPTIONS, item.jobType)}
                      </Chip>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="font-display text-base font-bold text-auth-green">
                        {itemSalary ? (
                          <>
                            {itemSalary.amount}{" "}
                            <span className="text-[11px] font-normal text-auth-muted">
                              {itemSalary.period}
                            </span>
                          </>
                        ) : (
                          <span className="text-xs font-normal text-auth-muted">
                            Negotiable
                          </span>
                        )}
                      </span>
                      <ActionLink
                        href={`/jobs/${item.id}`}
                        variant="secondary"
                        className="!px-3 !py-1.5 !text-xs"
                      >
                        View job →
                      </ActionLink>
                    </div>
                  </SurfaceCard>
                );
              })}
            </div>
          </section>
        )}
      </Container>
    </main>
  );
}

export default function JobDetailPage() {
  return (
    <Suspense fallback={<Spinner label="Loading job details…" />}>
      <JobDetailContent />
    </Suspense>
  );
}
