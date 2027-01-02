"use client";

import Link from "next/link";
import {
  useId,
  useRef,
  useState,
} from "react";
import { z } from "zod";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import { AuthServiceInstance } from "@/Resources/Auth/Services/AuthServices";
import { SignupBrand } from "@/components/auth/signup-brand";
import {
  ArrowRightIcon,
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  GoogleIcon,
  LockIcon,
  MailIcon,
  RoleBuildingIcon,
  SearchIcon,
  UserIcon,
} from "@/components/auth/auth-icons";

type Role = "JOB_SEEKER" | "EMPLOYER";

type FieldErrors = {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
  form?: string;
};

const roleOptions = [
  {
    value: "JOB_SEEKER",
    title: "Job seeker",
    description: "Apply for jobs, build a profile, send proposals.",
    Icon: SearchIcon,
  },
  {
    value: "EMPLOYER",
    title: "Employer / client",
    description: "Post jobs and projects, review applicants.",
    Icon: RoleBuildingIcon,
  },
] as const satisfies ReadonlyArray<{
  value: Role;
  title: string;
  description: string;
  Icon: typeof SearchIcon;
}>;

const signupFormSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, "Enter your full name.")
      .min(2, "Full name must be at least 2 characters.")
      .max(150, "Full name must be 150 characters or fewer."),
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
    role: z.enum(["JOB_SEEKER", "EMPLOYER"]),
    password: z
      .string()
      .min(1, "Enter your password.")
      .min(8, "Password must be at least 8 characters.")
      .max(72, "Password must be 72 characters or fewer."),
    confirmPassword: z.string().min(1, "Confirm your password."),
    terms: z.boolean().refine((value) => value, {
      message: "Please accept the Terms of Service and Privacy Policy.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

function signupErrorMessage(error: {
  status?: number;
  message?: string;
}): string {
  const status = error.status ?? 0;
  const message = (error.message ?? "").toLowerCase();

  if (status === 429) {
    return "Too many signup attempts. Please wait a moment and try again.";
  }
  if (status >= 500) {
    return "The signup service is unavailable right now. Please try again shortly.";
  }
  if (
    status === 409 ||
    message.includes("already exists") ||
    message.includes("already registered")
  ) {
    return "An account with this email already exists. Try logging in.";
  }
  if (status === 400 || status === 422) {
    return "We couldn't create your account. Check your details and try again.";
  }
  if (status === 0) {
    return "We couldn't reach the signup service. Check your connection and try again.";
  }
  return "We couldn't create your account. Please try again.";
}

function getPasswordStrength(password: string) {
  if (!password) {
    return {
      level: 0 as const,
      label: "",
      textClass: "",
      barClass: "",
    };
  }

  const categories = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].reduce(
    (count, pattern) => count + (pattern.test(password) ? 1 : 0),
    0,
  );

  let level: 1 | 2 | 3 = 1;
  if (
    password.length >= 8 &&
    (categories >= 4 || (password.length >= 12 && categories >= 3))
  ) {
    level = 3;
  } else if (
    password.length >= 8 &&
    (categories >= 2 || password.length >= 12)
  ) {
    level = 2;
  }

  if (level === 3) {
    return {
      level,
      label: "Strong",
      textClass: "text-[#4c7a5e]",
      barClass: "bg-[#4c7a5e]",
    };
  }
  if (level === 2) {
    return {
      level,
      label: "Medium",
      textClass: "text-[#e9a63c]",
      barClass: "bg-[#e9a63c]",
    };
  }
  return {
    level,
    label: "Weak",
    textClass: "text-[#be4242]",
    barClass: "bg-[#be4242]",
  };
}

const inputShellBase =
  "flex h-11 items-center gap-2 rounded-[9px] border bg-white px-3 transition-[border-color,box-shadow] duration-150 focus-within:ring-4 lg:h-12 lg:gap-[10px] lg:rounded-[10px] lg:px-[14px]";
const inputShellNormal =
  "border-[#12241c1f] hover:border-[#12241c33] focus-within:border-auth-green focus-within:ring-auth-green/10";
const inputShellError =
  "border-[#be4242] focus-within:border-[#be4242] focus-within:ring-[#be4242]/10";
const inputClass =
  "h-full min-w-0 flex-1 bg-transparent text-[13px] leading-[18px] text-auth-ink outline-none placeholder:text-auth-muted lg:text-[14px] lg:leading-5";
const labelClass =
  "text-[12px] font-medium leading-4 text-auth-ink lg:leading-[18px]";
const errorClass =
  "text-[11px] leading-[15px] text-[#be4242] lg:text-[12px] lg:leading-4";
const eyeButtonClass =
  "absolute right-0 top-0 flex h-full w-11 items-center justify-center rounded-r-[9px] text-auth-muted transition-colors hover:text-auth-green focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-auth-green lg:rounded-r-[10px]";

export function SignupForm() {
  const id = useId();
  const roleLabelId = `${id}-role-label`;
  const fullNameId = `${id}-full-name`;
  const emailId = `${id}-email`;
  const passwordId = `${id}-password`;
  const confirmPasswordId = `${id}-confirm-password`;
  const termsId = `${id}-terms`;
  const termsTextId = `${id}-terms-text`;
  const fullNameErrorId = `${id}-full-name-error`;
  const emailErrorId = `${id}-email-error`;
  const passwordErrorId = `${id}-password-error`;
  const confirmPasswordErrorId = `${id}-confirm-password-error`;
  const termsErrorId = `${id}-terms-error`;

  const fullNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);
  const termsRef = useRef<HTMLInputElement>(null);

  const [role, setRole] = useState<Role>("JOB_SEEKER");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const strength = getPasswordStrength(password);

  function clearError(key: keyof FieldErrors) {
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const parsed = signupFormSchema.safeParse({
      fullName,
      email,
      role,
      password,
      confirmPassword,
      terms,
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === "fullName" && !nextErrors.fullName) {
          nextErrors.fullName = issue.message;
        }
        if (field === "email" && !nextErrors.email) {
          nextErrors.email = issue.message;
        }
        if (field === "password" && !nextErrors.password) {
          nextErrors.password = issue.message;
        }
        if (field === "confirmPassword" && !nextErrors.confirmPassword) {
          nextErrors.confirmPassword = issue.message;
        }
        if (field === "terms" && !nextErrors.terms) {
          nextErrors.terms = issue.message;
        }
      }

      setErrors(nextErrors);
      if (nextErrors.fullName) {
        fullNameRef.current?.focus();
      } else if (nextErrors.email) {
        emailRef.current?.focus();
      } else if (nextErrors.password) {
        passwordRef.current?.focus();
      } else if (nextErrors.confirmPassword) {
        confirmPasswordRef.current?.focus();
      } else if (nextErrors.terms) {
        termsRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      await AuthServiceInstance.register({
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        password: parsed.data.password,
        role: parsed.data.role,
      });

      window.location.assign(
        new URL("/dashboard", window.location.origin).toString(),
      );
    } catch (error) {
      setErrors({
        form: signupErrorMessage({
          status: getApiErrorStatus(error),
          message: getApiErrorMessage(error),
        }),
      });
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex w-full flex-1 flex-col">
      <div className="flex flex-col gap-[14px] lg:gap-4">

        <div className="flex flex-col gap-[3px] lg:gap-[6px]">
          <h1 className="font-display text-[24px] font-semibold leading-[30px] text-auth-ink lg:text-[32px] lg:leading-[40px]">
            Create your account
          </h1>
          <p className="text-[12px] leading-[18px] text-auth-muted lg:text-[14px] lg:leading-[22px]">
            Get started and discover new opportunities.
          </p>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col gap-[14px] lg:gap-4"
        >
          <div className="flex flex-col gap-3 py-[10px] lg:py-2">
            <p
              id={roleLabelId}
              className="text-[14px] font-medium leading-5 text-auth-ink"
            >
              I am joining as
            </p>
            <div
              role="radiogroup"
              aria-labelledby={roleLabelId}
              className="flex flex-col gap-3 lg:flex-row"
            >
              {roleOptions.map(({ value, title, description, Icon }) => {
                const selected = role === value;
                return (
                  <label
                    key={value}
                    className="relative block flex-1 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name={`${id}-role`}
                      value={value}
                      checked={selected}
                      onChange={() => {
                        setRole(value);
                        clearError("form");
                      }}
                      className="peer sr-only"
                    />
                    <span
                      className={cn(
                        "flex min-h-[140px] w-full flex-col gap-3 rounded-2xl p-4 transition-colors duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-auth-green lg:h-[158px]",
                        selected
                          ? "border-2 border-auth-green bg-[#e7f2ea]"
                          : "border border-[#e8e4dd] bg-white hover:border-[#c9d2c8]",
                      )}
                    >
                      <span className="flex w-full items-start justify-between">
                        <span
                          className={cn(
                            "flex size-10 items-center justify-center rounded-[10px] transition-colors duration-150",
                            selected
                              ? "bg-auth-green text-white"
                              : "bg-[#f1f3f1] text-auth-muted",
                          )}
                        >
                          <Icon className="size-5" />
                        </span>
                      </span>
                      <span className="block text-[16px] font-semibold leading-[22px] text-auth-ink">
                        {title}
                      </span>
                      <span className="block text-[13px] leading-[18px] text-auth-muted">
                        {description}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute flex size-5 items-center justify-center rounded-full transition-colors duration-150",
                        selected
                          ? "right-[10px] top-[10px] bg-auth-green"
                          : "right-[11px] top-[11px] border-[1.5px] border-[#12241c59] bg-white",
                      )}
                    >
                      {selected && <CheckIcon className="size-3" />}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-[5px] lg:gap-[7px]">
            <label htmlFor={fullNameId} className={labelClass}>
              Full name
            </label>
            <div
              className={cn(
                inputShellBase,
                errors.fullName ? inputShellError : inputShellNormal,
              )}
            >
              <UserIcon className="size-4 shrink-0" />
              <input
                ref={fullNameRef}
                id={fullNameId}
                name="fullName"
                type="text"
                autoComplete="name"
                maxLength={150}
                placeholder="John Doe"
                value={fullName}
                aria-invalid={errors.fullName ? true : undefined}
                aria-describedby={
                  errors.fullName ? fullNameErrorId : undefined
                }
                onChange={(event) => {
                  setFullName(event.target.value);
                  clearError("fullName");
                  clearError("form");
                }}
                className={inputClass}
              />
            </div>
            {errors.fullName && (
              <p id={fullNameErrorId} className={errorClass}>
                {errors.fullName}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-[5px] lg:gap-[7px]">
            <label htmlFor={emailId} className={labelClass}>
              Email address
            </label>
            <div
              className={cn(
                inputShellBase,
                errors.email ? inputShellError : inputShellNormal,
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
                className={inputClass}
              />
            </div>
            {errors.email && (
              <p id={emailErrorId} className={errorClass}>
                {errors.email}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-[5px] lg:gap-[7px]">
            <label htmlFor={passwordId} className={labelClass}>
              Password
            </label>
            <div
              className={cn(
                inputShellBase,
                "relative",
                errors.password ? inputShellError : inputShellNormal,
              )}
            >
              <LockIcon className="size-4 shrink-0" />
              <input
                ref={passwordRef}
                id={passwordId}
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                maxLength={72}
                placeholder="Create a password"
                value={password}
                aria-invalid={errors.password ? true : undefined}
                aria-describedby={
                  errors.password ? passwordErrorId : undefined
                }
                onChange={(event) => {
                  setPassword(event.target.value);
                  clearError("password");
                  clearError("confirmPassword");
                  clearError("form");
                }}
                className={cn(inputClass, "pr-8")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                aria-controls={passwordId}
                className={eyeButtonClass}
              >
                {showPassword ? (
                  <EyeOffIcon className="size-4" />
                ) : (
                  <EyeIcon className="size-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p id={passwordErrorId} className={errorClass}>
                {errors.password}
              </p>
            )}
            <div className="flex items-center gap-2" aria-live="polite">
              <div className="flex flex-1 gap-1" aria-hidden="true">
                {[1, 2, 3].map((bar) => (
                  <span
                    key={bar}
                    className={cn(
                      "h-1 w-[10px] rounded-[2px] transition-colors duration-150",
                      strength.level >= bar
                        ? strength.barClass
                        : "bg-[#12241c33]",
                    )}
                  />
                ))}
              </div>
              <span
                className={cn(
                  "min-w-8 text-right text-[10px] font-medium leading-[14px]",
                  strength.textClass,
                )}
              >
                {strength.label}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-[5px] lg:gap-[7px]">
            <label htmlFor={confirmPasswordId} className={labelClass}>
              Confirm password
            </label>
            <div
              className={cn(
                inputShellBase,
                "relative",
                errors.confirmPassword ? inputShellError : inputShellNormal,
              )}
            >
              <LockIcon className="size-4 shrink-0" />
              <input
                ref={confirmPasswordRef}
                id={confirmPasswordId}
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                maxLength={72}
                placeholder="Re-enter your password"
                value={confirmPassword}
                aria-invalid={errors.confirmPassword ? true : undefined}
                aria-describedby={
                  errors.confirmPassword ? confirmPasswordErrorId : undefined
                }
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  clearError("confirmPassword");
                  clearError("form");
                }}
                className={cn(inputClass, "pr-8")}
              />
              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword((visible) => !visible)
                }
                aria-label={
                  showConfirmPassword
                    ? "Hide confirmed password"
                    : "Show confirmed password"
                }
                aria-pressed={showConfirmPassword}
                aria-controls={confirmPasswordId}
                className={eyeButtonClass}
              >
                {showConfirmPassword ? (
                  <EyeOffIcon className="size-4" />
                ) : (
                  <EyeIcon className="size-4" />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p id={confirmPasswordErrorId} className={errorClass}>
                {errors.confirmPassword}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-start gap-2 lg:gap-[9px]">
              <input
                ref={termsRef}
                id={termsId}
                name="terms"
                type="checkbox"
                checked={terms}
                aria-labelledby={termsTextId}
                aria-invalid={errors.terms ? true : undefined}
                aria-describedby={errors.terms ? termsErrorId : undefined}
                onChange={(event) => {
                  setTerms(event.target.checked);
                  clearError("terms");
                  clearError("form");
                }}
                className="peer sr-only"
              />
              <label
                htmlFor={termsId}
                className="shrink-0 cursor-pointer rounded-[4px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-auth-green"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-[15px] items-center justify-center rounded-[4px] border-[1.3px] transition-colors duration-150 lg:size-4",
                    terms
                      ? "border-auth-green bg-auth-green"
                      : errors.terms
                        ? "border-[#be4242] bg-white"
                        : "border-[#12241c59] bg-white",
                  )}
                >
                  <CheckIcon
                    className={cn(
                      "size-[10px] transition-opacity duration-150",
                      terms ? "opacity-100" : "opacity-0",
                    )}
                  />
                </span>
              </label>
              <p
                id={termsTextId}
                className="text-[11px] leading-4 text-auth-muted lg:text-[12px] lg:leading-[18px]"
              >
                I agree to the{" "}
                <span className="text-auth-green underline decoration-from-font [text-underline-position:from-font]">
                  Terms of Service
                </span>{" "}
                and{" "}
                <span className="text-auth-green underline decoration-from-font [text-underline-position:from-font]">
                  Privacy Policy
                </span>
                .
              </p>
            </div>
            {errors.terms && (
              <p id={termsErrorId} className={errorClass}>
                {errors.terms}
              </p>
            )}
          </div>

          {errors.form && (
            <div
              role="alert"
              className="rounded-[10px] border border-[#be4242]/20 bg-[#be4242]/[0.06] px-3 py-2.5 text-[12px] leading-4 text-[#be4242] lg:text-[13px] lg:leading-[18px]"
            >
              {errors.form}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting || undefined}
            className="group flex h-[46px] w-full items-center justify-between rounded-[9px] bg-auth-green px-4 text-[14px] font-semibold leading-5 text-white transition-[background-color,box-shadow] duration-150 hover:bg-[#1c4336] active:bg-[#0f281f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-amber disabled:cursor-wait disabled:bg-auth-green disabled:opacity-80 lg:h-[50px] lg:rounded-[10px] lg:px-[18px] lg:text-[15px]"
          >
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-4 animate-spin rounded-full border-2 border-white/35 border-t-white motion-reduce:animate-none"
                />
                Creating account…
              </span>
            ) : (
              <span>Create account</span>
            )}
            {isSubmitting ? (
              <span aria-hidden="true" className="size-4" />
            ) : (
              <ArrowRightIcon className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            )}
          </button>

          <div className="flex items-center gap-[10px] lg:gap-3">
            <span aria-hidden="true" className="h-px flex-1 bg-[#12241c1f]" />
            <span className="font-mono text-[8px] leading-3 tracking-[1px] text-auth-muted lg:text-[9px] lg:leading-[14px] lg:tracking-[1.2px]">
              OR CONTINUE WITH
            </span>
            <span aria-hidden="true" className="h-px flex-1 bg-[#12241c1f]" />
          </div>

          <div className="flex items-start gap-[10px] lg:gap-3">
            <button
              type="button"
              className="flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-[9px] border border-[#12241c1f] bg-white px-3 text-[13px] font-medium leading-[18px] text-auth-ink disabled:cursor-not-allowed lg:h-12 lg:gap-2 lg:rounded-[10px] lg:text-[14px] lg:leading-5"
            >
              <GoogleIcon className="size-4 shrink-0 lg:size-[18px]" />
              Google
            </button>

          </div>
        </form>

        <p className="flex items-center gap-[5px] text-[12px] leading-4 text-auth-muted lg:text-[13px] lg:leading-[18px]">
          <span>Already have an account?</span>
          <Link
            href="/login"
            className="font-semibold text-auth-green underline decoration-from-font [text-underline-position:from-font] transition-colors hover:text-[#0f281f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
          >
            Log in
          </Link>
        </p>
      </div>

      <p className="mt-auto hidden pt-6 text-[10px] leading-[14px] text-auth-muted/80 max-lg:block">
        By continuing you agree to our Terms and Privacy Policy.
      </p>
    </div>
  );
}
