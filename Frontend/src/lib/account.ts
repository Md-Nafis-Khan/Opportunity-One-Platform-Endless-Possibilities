export const USER_ROLES = ["ADMIN", "EMPLOYER", "JOB_SEEKER"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export type SessionUser = {
  id: string;
  email: string;
  role: UserRole;
};

export function normalizeRole(value: unknown): UserRole {
  return USER_ROLES.includes(value as UserRole) ? (value as UserRole) : "JOB_SEEKER";
}

export function roleLabel(role: UserRole) {
  switch (role) {
    case "ADMIN":
      return "Admin";
    case "EMPLOYER":
      return "Employer";
    case "JOB_SEEKER":
      return "Job seeker";
  }
}
