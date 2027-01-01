import { MigrationInterface, QueryRunner } from "typeorm";

/** Matches the existing `saved_opportunities` table in the live database. */
export class CreateSavedOpportunities1798600002000 implements MigrationInterface {
  name = "CreateSavedOpportunities1798600002000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."saved_opportunities_target_type_enum"
        AS ENUM ('JOB', 'PROJECT');
      EXCEPTION WHEN duplicate_object THEN NULL;
      END $$;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "saved_opportunities" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL,
        "target_type" "public"."saved_opportunities_target_type_enum" NOT NULL,
        "target_id" uuid NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_saved_opportunities_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_saved_opportunities_user_id"
          FOREIGN KEY ("user_id")
          REFERENCES "users"("id")
          ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "UQ_saved_opportunities_user_target"
      ON "saved_opportunities" ("user_id", "target_type", "target_id")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_saved_opportunities_user_created"
      ON "saved_opportunities" ("user_id", "created_at")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "saved_opportunities"`);
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."saved_opportunities_target_type_enum"`,
    );
  }
}
