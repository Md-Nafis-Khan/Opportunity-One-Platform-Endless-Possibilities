import { OrganizationLogo } from "@/components/organizations/organization-logo";
import type { OrganizationSummary } from "@/lib/home-stats";

function OrganizationCard({ organization }: { organization: OrganizationSummary }) {
  const roleLabel =
    organization.openRoles === 1 ? "open role" : "open roles";

  return (
    <article className="flex min-h-[148px] flex-col justify-between rounded-[12px] border border-[#e8e4dd] bg-white p-5">
      <OrganizationLogo name={organization.name} logo={organization.logo} />

      <div className="flex flex-col gap-1.5">
        <h3 className="font-display text-[18px] font-semibold leading-snug tracking-[-0.015em] text-auth-green">
          {organization.name}
        </h3>
        <p className="flex items-baseline gap-2 font-auth-body">
          <span
            className={`font-display text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums ${
              organization.openRoles > 0 ? "text-auth-green" : "text-auth-muted"
            }`}
          >
            {organization.openRoles}
          </span>
          <span className="text-[12px] leading-4 text-auth-muted">
            {roleLabel}
          </span>
        </p>
      </div>
    </article>
  );
}

type OrganizationsOnBoardSectionProps = {
  organizations: OrganizationSummary[] | null;
};

export function OrganizationsOnBoardSection({
  organizations,
}: OrganizationsOnBoardSectionProps) {
  return (
    <section
      aria-labelledby="organizations-on-board-heading"
      className="w-full border-t border-[#12241c14] bg-auth-paper font-auth-body"
    >
      <div className="mx-auto w-full max-w-[1180px] px-6 py-12 sm:px-10 sm:py-14 lg:py-16 xl:px-0">
        <div className="mb-7 flex flex-col gap-3 sm:mb-8">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-10 bg-auth-amber" />
            <p className="text-[11px] font-normal uppercase leading-4 tracking-[0.18em] text-auth-muted">
              Who&apos;s hiring
            </p>
          </div>
          <h2
            id="organizations-on-board-heading"
            className="font-display text-[34px] font-semibold leading-tight tracking-[-0.02em] text-auth-green sm:text-[42px] lg:text-[46px]"
          >
            Organizations on the board
          </h2>
          <p className="text-[14px] leading-6 text-auth-muted">
            Meet the teams hiring on Opportunity and see their live open roles.
          </p>
        </div>

        {organizations === null ? (
          <div
            role="status"
            className="rounded-[16px] border border-[#e8e4dd] bg-white p-8 text-center text-[15px] leading-6 text-auth-muted"
          >
            Organizations are unavailable right now. Please try again later.
          </div>
        ) : organizations.length === 0 ? (
          <div
            role="status"
            className="rounded-[16px] border border-[#e8e4dd] bg-white p-8 text-center text-[15px] leading-6 text-auth-muted"
          >
            No organizations on the board yet. Check back soon.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {organizations.map((organization) => (
              <OrganizationCard
                key={organization.id}
                organization={organization}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
