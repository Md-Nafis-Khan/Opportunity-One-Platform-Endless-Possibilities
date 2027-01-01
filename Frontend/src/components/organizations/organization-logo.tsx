"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

type OrganizationLogoProps = {
  name: string;
  logo: string | null;
  className?: string;
};

export function OrganizationLogo({
  name,
  logo,
  className,
}: OrganizationLogoProps) {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!logo) return;

    let active = true;
    const image = new Image();
    image.onload = () => {
      if (active) setLoadedSrc(logo);
    };
    image.onerror = () => {
      if (active) setLoadedSrc(null);
    };
    image.src = logo;

    return () => {
      active = false;
    };
  }, [logo]);

  const showImage = Boolean(logo) && loadedSrc === logo;

  return (
    <span
      className={cn(
        "relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-auth-green font-display text-[15px] font-semibold text-white",
        className,
      )}
    >
      {showImage && logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logo}
          alt=""
          className="size-full bg-white object-contain p-1.5"
        />
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}
    </span>
  );
}
