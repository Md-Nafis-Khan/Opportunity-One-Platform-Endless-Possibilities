"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AmberDotIcon } from "@/components/auth/auth-icons";
import {
  ChevronDownIcon,
  CloseIcon,
  LogOutIcon,
  MenuIcon,
} from "@/components/layout/navbar-icons";
import { NotificationBell } from "@/components/layout/notification-bell";
import { logout as clearAuthSession } from "@/helpers/authHelper";
import { roleLabel, type SessionUser } from "@/lib/account";
import { cn } from "@/lib/utils";
import { NotificationServiceInstance } from "@/Resources/Notification/Services/NotificationServices";

const NAV_LINKS = [
  { href: "/jobs", label: "Jobs" },
  { href: "/projects", label: "Projects" },
  { href: "/organizations", label: "Organizations" },
] as const;

const ACCOUNT_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/profile", label: "Profile" },
  { href: "/account", label: "Account" },
  { href: "/messages", label: "Messages" },
  { href: "/notifications", label: "Notifications" },
] as const;

function isActivePath(pathname: string | null, href: string) {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getAccountHandle(user: SessionUser) {
  const localPart = user.email.split("@")[0]?.trim();
  return localPart || user.email || "Account";
}

function getInitial(user: SessionUser) {
  return (getAccountHandle(user)[0] ?? "U").toUpperCase();
}

function Brand({
  onNavigate,
  className,
}: {
  onNavigate?: () => void;
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="Opportunity home"
      onClick={onNavigate}
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-[10px] rounded-lg text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white",
        className,
      )}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-nav-amber">
        <span className="font-auth-body text-[18px] font-medium leading-[25.2px] text-white">
          O
        </span>
      </span>
      <span className="font-auth-display text-[24px] font-medium leading-8 lg:font-display lg:font-bold">
        Opportunity
      </span>
      <AmberDotIcon className="size-1.5 shrink-0" />
    </Link>
  );
}

function Avatar({
  user,
  size = "sm",
}: {
  user: SessionUser;
  size?: "sm" | "lg";
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-nav-amber font-semibold text-nav-green",
        size === "sm" ? "size-8 text-[13px]" : "size-10 text-sm",
      )}
    >
      {getInitial(user)}
    </span>
  );
}

type NavbarShellProps = {
  user: SessionUser | null;
};

export function NavbarShell({ user }: NavbarShellProps) {
  const pathname = usePathname();
  const unreadQuery = useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: () => NotificationServiceInstance.getUnreadCount(),
    enabled: Boolean(user),
    refetchInterval: 30_000,
  });
  const unreadCount = unreadQuery.data?.unreadCount ?? 0;
  const headerRef = useRef<HTMLElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);
  const mobileButtonRef = useRef<HTMLButtonElement>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  // Only the visible (desktop or mobile) bell may own the open panel;
  // the CSS-hidden instance must stay closed or its outside-click handler
  // closes the panel on pointerdown before click navigation can fire.
  const [bellOpenFor, setBellOpenFor] = useState<"desktop" | "mobile" | null>(
    null,
  );
  const [lastPathname, setLastPathname] = useState(pathname);

  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setAccountOpen(false);
    setMobileOpen(false);
    setBellOpenFor(null);
  }

  function handleBellOpenChange(slot: "desktop" | "mobile", next: boolean) {
    setBellOpenFor(next ? slot : null);
    if (next) {
      setAccountOpen(false);
      setMobileOpen(false);
    }
  }

  useEffect(() => {
    if (!accountOpen && !mobileOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) {
        setAccountOpen(false);
        setMobileOpen(false);
        setBellOpenFor(null);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [accountOpen, mobileOpen]);

  useEffect(() => {
    if (!accountOpen && !mobileOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      const wasMobileOpen = mobileOpen;
      setAccountOpen(false);
      setMobileOpen(false);
      (wasMobileOpen ? mobileButtonRef : accountButtonRef).current?.focus();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [accountOpen, mobileOpen]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    function handleChange(event: MediaQueryListEvent) {
      setBellOpenFor(null);
      if (event.matches) {
        setMobileOpen(false);
      } else {
        setAccountOpen(false);
      }
    }

    desktop.addEventListener("change", handleChange);
    return () => desktop.removeEventListener("change", handleChange);
  }, []);

  function closeMenus() {
    setAccountOpen(false);
    setMobileOpen(false);
    setBellOpenFor(null);
  }

  function handleLogout() {
    clearAuthSession();
    window.location.replace("/");
  }

  const role = user ? roleLabel(user.role) : null;
  const roleLinks: { href: string; label: string }[] =
    user?.role === "EMPLOYER"
      ? [
          { href: "/employer/jobs/new", label: "+ Post a job" },
          { href: "/employer/projects/new", label: "+ Post a project" },
          { href: "/employer/jobs", label: "My jobs" },
          { href: "/employer/projects", label: "My projects" },
          { href: "/employer/organizations", label: "My organizations" },
        ]
      : user?.role === "JOB_SEEKER"
        ? [
            { href: "/applications", label: "My applications" },
            { href: "/saved-opportunities", label: "Saved opportunities" },
          ]
        : user?.role === "ADMIN"
          ? [
              { href: "/admin", label: "Admin dashboard" },
              { href: "/admin/organizations", label: "Approve & verify orgs" },
              { href: "/admin/users", label: "User management" },
            ]
          : [];

  const accountLinks = user ? [...ACCOUNT_LINKS, ...roleLinks] : [];

  return (
    <header
      ref={headerRef}
      className="relative z-40 bg-nav-green font-body text-white"
    >
      <div className="px-6">
        <div className="mx-auto flex h-[72px] w-full max-w-[1180px] items-center justify-between gap-6 lg:h-24">
          <div className="flex min-w-0 items-center gap-8">
            <Brand onNavigate={closeMenus} />
            <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
              {NAV_LINKS.map((link) => {
                const active = isActivePath(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex h-7 items-center whitespace-nowrap text-[15px] font-semibold leading-[22px] transition-opacity focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white",
                      active
                        ? "text-white underline decoration-nav-amber decoration-2 underline-offset-[6px]"
                        : "text-white opacity-80 hover:opacity-100",
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="hidden shrink-0 items-center gap-5 lg:flex">
            {user ? (
              <>
                <NotificationBell
                  unreadCount={unreadCount}
                  open={bellOpenFor === "desktop"}
                  onOpenChange={(next) =>
                    handleBellOpenChange("desktop", next)
                  }
                  idPrefix="desktop"
                  className="hidden lg:block"
                />
                <div className="relative">
                <button
                  ref={accountButtonRef}
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={accountOpen}
                  aria-controls="account-menu"
                  onClick={() => {
                    setBellOpenFor(null);
                    setMobileOpen(false);
                    setAccountOpen((open) => !open);
                  }}
                  className="flex h-11 items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.06] pl-1.5 pr-3 text-left text-white transition-colors hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-amber"
                >
                  <Avatar user={user} />
                  <span className="flex min-w-0 flex-col">
                    <span className="max-w-[150px] truncate text-[13px] font-semibold leading-[18px]">
                      {getAccountHandle(user)}
                    </span>
                    <span className="text-[11px] leading-[14px] text-white/70">
                      {role}
                    </span>
                  </span>
                  <ChevronDownIcon
                    className={cn(
                      "size-4 shrink-0 text-white/80 transition-transform duration-150",
                      accountOpen && "rotate-180",
                    )}
                  />
                </button>

                {accountOpen && (
                  <div
                    id="account-menu"
                    role="menu"
                    aria-label="Account"
                    className="absolute right-0 top-[calc(100%+10px)] z-50 w-72 rounded-2xl border border-[#12241c14] bg-white p-2 text-auth-ink shadow-[0_18px_50px_-12px_rgba(9,28,21,0.45)]"
                  >
                    <div className="flex items-center gap-3 rounded-xl bg-[#f6f7f3] px-3 py-2.5">
                      <Avatar user={user} size="lg" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold leading-5 text-auth-green">
                          {getAccountHandle(user)}
                        </p>
                        <p className="truncate text-xs leading-[18px] text-auth-muted">
                          {user.email}
                        </p>
                        <span className="mt-1 inline-flex rounded-full bg-[#e8efe9] px-2 py-0.5 text-[11px] font-semibold uppercase leading-4 tracking-wide text-auth-green">
                          {role}
                        </span>
                      </div>
                    </div>

                    <div className="my-1.5 h-px bg-[#12241c14]" />

                    <nav aria-label="Account navigation">
                      <ul className="flex flex-col">
                        {accountLinks.map((link) => {
                          const active = isActivePath(pathname, link.href);
                          return (
                            <li key={link.href}>
                              <Link
                                href={link.href}
                                role="menuitem"
                                aria-current={active ? "page" : undefined}
                                onClick={closeMenus}
                                className={cn(
                                  "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium leading-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-auth-green",
                                  active
                                    ? "bg-auth-green/10 text-auth-green"
                                    : "text-auth-ink hover:bg-[#f6f7f3]",
                                )}
                              >
                                <span>{link.label}</span>
                                {link.href === "/notifications" &&
                                  unreadCount > 0 && (
                                    <span
                                      aria-label={`${unreadCount} unread notifications`}
                                      className="inline-flex min-w-5 items-center justify-center rounded-full bg-auth-amber px-1.5 py-0.5 text-[11px] font-semibold leading-4 text-white"
                                    >
                                      {unreadCount > 99 ? "99+" : unreadCount}
                                    </span>
                                  )}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </nav>

                    <div className="my-1.5 h-px bg-[#12241c14]" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium leading-5 text-auth-ink transition-colors hover:bg-[#fdf2f1] hover:text-auth-danger focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-auth-danger"
                    >
                      <LogOutIcon className="size-4 shrink-0" />
                      Sign out
                    </button>
                  </div>
                )}
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex h-7 items-center whitespace-nowrap text-[15px] font-normal leading-[22px] text-white transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex h-10 w-24 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-nav-amber text-[15px] font-semibold leading-[22px] text-nav-green transition-colors hover:bg-[#f2b452] active:bg-[#dc9a34] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Join
                </Link>
              </>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1 lg:hidden">
            {user && (
              <NotificationBell
                unreadCount={unreadCount}
                open={bellOpenFor === "mobile"}
                onOpenChange={(next) =>
                  handleBellOpenChange("mobile", next)
                }
                idPrefix="mobile"
              />
            )}
            <button
              ref={mobileButtonRef}
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              onClick={() => {
                setBellOpenFor(null);
                setMobileOpen((open) => !open);
                setAccountOpen(false);
              }}
              className="-mr-2.5 flex size-11 shrink-0 items-center justify-center rounded-xl text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {mobileOpen ? (
                <CloseIcon className="size-6" />
              ) : (
                <MenuIcon className="size-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-white/10 bg-nav-green px-6 pb-6 pt-2 lg:hidden"
        >
          <div className="mx-auto w-full max-w-[1180px]">
            <nav aria-label="Mobile primary">
              <ul className="flex flex-col">
                {NAV_LINKS.map((link) => {
                  const active = isActivePath(pathname, link.href);
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        aria-current={active ? "page" : undefined}
                        onClick={closeMenus}
                        className={cn(
                          "flex min-h-12 items-center border-b border-white/10 text-[15px] font-semibold leading-[22px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white",
                          active
                            ? "text-white"
                            : "text-white/80 hover:text-white",
                        )}
                      >
                        <span
                          className={cn(
                            active &&
                              "underline decoration-nav-amber decoration-2 underline-offset-[6px]",
                          )}
                        >
                          {link.label}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {user ? (
              <>
                <div className="mt-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3">
                  <Avatar user={user} size="lg" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold leading-5 text-white">
                      {getAccountHandle(user)}
                    </p>
                    <p className="truncate text-xs leading-[18px] text-white/70">
                      {user.email}
                    </p>
                    <span className="mt-1 inline-flex rounded-full bg-nav-amber/15 px-2 py-0.5 text-[11px] font-semibold uppercase leading-4 tracking-wide text-nav-amber">
                      {role}
                    </span>
                  </div>
                </div>

                <nav aria-label="Mobile account" className="mt-4">
                  <ul className="flex flex-col">
                    {accountLinks.map((link) => {
                      const active = isActivePath(pathname, link.href);
                      return (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            aria-current={active ? "page" : undefined}
                            onClick={closeMenus}
                            className={cn(
                              "flex min-h-12 items-center justify-between border-b border-white/10 text-[15px] font-semibold leading-[22px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white",
                              active
                                ? "text-white"
                                : "text-white/80 hover:text-white",
                            )}
                          >
                            <span
                              className={cn(
                                active &&
                                  "underline decoration-nav-amber decoration-2 underline-offset-[6px]",
                              )}
                            >
                              {link.label}
                            </span>
                            {link.href === "/notifications" &&
                              unreadCount > 0 && (
                                <span
                                  aria-label={`${unreadCount} unread notifications`}
                                  className="inline-flex min-w-5 items-center justify-center rounded-full bg-nav-amber px-1.5 py-0.5 text-[11px] font-semibold leading-4 text-nav-green"
                                >
                                  {unreadCount > 99 ? "99+" : unreadCount}
                                </span>
                              )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </nav>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/25 text-[15px] font-semibold leading-[22px] text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <LogOutIcon className="size-4 shrink-0" />
                  Sign out
                </button>
              </>
            ) : (
              <div className="mt-5 flex flex-col gap-3">
                <Link
                  href="/login"
                  onClick={closeMenus}
                  className="flex h-12 items-center justify-center rounded-xl border border-white/25 text-[15px] font-semibold leading-[22px] text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  onClick={closeMenus}
                  className="flex h-12 items-center justify-center rounded-xl bg-nav-amber text-[15px] font-semibold leading-[22px] text-nav-green transition-colors hover:bg-[#f2b452] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Join
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
