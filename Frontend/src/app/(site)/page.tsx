import Image from "next/image";
import Link from "next/link";
import { HomeArrowIcon } from "@/components/home/home-icons";
import { BrowseByCategorySection } from "@/components/home/browse-by-category-section";
import { FaqSection } from "@/components/home/faq-section";
import { HomeSearchCard } from "@/components/home/home-search-card";
import { HomeStatsCard } from "@/components/home/home-stats-card";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { SiteFooter } from "@/components/layout/site-footer";
import { LatestJobsSection } from "@/components/home/latest-jobs-section";
import { OrganizationsOnBoardSection } from "@/components/home/organizations-on-board-section";
import { formatBoardCount, getHomeBoardData } from "@/lib/home-stats";

const COMMUNITY_INITIALS = ["IL", "TS", "JR", "JV", "SV"] as const;

export const instant = false;

export default async function Homepage() {
  const { stats, latestJobs, categories, organizations } =
    await getHomeBoardData();
  const socialProof =
    stats.organizations === null
      ? "Free for job seekers"
      : `Free for job seekers · ${formatBoardCount(stats.organizations)} ${stats.organizations === 1 ? "organization" : "organizations"} on the board`;

  return (
    <>
      <main className="flex flex-1 flex-col bg-auth-paper font-auth-body">
        <section
          aria-labelledby="home-hero-heading"
          className="paper-grid relative isolate w-full overflow-hidden bg-[#10c68c04] xl:min-h-241"
        >
          <div className="relative mx-auto flex w-full max-w-295 flex-col gap-10 px-6 py-10 sm:px-10 sm:py-14 xl:flex-row xl:items-start xl:gap-20 xl:px-0 xl:pb-16 xl:pt-37.5">
            <div className="flex w-full max-w-140 flex-col gap-6">
              <div className="flex h-4.5 items-center gap-3">
                <span aria-hidden="true" className="h-px w-10 bg-auth-amber" />
                <p className="text-[9px] font-normal uppercase leading-4 tracking-[0.18em] text-auth-muted sm:text-[11px]">
                  Jobs &amp; freelance work · worldwide
                </p>
              </div>
  
              <div className="flex flex-col items-start gap-2.5">
                <h1
                  id="home-hero-heading"
                  className="text-[38px] font-display font-semibold leading-[1.1] tracking-[-0.02em] text-auth-green sm:text-[52px] xl:text-[64px] xl:leading-[1.04]"
                >
                  <span className="block">One platform,</span>
                  <span className="block">endless</span>
                  <span className="block">possibilities.</span>
                </h1>
                <span
                  aria-hidden="true"
                  className="h-0.75 w-[94%] max-w-130 rounded-[2px] bg-auth-amber"
                />
              </div>
  
              <p className="text-[15px] font-normal leading-6 text-auth-muted xl:w-125 xl:text-[16px] xl:leading-6.5">
                Find a job, hire a freelancer, or post your first brief.
                Opportunity keeps vacancies, projects and applications on one
                board instead of scattered across group chats and personal
                networks.
              </p>
  
              <HomeSearchCard />
  
              <div className="flex flex-col gap-10">
                <div className="flex flex-wrap items-center gap-4">
                  <Link
                    href="/jobs"
                    className="inline-flex h-10 w-37.5 items-center justify-center gap-2 rounded-full border border-[#12241c1a] bg-white text-[15px] font-semibold leading-5.5 text-auth-green transition-colors hover:bg-[#f9f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green xl:w-40"
                  >
                    Browse jobs
                    <HomeArrowIcon className="size-3.5 text-auth-green" />
                  </Link>
                  <Link
                    href="/projects"
                    className="inline-flex h-7 items-center text-[13px] font-normal leading-5.5 text-auth-ink underline decoration-from-font underline-offset-2 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-auth-green xl:text-[15px]"
                  >
                    See freelance briefs
                  </Link>
                </div>
  
                <div className="flex items-center gap-3">
                  <div className="flex items-center" aria-hidden="true">
                    {COMMUNITY_INITIALS.map((initials, index) => (
                      <span
                        key={initials}
                        style={{ zIndex: COMMUNITY_INITIALS.length - index }}
                        className={`relative flex size-9 items-center justify-center rounded-full border-2 border-white bg-auth-green text-[11px] font-semibold leading-[15.4px] text-white ${
                          index === COMMUNITY_INITIALS.length - 1
                            ? ""
                            : "-mr-2.5"
                        }`}
                      >
                        {initials}
                      </span>
                    ))}
                  </div>
                  <p className="text-[13px] font-normal leading-4.5 text-auth-muted">
                    {socialProof}
                  </p>
                </div>
              </div>
            </div>
  
            <div className="relative hidden xl:block xl:h-171 xl:w-135 xl:shrink-0 xl:pt-6">
              <div className="relative h-155 w-125 overflow-hidden rounded-[14px] shadow-[0_12px_32px_#12241c1f]">
                <Image
                  src="/home/hero-collaboration.png"
                  alt="People collaborating around a laptop"
                  fill
                  priority
                  sizes="500px"
                  className="object-cover"
                />
              </div>
              <HomeStatsCard
                stats={stats}
                className="absolute left-10 top-113 w-105"
              />
            </div>
          </div>
        </section>
  
        <LatestJobsSection jobs={latestJobs} />
        <BrowseByCategorySection categories={categories} />
        <OrganizationsOnBoardSection organizations={organizations} />
        <HowItWorksSection />
        <FaqSection />
      </main>
      <SiteFooter />
    </>
  );
}
