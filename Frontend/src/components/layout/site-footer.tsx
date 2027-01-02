import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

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

const footerLinkClass =
  "inline-flex min-h-8 items-center whitespace-nowrap text-[13px] font-normal leading-5 text-white/85 transition-colors hover:text-auth-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-amber";

const footerHeadingClass =
  "text-[11px] font-semibold uppercase leading-4 tracking-[0.16em] text-white/55";

const contactRowClass =
  "flex items-start gap-2.5 text-[13px] leading-5 text-white/80";

const contactLinkClass = `${contactRowClass} transition-colors hover:text-auth-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-amber`;

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5h1.65V3.6c-.3-.04-1.3-.13-2.45-.13-2.43 0-4.1 1.48-4.1 4.2v2.33H7.4V13h2.75v8h3.35Z" />
    </svg>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.966-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.626.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M6.94 8.5H3.56V20.5h3.38V8.5ZM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92ZM20.44 13.2c0-3.02-1.61-4.93-4.2-4.93-1.94 0-2.8 1.07-3.29 1.82V8.5H9.56c.04.92 0 12 0 12h3.39v-6.7c0-.36.03-.72.13-.98.29-.72.95-1.46 2.06-1.46 1.45 0 2.03 1.1 2.03 2.72v6.42h3.27v-7.3Z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  {
    label: "Opportunity on Facebook",
    href: "https://www.facebook.com/",
    Icon: FacebookIcon,
  },
  {
    label: "Opportunity on WhatsApp",
    href: "https://wa.me/8801700000000",
    Icon: WhatsAppIcon,
  },
  {
    label: "Opportunity on LinkedIn",
    href: "https://www.linkedin.com/",
    Icon: LinkedInIcon,
  },
] as const;

function FooterLinkGroup({
  title,
  links,
}: {
  title: string;
  links: ReadonlyArray<{ href: string; label: string }>;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <p className={footerHeadingClass}>{title}</p>
      <ul className="flex flex-col gap-1">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={footerLinkClass}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function FooterYear() {
  await connection();
  return <>{new Date().getFullYear()}</>;
}

export function SiteFooter() {

  return (
    <footer className="w-full border-t border-auth-amber/30 bg-auth-green font-auth-body text-auth-paper">
      <div className="mx-auto w-full max-w-[1180px] px-6 py-10 sm:px-10 sm:py-12 xl:px-0">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-10">
          <div className="flex flex-col gap-3">
            <Link
              href="/"
              aria-label="Opportunity home"
              className="inline-flex w-fit items-center gap-[10px] rounded-lg text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-auth-amber"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-auth-amber">
                <span className="font-auth-body text-[18px] font-medium leading-[25.2px] text-white">
                  O
                </span>
              </span>
              <span className="font-auth-display text-[24px] font-medium leading-8 text-white">
                Opportunity
              </span>
              <HomeAmberDotIcon className="size-1.5 shrink-0" />
            </Link>
            <p className="max-w-xs text-[13px] leading-5 text-white/65">
              One platform for jobs and freelance briefs — find your next role,
              hire talent, and keep everything on one board.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:gap-10">
            <FooterLinkGroup title="Browse" links={BROWSE_LINKS} />
            <FooterLinkGroup title="Account" links={ACCOUNT_LINKS} />
          </div>

          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2.5">
              <p className={footerHeadingClass}>Contact</p>
              <ul className="flex flex-col gap-2">
                <li>
                  <a
                    href="mailto:hello@opportunity.example"
                    className={contactLinkClass}
                  >
                    <Mail
                      aria-hidden="true"
                      className="mt-0.5 size-3.5 shrink-0 text-auth-amber"
                    />
                    <span>hello@opportunity.example</span>
                  </a>
                </li>
                <li>
                  <a
                    href="tel:+8801700000000"
                    className={contactLinkClass}
                  >
                    <Phone
                      aria-hidden="true"
                      className="mt-0.5 size-3.5 shrink-0 text-auth-amber"
                    />
                    <span>+880 1700 000 000</span>
                  </a>
                </li>
                <li>
                  <address
                    className={`not-italic ${contactRowClass}`}
                  >
                    <MapPin
                      aria-hidden="true"
                      className="mt-0.5 size-3.5 shrink-0 text-auth-amber"
                    />
                    <span>
                      House 12, Road 5, Banani, Dhaka 1213, Bangladesh
                    </span>
                  </address>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-2.5">
              <p className={footerHeadingClass}>Follow us</p>
              <div className="flex items-center gap-2.5">
                {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex size-9 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white/85 transition-colors hover:border-auth-amber hover:bg-auth-amber hover:text-auth-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-amber"
                  >
                    <Icon className="size-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-[11px] leading-4 text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            ©{" "}
            <Suspense fallback={null}>
              <FooterYear />
            </Suspense>{" "}
            Opportunity. All rights reserved.
          </p>
          <p>One platform, endless possibilities.</p>
        </div>
      </div>
    </footer>
  );
}
