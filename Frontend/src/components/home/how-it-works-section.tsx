"use client";

import Link from "next/link";
import { useId, useState, type KeyboardEvent } from "react";

import { HomeArrowIcon } from "@/components/home/home-icons";
import { cn } from "@/lib/utils";

type Audience = "seeker" | "hiring";

type Step = {
  title: string;
  description: string;
};

type AudienceContent = {
  label: string;
  steps: [Step, Step, Step];
  cta: {
    href: string;
    label: string;
  };
};

const AUDIENCE_ORDER: Audience[] = ["seeker", "hiring"];

const CONTENT: Record<Audience, AudienceContent> = {
  seeker: {
    label: "I'm looking for work",
    steps: [
      {
        title: "Build your profile",
        description:
          "Show your skills, experience, and portfolio in one place employers can find.",
      },
      {
        title: "Find work that fits",
        description:
          "Browse jobs and freelance briefs, filtering by role, location, and job type.",
      },
      {
        title: "Apply and get hired",
        description:
          "Send applications or proposals, track their status, and take the next step.",
      },
    ],
    cta: {
      href: "/jobs",
      label: "Browse jobs",
    },
  },
  hiring: {
    label: "I'm hiring",
    steps: [
      {
        title: "Set up your organization",
        description:
          "Create an organization profile and get verified to post opportunities.",
      },
      {
        title: "Post a job or brief",
        description:
          "Describe the role or project, set your requirements, and publish it to the board.",
      },
      {
        title: "Review and hire",
        description:
          "Compare applicants and proposals, shortlist your favourites, and agree on terms.",
      },
    ],
    cta: {
      href: "/jobs",
      label: "Post a job",
    },
  },
};

export function HowItWorksSection() {
  const [audience, setAudience] = useState<Audience>("seeker");
  const baseId = useId();
  const headingId = `${baseId}-heading`;
  const panelId = `${baseId}-panel`;
  const activeContent = CONTENT[audience];

  function getTabId(value: Audience) {
    return `${baseId}-tab-${value}`;
  }

  function handleTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % AUDIENCE_ORDER.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + AUDIENCE_ORDER.length) % AUDIENCE_ORDER.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = AUDIENCE_ORDER.length - 1;
    }

    if (nextIndex === null) return;

    event.preventDefault();
    const nextAudience = AUDIENCE_ORDER[nextIndex];
    setAudience(nextAudience);
    document.getElementById(getTabId(nextAudience))?.focus();
  }

  return (
    <section
      aria-labelledby={headingId}
      className="w-full border-y border-[#12241c14] bg-white font-auth-body"
    >
      <div className="mx-auto w-full max-w-[1180px] px-6 py-12 sm:px-10 sm:py-14 lg:py-16 xl:px-0">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-10 bg-auth-amber" />
              <p className="text-[11px] font-normal uppercase leading-4 tracking-[0.18em] text-auth-muted">
                How it works
              </p>
            </div>
            <h2
              id={headingId}
              className="font-display text-[30px] font-semibold leading-tight tracking-[-0.02em] text-auth-green sm:text-[40px]"
            >
              Three steps from here to hired.
            </h2>
            <p className="max-w-[560px] text-[14px] leading-6 text-auth-muted sm:text-[15px]">
              Whether you&apos;re looking for your next role or building a team,
              Opportunity keeps every step on one board.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Choose how you want to use Opportunity"
            className="inline-flex w-full shrink-0 rounded-full border border-[#12241c1a] bg-auth-paper p-1 sm:w-auto"
          >
            {AUDIENCE_ORDER.map((value, index) => {
              const selected = audience === value;

              return (
                <button
                  key={value}
                  id={getTabId(value)}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={panelId}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setAudience(value)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={cn(
                    "inline-flex h-10 flex-1 items-center justify-center whitespace-nowrap rounded-full px-4 text-[13px] font-semibold leading-5 transition-[background-color,color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green motion-reduce:transition-none sm:flex-none sm:px-5",
                    selected
                      ? "bg-auth-green text-white shadow-[0_1px_2px_#12241c26]"
                      : "text-auth-muted hover:text-auth-green",
                  )}
                >
                  {CONTENT[value].label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={getTabId(audience)}
          tabIndex={0}
          className="mt-8 rounded-[18px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-auth-green sm:mt-10"
        >
          <div
            key={audience}
            className="animate-in fade-in-0 slide-in-from-bottom-1 duration-200 motion-reduce:animate-none"
          >
            <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {activeContent.steps.map((step, index) => (
                <li
                  key={step.title}
                  className="flex min-h-[178px] flex-col gap-4 rounded-[16px] border border-[#e8e4dd] bg-white p-6 shadow-[0_1px_1px_#0000000a]"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-display text-[32px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-auth-amber">
                      0{index + 1}
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-px flex-1 bg-[#12241c14]"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <h3 className="font-display text-[20px] font-semibold leading-tight tracking-[-0.015em] text-auth-green sm:text-[22px]">
                      {step.title}
                    </h3>
                    <p className="text-[14px] leading-6 text-auth-muted">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-6 flex justify-end">
              <Link
                href={activeContent.cta.href}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-auth-green px-5 text-[14px] font-semibold leading-5 text-white transition-colors duration-150 hover:bg-[#1c4336] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green motion-reduce:transition-none sm:w-auto"
              >
                {activeContent.cta.label}
                <HomeArrowIcon className="size-3.5 text-auth-amber" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
