import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import bcrypt from "bcryptjs";
import { Pool } from "pg";
import { z } from "zod";

export const SIGNUP_ROLES = ["JOB_SEEKER", "EMPLOYER"] as const;
const signupRoleSchema = z.enum(SIGNUP_ROLES);

const globalForAuth = globalThis as unknown as {
  opportunityAuthPool?: Pool;
};

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  return new Pool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 30_000,
  });
}

const pool = globalForAuth.opportunityAuthPool ?? createPool();
if (process.env.NODE_ENV !== "production") {
  globalForAuth.opportunityAuthPool = pool;
}

const BCRYPT_ROUNDS = 12;

export const auth = betterAuth({
  database: pool,
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,

  emailAndPassword: {
    enabled: true,
    password: {
      hash: (password) => bcrypt.hash(password, BCRYPT_ROUNDS),
      verify: ({ hash, password }) => bcrypt.compare(password, hash),
    },
  },

  user: {
    modelName: "users",
    fields: {
      name: "full_name",
      emailVerified: "email_verified",
      image: "image",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "JOB_SEEKER",
        input: true,
        validator: {
          input: signupRoleSchema,
        },
        fieldName: "role",
      },
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
        fieldName: "is_active",
      },
    },
  },

  session: {
    modelName: "auth_sessions",
    fields: {
      userId: "user_id",
      expiresAt: "expires_at",
      ipAddress: "ip_address",
      userAgent: "user_agent",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },

  account: {
    modelName: "auth_accounts",
    fields: {
      userId: "user_id",
      accountId: "account_id",
      providerId: "provider_id",
      accessToken: "access_token",
      refreshToken: "refresh_token",
      idToken: "id_token",
      accessTokenExpiresAt: "access_token_expires_at",
      refreshTokenExpiresAt: "refresh_token_expires_at",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },

  verification: {
    modelName: "auth_verifications",
    fields: {
      expiresAt: "expires_at",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },

  advanced: {
    cookiePrefix: "opportunity",
    database: {
      generateId: () => crypto.randomUUID(),
    },
  },

  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const result = await pool.query<{ is_active: boolean }>(
            "select is_active from users where id = $1",
            [session.userId],
          );
          // A brand-new user created during sign-up is not visible to this
          // separate connection until the transaction commits, so only block
          // rows that explicitly say the account is inactive.
          if (result.rows[0]?.is_active === false) {
            throw new APIError("FORBIDDEN", {
              message: "This account is unavailable.",
            });
          }
        },
      },
    },
  },
});
