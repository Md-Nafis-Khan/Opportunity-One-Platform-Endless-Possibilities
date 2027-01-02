"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { useAuthSession } from "@/hooks/use-auth-session";
import { roleLabel } from "@/lib/account";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api-error";
import { formatDateRange } from "@/lib/format";
import type {
  PublicEducation,
  PublicExperience,
  PublicPortfolioItem,
} from "@/Resources/Profile/API/ProfileApi";
import { ProfileServiceInstance } from "@/Resources/Profile/Services/ProfileServices";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const sectionClass =
  "rounded-2xl border border-auth-green/10 bg-white p-6 shadow-sm";
const primaryButtonClass =
  "inline-flex h-10 items-center justify-center rounded-full bg-auth-green px-5 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green";

function EmptyNote({ children }: { children: string }) {
  return <p className="mt-3 text-sm text-auth-muted">{children}</p>;
}

function ExperienceItem({ item }: { item: PublicExperience }) {
  return (
    <li className="py-4">
      <p className="text-sm font-semibold text-auth-ink">
        {item.jobTitle} · {item.organization}
      </p>
      <p className="mt-0.5 text-xs text-auth-subtle">
        {formatDateRange(item.startDate, item.endDate, item.isCurrent)}
        {item.employmentType ? ` · ${item.employmentType}` : ""}
        {item.location ? ` · ${item.location}` : ""}
      </p>
      {item.description && (
        <p className="mt-1 whitespace-pre-line text-sm leading-6 text-auth-muted">
          {item.description}
        </p>
      )}
    </li>
  );
}

function EducationItem({ item }: { item: PublicEducation }) {
  return (
    <li className="py-4">
      <p className="text-sm font-semibold text-auth-ink">
        {item.degree}
        {item.fieldOfStudy ? ` in ${item.fieldOfStudy}` : ""} —{" "}
        {item.institution}
      </p>
      <p className="mt-0.5 text-xs text-auth-subtle">
        {formatDateRange(item.startDate, item.endDate)}
        {item.grade ? ` · ${item.grade}` : ""}
      </p>
      {item.description && (
        <p className="mt-1 whitespace-pre-line text-sm leading-6 text-auth-muted">
          {item.description}
        </p>
      )}
    </li>
  );
}

function PortfolioItemCard({ item }: { item: PublicPortfolioItem }) {
  return (
    <li className="py-4">
      <p className="text-sm font-semibold text-auth-ink">{item.title}</p>
      {item.description && (
        <p className="mt-1 whitespace-pre-line text-sm leading-6 text-auth-muted">
          {item.description}
        </p>
      )}
      {(item.projectUrl || item.repositoryUrl) && (
        <p className="mt-2 flex flex-wrap gap-3 text-xs">
          {item.projectUrl && (
            <a
              href={item.projectUrl}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-auth-green underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
            >
              Project
            </a>
          )}
          {item.repositoryUrl && (
            <a
              href={item.repositoryUrl}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-auth-green underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
            >
              Repository
            </a>
          )}
        </p>
      )}
      {item.technologies.length > 0 && (
        <p className="mt-2 flex flex-wrap gap-1.5">
          {item.technologies.map((tech) => (
            <span
              key={tech}
              className="rounded-full bg-auth-green/10 px-2.5 py-0.5 text-[11px] font-semibold text-auth-green"
            >
              {tech}
            </span>
          ))}
        </p>
      )}
    </li>
  );
}

export default function PublicProfilePage({ userId }: { userId: string }) {
  const isValidId = UUID_PATTERN.test(userId);
  const { user: sessionUser } = useAuthSession();
  const isOwnProfile = Boolean(sessionUser && sessionUser.id === userId);

  const query = useQuery({
    queryKey: ["profile", "public", userId],
    queryFn: () => ProfileServiceInstance.getPublicProfile(userId),
    enabled: isValidId,
    retry: false,
  });

  const status = getApiErrorStatus(query.error);
  const unavailable = !isValidId || status === 404;

  return (
    <main className="flex-1 bg-auth-paper px-6 py-10 font-body text-auth-ink lg:px-10 lg:py-14">
      <div className="mx-auto w-full max-w-[860px] space-y-6">
        <p>
          <Link
            href="/projects"
            className="text-sm font-medium text-auth-muted underline-offset-4 hover:text-auth-green hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
          >
            ← Back to projects
          </Link>
        </p>

        {!isValidId || (query.isError && unavailable) ? (
          <div
            role="alert"
            className="rounded-2xl border border-auth-green/10 bg-white p-8 text-center shadow-sm"
          >
            <h1 className="font-display text-2xl font-semibold text-auth-green">
              Profile unavailable
            </h1>
            <p className="mt-2 text-sm leading-6 text-auth-muted">
              This profile could not be found. It may have been removed, or
              the account may no longer be active.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/projects" className={primaryButtonClass}>
                Browse projects
              </Link>
              <Link href="/" className={primaryButtonClass}>
                Go home
              </Link>
            </div>
          </div>
        ) : query.isLoading ? (
          <p role="status" className="text-sm text-auth-muted">
            Loading profile…
          </p>
        ) : query.isError ? (
          <div
            role="alert"
            className="rounded-2xl border border-auth-danger/20 bg-auth-danger-soft p-6 text-center"
          >
            <p className="font-semibold text-auth-danger">
              We couldn&apos;t load this profile.
            </p>
            <p className="mt-1 text-sm text-auth-muted">
              {getApiErrorMessage(query.error) ||
                "Check your connection and try again."}
            </p>
            <button
              type="button"
              onClick={() => void query.refetch()}
              className="mt-4 rounded-full bg-auth-green px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
            >
              Retry
            </button>
          </div>
        ) : query.data ? (
          <>
            <header className={sectionClass}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[2px] text-auth-amber">
                    {roleLabel(query.data.user.role)}
                  </p>
                  <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-auth-green">
                    {query.data.user.fullName}
                  </h1>
                  {query.data.profile?.headline && (
                    <p className="mt-2 text-base font-medium text-auth-ink">
                      {query.data.profile.headline}
                    </p>
                  )}
                  {query.data.profile?.location && (
                    <p className="mt-1 text-sm text-auth-muted">
                      {query.data.profile.location}
                    </p>
                  )}
                </div>
                {isOwnProfile && (
                  <Link href="/profile" className={primaryButtonClass}>
                    Edit profile
                  </Link>
                )}
              </div>
              {query.data.profile?.bio && (
                <p className="mt-4 whitespace-pre-line text-sm leading-7 text-auth-muted">
                  {query.data.profile.bio}
                </p>
              )}
            </header>

            {!query.data.profile ? (
              <section className={sectionClass} aria-label="Profile">
                <h2 className="font-display text-xl font-semibold text-auth-green">
                  No professional profile yet
                </h2>
                <p className="mt-2 text-sm leading-6 text-auth-muted">
                  {query.data.user.fullName} has not created a professional
                  profile yet.
                </p>
              </section>
            ) : (
              <>
                <section className={sectionClass} aria-label="Experience">
                  <h2 className="font-display text-xl font-semibold text-auth-green">
                    Experience
                  </h2>
                  {query.data.profile.experiences.length === 0 ? (
                    <EmptyNote>No experience listed yet.</EmptyNote>
                  ) : (
                    <ul className="mt-2 divide-y divide-auth-green/10">
                      {query.data.profile.experiences.map((item) => (
                        <ExperienceItem key={item.id} item={item} />
                      ))}
                    </ul>
                  )}
                </section>

                <section className={sectionClass} aria-label="Education">
                  <h2 className="font-display text-xl font-semibold text-auth-green">
                    Education
                  </h2>
                  {query.data.profile.educations.length === 0 ? (
                    <EmptyNote>No education listed yet.</EmptyNote>
                  ) : (
                    <ul className="mt-2 divide-y divide-auth-green/10">
                      {query.data.profile.educations.map((item) => (
                        <EducationItem key={item.id} item={item} />
                      ))}
                    </ul>
                  )}
                </section>

                <section className={sectionClass} aria-label="Portfolio">
                  <h2 className="font-display text-xl font-semibold text-auth-green">
                    Portfolio
                  </h2>
                  {query.data.profile.portfolioItems.length === 0 ? (
                    <EmptyNote>No portfolio items yet.</EmptyNote>
                  ) : (
                    <ul className="mt-2 divide-y divide-auth-green/10">
                      {query.data.profile.portfolioItems.map((item) => (
                        <PortfolioItemCard key={item.id} item={item} />
                      ))}
                    </ul>
                  )}
                </section>

                <section className={sectionClass} aria-label="Skills">
                  <h2 className="font-display text-xl font-semibold text-auth-green">
                    Skills
                  </h2>
                  {query.data.profile.skills.length === 0 ? (
                    <EmptyNote>No skills listed yet.</EmptyNote>
                  ) : (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {query.data.profile.skills.map((skill) => (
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
                  )}
                </section>
              </>
            )}
          </>
        ) : null}
      </div>
    </main>
  );
}
