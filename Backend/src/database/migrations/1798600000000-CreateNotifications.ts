import { MigrationInterface, QueryRunner } from "typeorm";

/** Matches the existing `notifications` table and enum in the live database. */
export class CreateNotifications1798600000000 implements MigrationInterface {
  name = "CreateNotifications1798600000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."notifications_type_enum" AS ENUM (
          'NEW_MESSAGE',
          'APPLICATION_SUBMITTED',
          'APPLICATION_STATUS_CHANGED',
          'PROPOSAL_SUBMITTED',
          'PROPOSAL_STATUS_CHANGED',
          'ENGAGEMENT_CREATED',
          'MILESTONE_UPDATED',
          'ENGAGEMENT_COMPLETED',
          'REVIEW_RECEIVED',
          'SYSTEM'
        );
      EXCEPTION WHEN duplicate_object THEN NULL;
      END $$;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "notifications" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL,
        "type" "public"."notifications_type_enum" NOT NULL DEFAULT 'SYSTEM',
        "title" varchar(200) NOT NULL,
        "body" text NOT NULL,
        "reference_type" varchar(50),
        "reference_id" uuid,
        "is_read" boolean NOT NULL DEFAULT false,
        "read_at" TIMESTAMP WITH TIME ZONE,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_notifications_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_notifications_user"
          FOREIGN KEY ("user_id")
          REFERENCES "users"("id")
          ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_notifications_user_created"
      ON "notifications" ("user_id", "created_at")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_notifications_user_is_read"
      ON "notifications" ("user_id", "is_read")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "notifications"`);
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."notifications_type_enum"`,
    );
  }
}
