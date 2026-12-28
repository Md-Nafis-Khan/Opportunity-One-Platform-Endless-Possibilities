import Link from "next/link";
import { cn } from "@/lib/utils";
import { AmberDotIcon } from "@/components/auth/auth-icons";

type AuthLogoProps = {
  tone?: "dark" | "light";
  className?: string;
};

export function AuthLogo({ tone = "dark", className }: AuthLogoProps) {
  return (
    <Link
      href="/"
      aria-label="Opportunity home"
      className={cn(
        "inline-flex w-fit items-center gap-[10px] rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4",
        tone === "light"
          ? "text-white focus-visible:outline-white"
          : "text-auth-green focus-visible:outline-auth-green",
        className,
      )}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-auth-amber text-white">
        <span className="font-auth-body text-[18px] font-medium leading-[25.2px]">
          O
        </span>
      </span>
      <span className="font-auth-display text-[24px] font-medium leading-8">
        Opportunity
      </span>
      <AmberDotIcon className="size-1.5 shrink-0" />
    </Link>
  );
}
