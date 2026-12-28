"use client";

import Link from "next/link";
import {
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import {
  ArrowRightIcon,
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  GithubIcon,
  GoogleIcon,
  LockIcon,
  MailIcon,
} from "@/components/auth/auth-icons";

type FieldErrors = {
  email?: string;
  password?: string;
  form?: string;
};

const loginFormSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Enter your email address.")
    .max(255, "Email address is too long.")
    .refine(
      (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
      "Enter a valid email address.",
    ),
  password: z
    .string()
    .min(1, "Enter your password.")
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password is too long."),
  remember: z.boolean(),
});

function loginErrorMessage(error: {
  status?: number;
  message?: string;
}): string {
  const status = error.status ?? 0;

  if (status === 429) {
    return "Too many login attempts. Please wait a moment and try again.";
  }
  if (status >= 500) {
    return "The login service is unavailable right now. Please try again shortly.";
  }
  if (status === 400 || status === 401 || status === 403) {
    return "Incorrect email or password.";
  }
  if (status === 0) {
    return "We couldn't reach the login service. Check your connection and try again.";
  }
  return "We couldn't log you in. Please try again.";
}

function safeNextPath() {
  const value = new URLSearchParams(window.location.search).get("next");
  if (!value) return "/";
  if (!value.startsWith("/") || value.startsWith("//")) return "/";
  if (value.startsWith("/\\") || value.includes("\\")) return "/";
  if (/[\u0000-\u001f]/.test(value)) return "/";
  if (value === "/login" || value.startsWith("/login?") || value.startsWith("/login#")) {
    return "/";
  }
  return value;
}

export function LoginForm() {
  const id = useId();
  const emailId = `${id}-email`;
  const passwordId = `${id}-password`;
  const emailErrorId = `${id}-email-error`;
  const passwordErrorId = `${id}-password-error`;
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function clearError(key: keyof FieldErrors) {
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const parsed = loginFormSchema.safeParse({ email, password, remember });
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === "email" && !nextErrors.email) {
          nextErrors.email = issue.message;
        }
        if (field === "password" && !nextErrors.password) {
          nextErrors.password = issue.message;
        }
      }

      setErrors(nextErrors);
      if (nextErrors.email) {
        emailRef.current?.focus();
      } else if (nextErrors.password) {
        passwordRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const { error } = await authClient.signIn.email({
        email: parsed.data.email,
        password: parsed.data.password,
        rememberMe: parsed.data.remember,
      });

      if (error) {
        setErrors({ form: loginErrorMessage(error) });
        setIsSubmitting(false);
        return;
      }

      window.location.assign(safeNextPath());
    } catch {
      setErrors({
        form: "Unable to connect. Check your connection and try again.",
      });
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-auth-display text-[32px] font-medium leading-[42px] text-auth-green lg:text-[36px] lg:leading-[46px]">
          Welcome back
        </h1>
        <p className="text-[15px] leading-[23px] text-auth-muted lg:text-[16px] lg:leading-[26px]">
          Log in to find jobs, apply and send proposals.
        </p>
      </div>

      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label
              htmlFor={emailId}
              className="text-[14px] font-medium leading-5 text-auth-ink"
            >
              Email
            </label>
            <div
              className={cn(
                "flex h-[46px] items-center gap-[10px] rounded-2xl border bg-white px-[14px] transition-[border-color,box-shadow] duration-150 focus-within:ring-4",
                errors.email
                  ? "border-auth-danger focus-within:border-auth-danger focus-within:ring-auth-danger/10"
                  : "border-[#12241c1f] hover:border-[#12241c33] focus-within:border-auth-green focus-within:ring-auth-green/10",
              )}
            >
              <MailIcon className="size-4 shrink-0" />
              <input
                ref={emailRef}
                id={emailId}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={255}
                placeholder="you@example.com"
                value={email}
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? emailErrorId : undefined}
                onChange={(event) => {
                  setEmail(event.target.value);
                  clearError("email");
                  clearError("form");
                }}
                className="h-full min-w-0 flex-1 bg-transparent text-[15px] leading-[22px] text-auth-ink outline-none placeholder:text-auth-muted"
              />
            </div>
            {errors.email && (
              <p
                id={emailErrorId}
                className="text-[13px] leading-[18px] text-auth-danger"
              >
                {errors.email}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor={passwordId}
              className="text-[14px] font-medium leading-5 text-auth-ink"
            >
              Password
            </label>
            <div
              className={cn(
                "relative flex h-[46px] items-center gap-[10px] rounded-2xl border bg-white px-[14px] transition-[border-color,box-shadow] duration-150 focus-within:ring-4",
                errors.password
                  ? "border-auth-danger focus-within:border-auth-danger focus-within:ring-auth-danger/10"
                  : "border-[#12241c1f] hover:border-[#12241c33] focus-within:border-auth-green focus-within:ring-auth-green/10",
              )}
            >
              <LockIcon className="size-4 shrink-0" />
              <input
                ref={passwordRef}
                id={passwordId}
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                maxLength={72}
                placeholder="Enter your password"
                value={password}
                aria-invalid={errors.password ? true : undefined}
                aria-describedby={
                  errors.password ? passwordErrorId : undefined
                }
                onChange={(event) => {
                  setPassword(event.target.value);
                  clearError("password");
                  clearError("form");
                }}
                className="h-full min-w-0 flex-1 bg-transparent pr-8 text-[15px] leading-[22px] text-auth-ink outline-none placeholder:text-auth-muted"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                aria-controls={passwordId}
                className="absolute right-0 top-0 flex h-full w-11 items-center justify-center rounded-r-2xl text-auth-muted transition-colors hover:text-auth-green focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-auth-green"
              >
                {showPassword ? (
                  <EyeOffIcon className="size-4" />
                ) : (
                  <EyeIcon className="size-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p
                id={passwordErrorId}
                className="text-[13px] leading-[18px] text-auth-danger"
              >
                {errors.password}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-5">
          {errors.form && (
            <div
              role="alert"
              className="rounded-xl border border-auth-danger/20 bg-auth-danger-soft px-3 py-2.5 text-[13px] leading-[18px] text-auth-danger"
            >
              {errors.form}
            </div>
          )}

          <label className="flex h-5 w-fit cursor-pointer items-center gap-[10px] text-[14px] leading-5 text-auth-ink">
            <input
              type="checkbox"
              name="remember"
              checked={remember}
              onChange={(event) => {
                setRemember(event.target.checked);
                clearError("form");
              }}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="flex size-[18px] shrink-0 items-center justify-center rounded-[4px] border border-[#12241c33] bg-white transition-[background-color,border-color,box-shadow] duration-150 peer-checked:border-auth-green peer-checked:bg-auth-green peer-focus-visible:ring-2 peer-focus-visible:ring-auth-green peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-auth-paper"
            >
              <CheckIcon
                className={cn(
                  "size-3 transition-opacity duration-150",
                  remember ? "opacity-100" : "opacity-0",
                )}
              />
            </span>
            Remember me
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting || undefined}
            className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-auth-green px-4 text-[15px] font-semibold leading-[22px] text-white transition-[background-color,box-shadow] duration-150 hover:bg-[#1c4336] active:bg-[#0f281f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-amber disabled:cursor-wait disabled:bg-auth-green disabled:opacity-80"
          >
            {isSubmitting ? (
              <>
                <span
                  aria-hidden="true"
                  className="size-4 animate-spin rounded-full border-2 border-white/35 border-t-white motion-reduce:animate-none"
                />
                Logging in…
              </>
            ) : (
              <>
                Log in
                <ArrowRightIcon className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </>
            )}
          </button>

          <div className="flex h-[18px] items-center justify-center gap-3">
            <span aria-hidden="true" className="h-px flex-1 bg-[#12241c1a]" />
            <span className="text-[12px] font-normal leading-[18px] text-auth-subtle">
              or continue with
            </span>
            <span aria-hidden="true" className="h-px flex-1 bg-[#12241c1a]" />
          </div>

          <div className="flex h-11 items-center gap-3">
            <button
              type="button"
              disabled
              className="flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl border border-[#12241c24] bg-white px-3 text-[15px] font-medium leading-[22px] text-auth-ink disabled:cursor-not-allowed"
            >
              <GoogleIcon className="size-[18px] shrink-0" />
              Google
            </button>
            <button
              type="button"
              disabled
              className="flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl border border-[#12241c24] bg-white px-3 text-[15px] font-medium leading-[22px] text-auth-ink disabled:cursor-not-allowed"
            >
              <GithubIcon className="size-[18px] shrink-0" />
              GitHub
            </button>
          </div>
        </div>
      </form>

      <p className="flex flex-wrap items-center justify-center gap-x-[5px] gap-y-1 text-center text-[14px] leading-[22px] text-auth-muted">
        <span>Don’t have an account?</span>
        <Link
          href="/signup"
          className="font-medium text-auth-green underline [text-underline-position:from-font] transition-colors hover:text-[#0f281f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
        >
          Join now
        </Link>
      </p>
    </div>
  );
}
