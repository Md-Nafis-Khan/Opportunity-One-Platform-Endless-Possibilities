import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AuthLogo } from "@/components/auth/auth-logo";
import { LoginForm } from "@/components/auth/login-form";
import { fetchJson, formatBoardCount } from "@/lib/home-stats";
import {
  ArrowUpRightIcon,
  BriefcaseIcon,
  BuildingIcon,
  QuoteIcon,
  UsersIcon,
} from "@/components/auth/auth-icons";

export const metadata: Metadata = {
  title: "Log in",
  description:
    "Log in to your Opportunity account to find jobs, apply and send proposals.",
};

export const instant = false;

const photoOverlay =
  "linear-gradient(180deg, rgba(22, 53, 42, 0.2) 0%, rgba(22, 53, 42, 0.4) 55%, rgba(22, 53, 42, 0.6) 100%)";

function readBoardTotal(body: unknown): number | null {
  if (typeof body !== "object" || body === null) return null;
  const record = body as Record<string, unknown>;
  if (typeof record.total === "number" && record.total >= 0) {
    return Math.trunc(record.total);
  }
  const meta = record.meta;
  if (typeof meta === "object" && meta !== null) {
    const total = (meta as Record<string, unknown>).total;
    if (typeof total === "number" && total >= 0) return Math.trunc(total);
  }
  return null;
}

function statLabel(
  count: number,
  singular: string,
  plural: string,
): string {
  return `${formatBoardCount(count)} ${count === 1 ? singular : plural}`;
}

export default async function LoginPage() {
  const [jobsBody, projectsBody, organizationsBody] = await Promise.all([
    fetchJson("/jobs?page=1&limit=1"),
    fetchJson("/projects?page=1&limit=1&status=OPEN"),
    fetchJson("/organizations/board?limit=1"),
  ]);

  const openJobs = readBoardTotal(jobsBody);
  const openBriefs = readBoardTotal(projectsBody);
  const organizations = readBoardTotal(organizationsBody);

  const panelStats = [
    openJobs !== null
      ? {
          label: statLabel(openJobs, "open job", "open jobs"),
          Icon: BriefcaseIcon,
        }
      : null,
    openBriefs !== null
      ? {
          label: statLabel(openBriefs, "open brief", "open briefs"),
          Icon: UsersIcon,
        }
      : null,
    organizations !== null
      ? {
          label: statLabel(
            organizations,
            "organization on the board",
            "organizations on the board",
          ),
          Icon: BuildingIcon,
        }
      : null,
  ].filter((stat) => stat !== null);
  return (
    <main className="min-h-svh bg-auth-paper font-auth-body text-auth-ink lg:grid lg:min-h-svh lg:grid-cols-2">
      <aside
        aria-label="Opportunity highlights"
        className="hidden bg-auth-paper p-4 lg:flex lg:min-h-[720px]"
      >
        <div className="relative flex w-full flex-col justify-between overflow-hidden rounded-[24px] bg-[#dde2dc] pb-10 pl-10 pr-6 pt-6">
          <Image
            src="/auth/login-desktop.jpg"
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: photoOverlay }}
          />

          <div className="relative z-10 flex h-9 items-center justify-end">
            <Link
              href="/projects"
              className="group inline-flex h-9 items-center gap-1.5 rounded-full border border-[#f6cb7ad9] bg-[#e9a63cf7] px-3.5 text-[13px] font-medium leading-5 text-[#2b1d06] transition-colors duration-150 hover:bg-auth-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Looking for freelance work?
              <ArrowUpRightIcon className="size-4 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="relative z-10 flex w-full flex-col gap-6">
            <div className="flex w-full flex-col gap-[10px] rounded-2xl border border-white/20 bg-white/[0.12] p-6 backdrop-blur-[10px]">
              <div className="flex size-8 items-center justify-center rounded-[10px] bg-white/10">
                <QuoteIcon className="size-5" />
              </div>
              <p className="text-[24px] font-semibold leading-8 text-white">
                One platform, endless possibilities.
              </p>
              <p className="text-[14px] leading-[22px] text-white/[0.78]">
                Find your next job or freelance project in minutes.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {panelStats.map(({ label, Icon }) => (
                <div
                  key={label}
                  className="flex h-[22px] items-center gap-1.5"
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="whitespace-nowrap text-[14px] font-medium leading-[22px] text-white">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>

      <section className="relative flex min-h-svh flex-col bg-auth-paper lg:min-h-[720px] lg:items-center lg:justify-center lg:px-10">
        <div className="relative h-[180px] w-full shrink-0 overflow-hidden lg:hidden">
          <Image
            src="/auth/login-mobile.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: photoOverlay }}
          />
          <AuthLogo
            tone="light"
            className="absolute left-6 top-5.5 z-10"
          />
        </div>

        <div className="absolute left-12 top-10 z-10 hidden lg:block">
          <AuthLogo />
        </div>

        <div className="-mt-6 flex w-full flex-1 flex-col items-center rounded-t-[24px] bg-auth-paper px-6 pb-10 pt-6 lg:mt-0 lg:flex-none lg:rounded-none lg:px-0 lg:pb-0 lg:pt-0">
          <div className="w-full max-w-100">
            <LoginForm />
          </div>
        </div>
      </section>
    </main>
  );
}
