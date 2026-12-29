-- Better Auth lives in the Next.js app and reuses the NestJS `users` table.
-- This migration is idempotent so it can be re-run safely after a partial run.

ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "email_verified" boolean NOT NULL DEFAULT false;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "image" text;
ALTER TABLE "users" ALTER COLUMN "password_hash" DROP NOT NULL;

CREATE TABLE IF NOT EXISTS "auth_sessions" (
  "id" text NOT NULL PRIMARY KEY,
  "expires_at" timestamptz NOT NULL,
  "token" text NOT NULL UNIQUE,
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamptz NOT NULL,
  "ip_address" text,
  "user_agent" text,
  "user_id" uuid NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS "auth_sessions_user_id_idx" ON "auth_sessions" ("user_id");

CREATE TABLE IF NOT EXISTS "auth_accounts" (
  "id" text NOT NULL PRIMARY KEY,
  "account_id" text NOT NULL,
  "provider_id" text NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE,
  "access_token" text,
  "refresh_token" text,
  "id_token" text,
  "access_token_expires_at" timestamptz,
  "refresh_token_expires_at" timestamptz,
  "scope" text,
  "password" text,
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS "auth_accounts_user_id_idx" ON "auth_accounts" ("user_id");

CREATE TABLE IF NOT EXISTS "auth_verifications" (
  "id" text NOT NULL PRIMARY KEY,
  "identifier" text NOT NULL,
  "value" text NOT NULL,
  "expires_at" timestamptz NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "auth_verifications_identifier_idx" ON "auth_verifications" ("identifier");

-- Preserve existing credentials: Better Auth stores password hashes in the
-- credential account row while NestJS keeps reading users.password_hash.
INSERT INTO "auth_accounts" (
  "id",
  "account_id",
  "provider_id",
  "user_id",
  "password",
  "created_at",
  "updated_at"
)
SELECT
  gen_random_uuid()::text,
  "users"."id"::text,
  'credential',
  "users"."id",
  "users"."password_hash",
  "users"."created_at",
  "users"."updated_at"
FROM "users"
WHERE "users"."password_hash" IS NOT NULL
  AND NOT EXISTS (
    SELECT 1
    FROM "auth_accounts"
    WHERE "auth_accounts"."user_id" = "users"."id"
      AND "auth_accounts"."provider_id" = 'credential'
  );

-- Keep credentials in sync in both directions while NestJS still writes
-- users.password_hash and Better Auth writes auth_accounts.password.
CREATE OR REPLACE FUNCTION "sync_auth_account_password_to_user"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW."provider_id" = 'credential' AND NEW."password" IS NOT NULL THEN
    UPDATE "users"
    SET "password_hash" = NEW."password",
        "updated_at" = now()
    WHERE "id" = NEW."user_id"
      AND "password_hash" IS DISTINCT FROM NEW."password";
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "sync_auth_account_password_to_user" ON "auth_accounts";
CREATE TRIGGER "sync_auth_account_password_to_user"
AFTER INSERT OR UPDATE OF "password" ON "auth_accounts"
FOR EACH ROW
EXECUTE FUNCTION "sync_auth_account_password_to_user"();

CREATE OR REPLACE FUNCTION "sync_user_password_to_auth_account"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  -- Updating the user from the auth_accounts trigger would otherwise fire
  -- this trigger recursively and insert a duplicate credential account.
  IF TG_OP = 'UPDATE' AND pg_trigger_depth() > 1 THEN
    RETURN NEW;
  END IF;

  IF NEW."password_hash" IS NULL THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    INSERT INTO "auth_accounts" (
      "id", "account_id", "provider_id", "user_id", "password", "created_at", "updated_at"
    )
    SELECT
      gen_random_uuid()::text, NEW."id"::text, 'credential', NEW."id",
      NEW."password_hash", NEW."created_at", NEW."updated_at"
    WHERE NOT EXISTS (
      SELECT 1 FROM "auth_accounts"
      WHERE "user_id" = NEW."id" AND "provider_id" = 'credential'
    );
  ELSIF NEW."password_hash" IS DISTINCT FROM OLD."password_hash" THEN
    UPDATE "auth_accounts"
    SET "password" = NEW."password_hash",
        "updated_at" = now()
    WHERE "user_id" = NEW."id"
      AND "provider_id" = 'credential'
      AND "password" IS DISTINCT FROM NEW."password_hash";

    IF NOT FOUND THEN
      INSERT INTO "auth_accounts" (
        "id", "account_id", "provider_id", "user_id", "password", "created_at", "updated_at"
      )
      VALUES (
        gen_random_uuid()::text, NEW."id"::text, 'credential', NEW."id",
        NEW."password_hash", NEW."created_at", NEW."updated_at"
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "sync_user_password_to_auth_account" ON "users";
CREATE TRIGGER "sync_user_password_to_auth_account"
AFTER INSERT OR UPDATE OF "password_hash" ON "users"
FOR EACH ROW
EXECUTE FUNCTION "sync_user_password_to_auth_account"();
