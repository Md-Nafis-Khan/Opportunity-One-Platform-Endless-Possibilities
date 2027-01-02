import { jwtDecode } from "jwt-decode";

import { normalizeRole, type SessionUser, type UserRole } from "@/lib/account";

export const AUTH_CHANGE_EVENT = "opportunity-auth-change";
export const LOGGED_IN_INFO_KEY = "logged_in_info";
export const DEFAULT_AUTH_REDIRECT = "/dashboard";

type JwtPayload = {
  sub?: string;
  email?: string;
  roles?: string[];
  exp?: number;
};

export type NestAuthUser = {
  id: string;
  fullName?: string;
  email: string;
  role: string;
};

export type StoredSession = {
  access_token: string;
  user?: NestAuthUser;
  expires_at?: number;
};

export type AuthSessionInput =
  | { accessToken: string; user?: NestAuthUser }
  | { access_token: string; user?: NestAuthUser };

function decodeToken(token: string): JwtPayload | null {
  try {
    return jwtDecode<JwtPayload>(token);
  } catch {
    return null;
  }
}

function isExpired(payload: JwtPayload | null): boolean {
  return Boolean(payload?.exp && payload.exp * 1000 <= Date.now());
}

function emitAuthChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  }
}

export function readStoredSession(): StoredSession | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(LOGGED_IN_INFO_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    if (typeof parsed.access_token !== "string" || !parsed.access_token) {
      window.localStorage.removeItem(LOGGED_IN_INFO_KEY);
      return null;
    }

    const payload = decodeToken(parsed.access_token);
    if (isExpired(payload)) {
      window.localStorage.removeItem(LOGGED_IN_INFO_KEY);
      return null;
    }

    return {
      access_token: parsed.access_token,
      user: parsed.user,
      expires_at: payload?.exp ? payload.exp * 1000 : parsed.expires_at,
    };
  } catch {
    window.localStorage.removeItem(LOGGED_IN_INFO_KEY);
    return null;
  }
}

export function bearerToken(): string | null {
  return readStoredSession()?.access_token ?? null;
}

export function getAccessToken(): string | null {
  return bearerToken();
}

// Nest's current login endpoint does not issue a refresh token.
export function refreshToken(): string | null {
  return null;
}

export function login(data: AuthSessionInput): StoredSession | null {
  if (typeof window === "undefined") return null;

  const access_token =
    "accessToken" in data ? data.accessToken : data.access_token;

  if (!access_token) return null;

  const payload = decodeToken(access_token);
  if (isExpired(payload)) return null;

  const session: StoredSession = {
    access_token,
    user: data.user,
    expires_at: payload?.exp ? payload.exp * 1000 : undefined,
  };

  try {
    window.localStorage.setItem(LOGGED_IN_INFO_KEY, JSON.stringify(session));
    emitAuthChange();
    return session;
  } catch {
    return null;
  }
}

export function logout(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(LOGGED_IN_INFO_KEY);
  emitAuthChange();
}

export function getCurrentUserInfo(): JwtPayload | null {
  const token = bearerToken();
  if (!token) return null;

  const payload = decodeToken(token);
  return isExpired(payload) ? null : payload;
}

export function getStoredUser(): SessionUser | null {
  const session = readStoredSession();
  if (!session) return null;

  if (session.user?.email) {
    return {
      id: session.user.id,
      email: session.user.email,
      role: normalizeRole(session.user.role),
    };
  }

  const payload = decodeToken(session.access_token);
  if (!payload?.email) return null;

  return {
    id: payload.sub ?? "",
    email: payload.email,
    role: normalizeRole(payload.roles?.[0]),
  };
}

export function updateStoredUser(
  patch: Partial<NestAuthUser>,
): StoredSession | null {
  if (typeof window === "undefined") return null;

  const session = readStoredSession();
  if (!session) return null;

  const payload = decodeToken(session.access_token);
  const base: NestAuthUser | undefined =
    session.user ??
    (payload?.email
      ? {
          id: payload.sub ?? "",
          email: payload.email,
          role: payload.roles?.[0] ?? "",
        }
      : undefined);

  const next: StoredSession = {
    ...session,
    user: base ? { ...base, ...patch } : undefined,
  };

  try {
    window.localStorage.setItem(LOGGED_IN_INFO_KEY, JSON.stringify(next));
    emitAuthChange();
    return next;
  } catch {
    return null;
  }
}

export function sanitizeNextPath(
  value: string | null | undefined,
  fallback = DEFAULT_AUTH_REDIRECT,
): string {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  if (value.startsWith("/\\") || value.includes("\\")) return fallback;
  if (/[\u0000-\u001f]/.test(value)) return fallback;
  if (
    value === "/login" ||
    value.startsWith("/login?") ||
    value.startsWith("/login#") ||
    value === "/signup" ||
    value.startsWith("/signup?") ||
    value.startsWith("/signup#")
  ) {
    return fallback;
  }
  return value;
}

export function getSafeNextPath(
  search: string | null = typeof window !== "undefined"
    ? window.location.search
    : null,
): string {
  const params = new URLSearchParams(search ?? "");
  return sanitizeNextPath(params.get("next"));
}

export function getCurrentUserRole(): UserRole | null {
  return getStoredUser()?.role ?? null;
}

export function isAdmin(): boolean {
  return getCurrentUserRole() === "ADMIN";
}

export function redirectToLogin(nextPath?: string): void {
  if (typeof window === "undefined") return;

  const pathname = window.location.pathname;
  if (pathname === "/login" || pathname === "/signup") return;

  const requested = nextPath ?? `${pathname}${window.location.search}`;
  const safe = sanitizeNextPath(requested, "/");

  window.location.replace(`/login?next=${encodeURIComponent(safe)}`);
}
