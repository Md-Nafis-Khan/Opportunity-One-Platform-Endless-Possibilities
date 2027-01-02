
import { MigrationInterface, QueryRunner } from "typeorm";

export class AddSkillForeignKeyToProfileSkills1796985490179
  implements MigrationInterface
{
  name = "AddSkillForeignKeyToProfileSkills1796985490179";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'FK_profile_skills_skill_id'
        ) THEN
          ALTER TABLE "profile_skills"
          ADD CONSTRAINT "FK_profile_skills_skill_id"
          FOREIGN KEY ("skill_id")
          REFERENCES "skills"("id")
          ON DELETE RESTRICT;
        END IF;
      END $$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "profile_skills"
      DROP CONSTRAINT IF EXISTS "FK_profile_skills_skill_id"
    `);
  }
}
