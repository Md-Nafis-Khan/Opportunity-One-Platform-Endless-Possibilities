import Link from "next/link";

import { HomeAmberDotIcon } from "@/components/home/home-icons";

const BROWSE_LINKS = [
  { href: "/jobs", label: "Jobs" },
  { href: "/projects", label: "Projects" },
  { href: "/organizations", label: "Organizations" },
] as const;

const ACCOUNT_LINKS = [
  { href: "/login", label: "Log in" },
  { href: "/signup", label: "Join" },
] as const;

export function SiteFooter() {
  return (
    <footer className="w-full bg-auth-green font-auth-body text-white">
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-6 px-6 py-6 sm:gap-12 sm:px-10 xl:px-0">
        <div className="flex flex-col gap-2">
          <Link
            href="/"
            aria-label="Opportunity home"
            className="inline-flex w-fit items-center gap-[10px] rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-auth-amber">
              <span className="text-[18px] font-medium leading-[25.2px] text-white">
                O
              </span>
            </span>
            <span className="font-auth-display text-[24px] font-medium leading-8 text-white">
              Opportunity
            </span>
            <HomeAmberDotIcon className="size-1.5 shrink-0" />
          </Link>
          <p className="text-[11px] font-normal leading-[15.4px] text-white/55">
            © 2026 Opportunity. All rights reserved.
          </p>
        </div>

        <div className="flex gap-14 sm:gap-[72px]">
          <div className="flex flex-col gap-[5px]">
            <p className="text-[12px] font-semibold leading-[16.8px] text-white/60">
              Browse
            </p>
            <div className="flex flex-col gap-1 sm:flex-row sm:gap-5">
              {BROWSE_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="inline-flex h-7 items-center whitespace-nowrap text-[12px] font-normal leading-[22px] text-white transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-[5px]">
            <p className="text-[12px] font-semibold leading-[16.8px] text-white/60">
              Account
            </p>
            <div className="flex flex-col gap-1 sm:flex-row sm:gap-5">
              {ACCOUNT_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="inline-flex h-7 items-center whitespace-nowrap text-[12px] font-normal leading-[22px] text-white transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
