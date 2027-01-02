"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { useAuthSession } from "@/hooks/use-auth-session";
import { roleLabel } from "@/lib/account";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api-error";
import { formatDateTime } from "@/lib/format";
import { ApplicationServiceInstance } from "@/Resources/Application/Services/ApplicationServices";
import { ConversationServiceInstance } from "@/Resources/Conversation/Services/ConversationServices";
import { EngagementServiceInstance } from "@/Resources/Engagement/Services/EngagementServices";
import { JobServiceInstance } from "@/Resources/Job/Services/JobServices";
import { NotificationServiceInstance } from "@/Resources/Notification/Services/NotificationServices";
import { OrganizationServiceInstance } from "@/Resources/Organization/Services/OrganizationServices";
import { ProfileServiceInstance } from "@/Resources/Profile/Services/ProfileServices";
import { ProposalServiceInstance } from "@/Resources/Proposal/Services/ProposalServices";
import { SavedOpportunityServiceInstance } from "@/Resources/SavedOpportunity/Services/SavedOpportunityServices";
import { UserServiceInstance } from "@/Resources/User/Services/UserServices";

const cardClass =
  "rounded-2xl border border-auth-green/10 bg-white p-6 shadow-sm";
const mutedText = "text-sm text-auth-muted";
const linkClass =
  "text-sm font-semibold text-auth-green underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green";
const primaryButtonClass =
  "inline-flex h-10 items-center justify-center rounded-full bg-auth-green px-5 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green";

function otherParticipantName(
  participants: { userId: string; user: { fullName: string } }[],
  currentUserId: string,
) {
  return (
    participants.find((participant) => participant.userId !== currentUserId)
      ?.user.fullName ?? "Participant"
  );
}

function SectionError({ message }: { message: string }) {
  return (
    <p role="alert" className="text-sm text-auth-danger">
      {message}
    </p>
  );
}

function StatCard({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href?: string;
}) {
  const content = (
    <>
      <p className="text-[11px] font-semibold uppercase tracking-[2px] text-auth-amber">
        {label}
      </p>
      <p className="mt-2 font-display text-3xl font-semibold text-auth-green">
        {value}
      </p>
    </>
  );
  return href ? (
    <Link
      href={href}
      className="rounded-2xl border border-auth-green/10 bg-white p-6 shadow-sm transition hover:border-auth-green/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
    >
      {content}
    </Link>
  ) : (
    <div className="rounded-2xl border border-auth-green/10 bg-white p-6 shadow-sm">
      {content}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuthSession();
  const userId = user?.id ?? "";
  const isJobSeeker = user?.role === "JOB_SEEKER";
  const isEmployer = user?.role === "EMPLOYER";
  const isAdmin = user?.role === "ADMIN";

  const accountQuery = useQuery({
    queryKey: ["account", userId],
    queryFn: () => UserServiceInstance.getUserById(userId),
    enabled: Boolean(userId),
  });

  const profileQuery = useQuery({
    queryKey: ["profile", "me"],
    queryFn: () => ProfileServiceInstance.getMyProfile(),
    enabled: Boolean(user),
    retry: false,
  });
  const hasProfile = Boolean(profileQuery.data);
  const profileMissing = getApiErrorStatus(profileQuery.error) === 404;

  const unreadQuery = useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: () => NotificationServiceInstance.getUnreadCount(),
    enabled: Boolean(user),
  });

  const notificationsQuery = useQuery({
    queryKey: ["notifications", "list", { page: 1, limit: 5 }],
    queryFn: () => NotificationServiceInstance.list({ page: 1, limit: 5 }),
    enabled: Boolean(user),
  });

  const conversationsQuery = useQuery({
    queryKey: ["conversations", { page: 1, limit: 5 }],
    queryFn: () => ConversationServiceInstance.list({ page: 1, limit: 5 }),
    enabled: Boolean(user),
  });

  const savedQuery = useQuery({
    queryKey: ["saved-opportunities", { page: 1, limit: 5 }],
    queryFn: () =>
      SavedOpportunityServiceInstance.list({ page: 1, limit: 5 }),
    enabled: Boolean(user),
  });

  const applicationsQuery = useQuery({
    queryKey: ["applications", "me", { page: 1, limit: 5 }],
    queryFn: () => ApplicationServiceInstance.getMyApplications({ page: 1, limit: 5 }),
    enabled: isJobSeeker,
  });

  const proposalsQuery = useQuery({
    queryKey: ["proposals", "me"],
    queryFn: () => ProposalServiceInstance.getMyProposals(),
    enabled: isJobSeeker,
  });

  const engagementsQuery = useQuery({
    queryKey: ["engagements", "me"],
    queryFn: () => EngagementServiceInstance.getMyEngagements(),
    enabled: Boolean(user) && (isJobSeeker || isEmployer),
  });

  const jobsQuery = useQuery({
    queryKey: ["jobs", "mine"],
    queryFn: () => JobServiceInstance.getMyJobs(),
    enabled: isEmployer,
  });

  const usersQuery = useQuery({
    queryKey: ["all_users", 1],
    queryFn: () => UserServiceInstance.getAllUsers({ page: 1, limit: 1 }),
    enabled: isAdmin,
  });

  const orgsQuery = useQuery({
    queryKey: ["organizations", "admin-summary"],
    queryFn: () => OrganizationServiceInstance.list({ page: 1, limit: 1 }),
    enabled: isAdmin,
  });

  const account = accountQuery.data?.user;
  const displayName = account?.fullName?.trim() || user?.email || "there";

  return (
    <main className="flex-1 bg-auth-paper px-6 py-10 font-body text-auth-ink lg:px-10 lg:py-14">
      <div className="mx-auto w-full max-w-[1180px] space-y-8">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-auth-green/10 pb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[2px] text-auth-amber">
              DASHBOARD
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-auth-green lg:text-4xl">
              Welcome, {displayName}
            </h1>
            <p className="mt-2 text-sm text-auth-muted">
              {user ? roleLabel(user.role) : ""}
              {account ? ` · ${account.email}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {isEmployer && (
              <>
                <Link
                  href="/employer/jobs/new"
                  className="inline-flex h-10 items-center justify-center rounded-full bg-auth-amber px-5 text-sm font-semibold text-auth-green transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
                >
                  + Post a job
                </Link>
                <Link
                  href="/employer/projects/new"
                  className={primaryButtonClass}
                >
                  + Post a project
                </Link>
              </>
            )}
            {isAdmin && (
              <Link href="/admin" className={primaryButtonClass}>
                Admin dashboard
              </Link>
            )}
            {hasProfile && userId && (
              <Link href={`/profiles/${userId}`} className={primaryButtonClass}>
                View public profile
              </Link>
            )}
            <Link
              href="/profile"
              className="inline-flex h-10 items-center justify-center rounded-full border border-auth-green/20 bg-white px-5 text-sm font-semibold text-auth-green transition hover:bg-auth-green/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
            >
              {hasProfile ? "Edit profile" : "Complete profile"}
            </Link>
          </div>
        </header>

        {profileMissing && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-auth-amber/40 bg-[#fdf6e9] p-6"
          >
            <p className="text-sm leading-6 text-auth-ink">
              You have not created a professional profile yet. Add your
              headline, experience, education, and portfolio so others can
              find you.
            </p>
            <Link href="/profile" className={primaryButtonClass}>
              Create profile
            </Link>
          </div>
        )}

        {profileQuery.isError && !profileMissing && (
          <SectionError
            message={
              getApiErrorMessage(profileQuery.error) ||
              "We couldn't load your profile status."
            }
          />
        )}

        <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Unread notifications"
            value={
              unreadQuery.isLoading
                ? "…"
                : String(unreadQuery.data?.unreadCount ?? 0)
            }
            href="/notifications"
          />
          <StatCard
            label="Conversations"
            value={
              conversationsQuery.isLoading
                ? "…"
                : String(conversationsQuery.data?.meta.total ?? 0)
            }
            href="/messages"
          />
          <StatCard
            label="Saved opportunities"
            value={
              savedQuery.isLoading ? "…" : String(savedQuery.data?.meta.total ?? 0)
            }
            href="/saved-opportunities"
          />
          {isJobSeeker && (
            <StatCard
              label="Applications"
              value={
                applicationsQuery.isLoading
                  ? "…"
                  : String(applicationsQuery.data?.total ?? 0)
              }
              href="/applications"
            />
          )}
          {isJobSeeker && (
            <StatCard
              label="Proposals"
              value={
                proposalsQuery.isLoading
                  ? "…"
                  : String(proposalsQuery.data?.length ?? 0)
              }
              href="/proposals"
            />
          )}
          {(isJobSeeker || isEmployer) && (
            <StatCard
              label="Engagements"
              value={
                engagementsQuery.isLoading
                  ? "…"
                  : String(engagementsQuery.data?.length ?? 0)
              }
              href="/engagements"
            />
          )}
          {isEmployer && (
            <StatCard
              label="Jobs posted"
              value={
                jobsQuery.isLoading ? "…" : String(jobsQuery.data?.length ?? 0)
              }
              href="/employer/jobs"
            />
          )}
          {isAdmin && (
            <StatCard
              label="Total users"
              value={
                usersQuery.isLoading
                  ? "…"
                  : String(usersQuery.data?.meta.total ?? 0)
              }
              href="/admin/users"
            />
          )}
          {isAdmin && (
            <StatCard
              label="Organizations"
              value={
                orgsQuery.isLoading
                  ? "…"
                  : String(orgsQuery.data?.total ?? 0)
              }
              href="/admin/organizations"
            />
          )}
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className={cardClass} aria-label="Recent notifications">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-semibold text-auth-green">
                Recent notifications
              </h2>
              <Link href="/notifications" className={linkClass}>
                View all
              </Link>
            </div>
            {notificationsQuery.isLoading ? (
              <p className={`mt-4 ${mutedText}`}>Loading notifications…</p>
            ) : notificationsQuery.isError ? (
              <div className="mt-4">
                <SectionError
                  message={
                    getApiErrorMessage(notificationsQuery.error) ||
                    "We couldn't load notifications."
                  }
                />
              </div>
            ) : (notificationsQuery.data?.data.length ?? 0) === 0 ? (
              <p className={`mt-4 ${mutedText}`}>No notifications yet.</p>
            ) : (
              <ul className="mt-4 divide-y divide-auth-green/10">
                {notificationsQuery.data?.data.map((item) => (
                  <li key={item.id} className="py-3">
                    <p className="text-sm font-semibold text-auth-ink">
                      {item.title}
                      {!item.isRead && (
                        <span className="ml-2 inline-flex rounded-full bg-auth-amber px-2 py-0.5 text-[11px] font-semibold text-white">
                          New
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-sm text-auth-muted">
                      {item.body}
                    </p>
                    <p className="mt-1 text-xs text-auth-subtle">
                      {formatDateTime(item.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={cardClass} aria-label="Recent conversations">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-semibold text-auth-green">
                Recent conversations
              </h2>
              <Link href="/messages" className={linkClass}>
                View all
              </Link>
            </div>
            {conversationsQuery.isLoading ? (
              <p className={`mt-4 ${mutedText}`}>Loading conversations…</p>
            ) : conversationsQuery.isError ? (
              <div className="mt-4">
                <SectionError
                  message={
                    getApiErrorMessage(conversationsQuery.error) ||
                    "We couldn't load conversations."
                  }
                />
              </div>
            ) : (conversationsQuery.data?.data.length ?? 0) === 0 ? (
              <p className={`mt-4 ${mutedText}`}>
                No conversations yet. Conversations start from applications,
                proposals, and engagements.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-auth-green/10">
                {conversationsQuery.data?.data.map((item) => (
                  <li key={item.id} className="py-3">
                    <Link
                      href={`/messages/${item.id}`}
                      className="text-sm font-semibold text-auth-green underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
                    >
                      {otherParticipantName(item.participants, userId)} ·{" "}
                      {item.contextType.toLowerCase()}
                    </Link>
                    <p className="mt-1 text-xs text-auth-subtle">
                      {formatDateTime(item.lastMessageAt ?? item.updatedAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={cardClass} aria-label="Saved opportunities">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-auth-green">
                Saved opportunities
              </h2>
              <Link href="/saved-opportunities" className={linkClass}>
                View all saved
              </Link>
            </div>
            {savedQuery.isLoading ? (
              <p className={`mt-4 ${mutedText}`}>Loading saved opportunities…</p>
            ) : savedQuery.isError ? (
              <div className="mt-4">
                <SectionError
                  message={
                    getApiErrorMessage(savedQuery.error) ||
                    "We couldn't load saved opportunities."
                  }
                />
              </div>
            ) : (savedQuery.data?.data.length ?? 0) === 0 ? (
              <p className={`mt-4 ${mutedText}`}>
                You have not saved any opportunities yet.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-auth-green/10">
                {savedQuery.data?.data.map((item) => (
                  <li key={item.id} className="py-3">
                    <p className="text-sm font-semibold text-auth-ink">
                      {item.opportunity?.title ?? "No longer available"}
                    </p>
                    <p className="mt-0.5 text-xs text-auth-subtle">
                      {item.targetType === "JOB" ? "Job" : "Project"} · Saved{" "}
                      {formatDateTime(item.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {(isJobSeeker || isEmployer || isAdmin) && (
            <section className={cardClass} aria-label="Your activity">
              <h2 className="font-display text-xl font-semibold text-auth-green">
                {isAdmin ? "Administration" : "Your activity"}
              </h2>
              {isAdmin && (
                <div className="mt-4 space-y-4">
                  <p className={mutedText}>
                    Review organization verification requests, approve new
                    organizations, and manage user accounts and roles.
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    <Link href="/admin" className={primaryButtonClass}>
                      Admin dashboard
                    </Link>
                    <Link
                      href="/admin/organizations"
                      className="inline-flex h-10 items-center justify-center rounded-full border border-auth-green/20 bg-white px-5 text-sm font-semibold text-auth-green transition hover:bg-auth-green/5"
                    >
                      Approve &amp; verify organizations
                    </Link>
                    <Link
                      href="/admin/users"
                      className="inline-flex h-10 items-center justify-center rounded-full border border-auth-green/20 bg-white px-5 text-sm font-semibold text-auth-green transition hover:bg-auth-green/5"
                    >
                      Manage users
                    </Link>
                  </div>
                </div>
              )}

              {isJobSeeker && (
                <div className="mt-4 space-y-5">
                  <div>
                    <h3 className="text-sm font-semibold text-auth-ink">
                      Recent applications
                    </h3>
                    {applicationsQuery.isLoading ? (
                      <p className={`mt-2 ${mutedText}`}>Loading applications…</p>
                    ) : applicationsQuery.isError ? (
                      <div className="mt-2">
                        <SectionError
                          message={
                            getApiErrorMessage(applicationsQuery.error) ||
                            "We couldn't load applications."
                          }
                        />
                      </div>
                    ) : (applicationsQuery.data?.data.length ?? 0) === 0 ? (
                      <p className={`mt-2 ${mutedText}`}>No applications yet.</p>
                    ) : (
                      <ul className="mt-2 divide-y divide-auth-green/10">
                        {applicationsQuery.data?.data.map((item) => (
                          <li key={item.id} className="py-2 text-sm">
                            <span className="font-medium text-auth-ink">
                              {item.job?.title ?? "Job application"}
                            </span>{" "}
                            <span className="text-auth-muted">· {item.status}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-auth-ink">
                      Recent proposals
                    </h3>
                    {proposalsQuery.isLoading ? (
                      <p className={`mt-2 ${mutedText}`}>Loading proposals…</p>
                    ) : proposalsQuery.isError ? (
                      <div className="mt-2">
                        <SectionError
                          message={
                            getApiErrorMessage(proposalsQuery.error) ||
                            "We couldn't load proposals."
                          }
                        />
                      </div>
                    ) : (proposalsQuery.data?.length ?? 0) === 0 ? (
                      <p className={`mt-2 ${mutedText}`}>No proposals yet.</p>
                    ) : (
                      <ul className="mt-2 divide-y divide-auth-green/10">
                        {proposalsQuery.data?.slice(0, 5).map((item) => (
                          <li key={item.id} className="py-2 text-sm">
                            <span className="font-medium text-auth-ink">
                              {item.project.title}
                            </span>{" "}
                            <span className="text-auth-muted">· {item.status}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {isEmployer && (
                <div className="mt-4">
                  <h3 className="text-sm font-semibold text-auth-ink">
                    Your jobs
                  </h3>
                  {jobsQuery.isLoading ? (
                    <p className={`mt-2 ${mutedText}`}>Loading jobs…</p>
                  ) : jobsQuery.isError ? (
                    <div className="mt-2">
                      <SectionError
                        message={
                          getApiErrorMessage(jobsQuery.error) ||
                          "We couldn't load your jobs."
                        }
                      />
                    </div>
                  ) : (jobsQuery.data?.length ?? 0) === 0 ? (
                    <p className={`mt-2 ${mutedText}`}>No jobs posted yet.</p>
                  ) : (
                    <ul className="mt-2 divide-y divide-auth-green/10">
                      {jobsQuery.data?.slice(0, 5).map((item) => (
                        <li key={item.id} className="py-2 text-sm">
                          <span className="font-medium text-auth-ink">
                            {item.title}
                          </span>{" "}
                          <span className="text-auth-muted">· {item.status}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {(isJobSeeker || isEmployer) && (
                <div className="mt-5">
                  <h3 className="text-sm font-semibold text-auth-ink">
                    Engagements
                  </h3>
                  {engagementsQuery.isLoading ? (
                    <p className={`mt-2 ${mutedText}`}>Loading engagements…</p>
                  ) : engagementsQuery.isError ? (
                    <div className="mt-2">
                      <SectionError
                        message={
                          getApiErrorMessage(engagementsQuery.error) ||
                          "We couldn't load engagements."
                        }
                      />
                    </div>
                  ) : (engagementsQuery.data?.length ?? 0) === 0 ? (
                    <p className={`mt-2 ${mutedText}`}>No engagements yet.</p>
                  ) : (
                    <ul className="mt-2 divide-y divide-auth-green/10">
                      {engagementsQuery.data?.slice(0, 5).map((item) => (
                        <li key={item.id} className="py-2 text-sm">
                          <span className="font-medium text-auth-ink">
                            Engagement
                          </span>{" "}
                          <span className="text-auth-muted">
                            · {item.status} · Started{" "}
                            {formatDateTime(item.startedAt)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </section>
          )}
        </div>

        <section className={cardClass} aria-label="Quick actions">
          <h2 className="font-display text-xl font-semibold text-auth-green">
            Quick actions
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/jobs" className={primaryButtonClass}>
              Browse jobs
            </Link>
            <Link href="/projects" className={primaryButtonClass}>
              Browse projects
            </Link>
            {isEmployer && (
              <>
                <Link
                  href="/employer/jobs/new"
                  className="inline-flex h-10 items-center justify-center rounded-full bg-auth-amber px-5 text-sm font-semibold text-auth-green transition hover:opacity-90"
                >
                  + Post a job
                </Link>
                <Link
                  href="/employer/projects/new"
                  className="inline-flex h-10 items-center justify-center rounded-full bg-auth-amber px-5 text-sm font-semibold text-auth-green transition hover:opacity-90"
                >
                  + Post a project
                </Link>
                <Link href="/employer/jobs" className={primaryButtonClass}>
                  My jobs
                </Link>
                <Link href="/employer/projects" className={primaryButtonClass}>
                  My projects
                </Link>
                <Link
                  href="/employer/organizations"
                  className={primaryButtonClass}
                >
                  My organizations
                </Link>
              </>
            )}
            {isAdmin && (
              <>
                <Link href="/admin" className={primaryButtonClass}>
                  Admin dashboard
                </Link>
                <Link
                  href="/admin/organizations"
                  className={primaryButtonClass}
                >
                  Organization verification
                </Link>
              </>
            )}
            <Link href="/account" className={primaryButtonClass}>
              Account settings
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
