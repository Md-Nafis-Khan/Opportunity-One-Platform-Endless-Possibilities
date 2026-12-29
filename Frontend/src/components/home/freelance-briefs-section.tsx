import Link from "next/link";

import { BriefCard } from "@/components/home/brief-card";
import { HomeArrowIcon } from "@/components/home/home-icons";
import type { BriefSummary } from "@/lib/home-stats";

type FreelanceBriefsSectionProps = {
  briefs: BriefSummary[] | null;
};

export function FreelanceBriefsSection({ briefs }: FreelanceBriefsSectionProps) {
  return (
    <section
      aria-labelledby="freelance-briefs-heading"
      className="w-full bg-auth-green font-auth-body text-white"
    >
      <div className="mx-auto w-full max-w-[1180px] px-6 py-14 sm:px-10 sm:py-16 lg:py-20 xl:px-0">
        <div className="flex flex-col gap-7 pb-9 sm:gap-8 sm:pb-10 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:pb-12">
          <div className="max-w-[720px]">
            <h2
              id="freelance-briefs-heading"
              className="font-display text-[40px] font-semibold leading-[1.04] tracking-[-0.025em] text-white sm:text-[52px] lg:text-[58px]"
            >
              Freelance briefs
            </h2>
            <span
              aria-hidden="true"
              className="mt-5 block h-[3px] w-14 rounded-full bg-auth-amber"
            />
            <p className="mt-5 max-w-[52ch] text-[16px] leading-7 text-white/[0.72]">
              Project-based work with clear scope, budgets, and deadlines.
            </p>
          </div>

          <Link
            href="/projects"
            className="inline-flex h-12 w-fit shrink-0 items-center gap-2.5 rounded-full bg-auth-amber px-6 font-auth-body text-[14px] font-semibold leading-5 text-auth-ink shadow-[0_10px_24px_-14px_rgba(0,0,0,0.55)] transition-[background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#f2b34f] hover:shadow-[0_14px_28px_-14px_rgba(0,0,0,0.6)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-auth-amber motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            Browse all briefs
            <HomeArrowIcon className="size-3.5" />
          </Link>
        </div>

        {briefs === null ? (
          <div role="status" className="border-y border-white/[0.15] py-9">
            <p className="font-display text-[22px] font-semibold leading-tight tracking-[-0.01em] text-white">
              Freelance briefs are unavailable right now.
            </p>
            <p className="mt-2 font-auth-body text-[14px] leading-6 text-white/[0.7]">
              Please try again later.
            </p>
          </div>
        ) : briefs.length === 0 ? (
          <div role="status" className="border-y border-white/[0.15] py-9">
            <p className="font-display text-[22px] font-semibold leading-tight tracking-[-0.01em] text-white">
              No open briefs yet.
            </p>
            <p className="mt-2 font-auth-body text-[14px] leading-6 text-white/[0.7]">
              Check back soon.
            </p>
          </div>
        ) : (
          <div className="border-t border-white/[0.15]">
            {briefs.map((brief) => (
              <BriefCard key={brief.id} brief={brief} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
