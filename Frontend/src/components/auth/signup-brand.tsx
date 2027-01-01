import Link from "next/link";

type SignupBrandProps = {
  variant: "hero" | "panel" | "mobile";
};

export function SignupBrand({ variant }: SignupBrandProps) {
  if (variant === "hero") {
    return (
      <Link
        href="/"
        aria-label="Opportunity home"
        className="relative z-10 flex h-9 w-fit items-center gap-[10px] rounded-lg text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-auth-amber font-auth-body text-[20px] font-bold leading-6 text-white">
          O
        </span>
        <span className="font-auth-display text-[20px] font-semibold leading-7">
          Opportunity
        </span>
        <span className="font-mono text-[10px] leading-4 tracking-[1.4px] text-white/[0.45]">
          EST. 2026
        </span>
      </Link>
    );
  }

  if (variant === "mobile") {
    return (
      <Link
        href="/"
        aria-label="Opportunity home"
        className="relative z-10 flex w-fit items-center gap-2 rounded-lg text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-auth-amber font-auth-body text-[15px] font-bold leading-[18px] text-white">
          O
        </span>
        <span className="font-auth-display text-[16px] font-semibold leading-[22px]">
          Opportunity
        </span>
      </Link>
    );
  }

  return (
    <Link
      href="/"
      aria-label="Opportunity home"
      className="flex w-fit items-center gap-2 rounded-lg text-auth-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-auth-green"
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-auth-amber font-auth-body text-[15px] font-bold leading-[18px] text-white">
        O
      </span>
      <span className="font-auth-display text-[17px] font-semibold leading-6">
        Opportunity
      </span>
    </Link>
  );
}
