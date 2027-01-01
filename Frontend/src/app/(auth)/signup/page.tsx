import type { Metadata } from "next";
import Image from "next/image";
import { CheckIcon } from "@/components/auth/auth-icons";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Create your account",
  description:
    "Create your Opportunity account to find work, build your profile, or hire talent.",
};

const highlights = [
  "Discover exciting opportunities",
  "Connect with growing organizations",
  "Build your professional future",
];

const desktopPhotoOverlay =
  "linear-gradient(180deg, rgba(22, 53, 42, 0) 35%, rgba(22, 53, 42, 0.88) 100%)";

const mobilePhotoOverlay =
  "linear-gradient(180deg, rgba(22, 53, 42, 0.6) 0%, rgba(22, 53, 42, 0.96) 100%)";

export default function SignupPage() {
  return (
    <main className="flex min-h-[calc(100svh-72px)] flex-col bg-auth-paper font-auth-body text-auth-ink lg:grid lg:min-h-[calc(100svh-96px)] lg:grid-cols-2">
      <aside
        aria-label="Why join Opportunity"
        className="relative hidden overflow-hidden bg-auth-green p-12 text-white lg:flex lg:flex-col lg:gap-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[480px] top-[-140px] size-[420px] rounded-full border border-[#e9a63c1f]"
        />

        <div className="relative z-10 flex w-full flex-col gap-[14px]">
          <p className="font-space-grotesk text-[10px] leading-4 tracking-[1.4px] text-auth-amber">
            JOIN THE COMMUNITY
          </p>
          <h2 className="max-w-[624px] font-display text-[40px] font-semibold leading-[50px] text-white">
            Your next opportunity starts here.
          </h2>
          <p className="max-w-[530px] text-[14px] leading-[23px] text-white/[0.72]">
            Discover jobs, showcase your skills, and connect with organizations that value your potential.
          </p>
        </div>

        <div className="relative h-[280px] w-full shrink-0 overflow-hidden rounded-[20px] bg-auth-green">
          <Image
            src="/auth/signup-hero.jpg"
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 624px, 0px"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: desktopPhotoOverlay }}
          />

          <div className="absolute bottom-5 left-5 flex w-[236px] flex-col gap-[5px] rounded-[14px] bg-white p-[14px] shadow-[0px_10px_28px_0px_#12241c2e]">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="size-[7px] shrink-0 rounded-full bg-[#4c7a5e]"
              />
              <span className="text-[12px] font-semibold leading-[17px] text-auth-ink">
                Profile preview
              </span>
            </div>
            <p className="text-[12px] font-medium leading-[17px] text-auth-ink">
              Mark Johnson
            </p>
            <p className="text-[11px] leading-4 text-auth-muted">
              Product Designer · Remote
            </p>
            <span className="w-fit rounded-full bg-[#e9a63c29] px-2 py-[3px] text-[10px] font-medium leading-[14px] text-[#6b4a12]">
              Open to work
            </span>
          </div>

          <div className="absolute right-5 top-5 flex w-[150px] flex-col gap-[2px] rounded-xl bg-[#16352ae0] px-[14px] py-3">
            <p className="font-auth-display text-[18px] font-bold leading-6 text-white">
              2 min
            </p>
            <p className="text-[10px] leading-[14px] text-white/[0.65]">
              to get started
            </p>
          </div>
        </div>

        <ul className="flex flex-col gap-[10px]">
          {highlights.map((highlight) => (
            <li key={highlight} className="flex items-center gap-[10px]">
              <span className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-[#e9a63c29]">
                <CheckIcon className="size-[10px]" />
              </span>
              <span className="text-[13px] leading-5 text-white/[0.85]">
                {highlight}
              </span>
            </li>
          ))}
        </ul>

        <div className="relative z-10 flex h-[280px] w-full shrink-0 items-center overflow-hidden rounded-[16px] bg-auth-green pl-6 pr-[37%] text-white xl:pl-8 2xl:pl-10">
          <Image
            src="/auth/explore-flight.svg"
            alt=""
            width={441}
            height={416}
            aria-hidden="true"
            className="pointer-events-none absolute right-[2%] top-1/2 h-auto w-[34%] max-w-none -translate-y-1/2 select-none"
          />
          <div className="relative z-10 flex flex-col gap-[6px] xl:gap-[10px]">
            <p className="font-mono text-[9px] font-bold leading-4 tracking-[1.4px] text-auth-amber xl:text-[10px] xl:tracking-[1.8px]">
              OPPORTUNITY
            </p>
            <h3 className="font-display text-[22px] font-bold leading-[28px] text-white xl:text-[28px] xl:leading-[34px] 2xl:text-[34px] 2xl:leading-[40px]">
              Find your next move.
            </h3>
            <p className="font-auth-body text-[11px] leading-[17px] text-[#f4f3eedb] xl:text-[12px] xl:leading-[19px] 2xl:text-[13px] 2xl:leading-[20px]">
              Explore full-time roles and freelance projects in one place.
            </p>
          </div>
        </div>
      </aside>

      <section className="flex min-h-0 flex-1 flex-col bg-auth-paper lg:items-center lg:justify-center lg:px-12 lg:py-10">
        <div className="relative h-[140px] w-full shrink-0 overflow-hidden bg-auth-green lg:hidden">
          <Image
            src="/auth/signup-hero.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: mobilePhotoOverlay }}
          />
          <div className="relative z-10 flex h-full flex-col justify-end px-5 py-[18px]">
            <p className="font-auth-display text-[18px] font-semibold leading-6 text-white">
              Your next opportunity starts here.
            </p>
          </div>
        </div>

        <div className="flex w-full flex-1 flex-col px-6 pb-[22px] pt-[22px] lg:flex-none lg:p-0">
          <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col lg:flex-none">
            <SignupForm />
          </div>
        </div>
      </section>
    </main>
  );
}
