import { MigrationInterface, QueryRunner } from "typeorm";

/** Additive upgrade for job work mode and compensation fields. */
export class AddJobCompensationAndWorkMode1798500000000 implements MigrationInterface {
  name = "AddJobCompensationAndWorkMode1798500000000";

  public async up(q: QueryRunner): Promise<void> {
    const job = await q.getTable("jobs");
    if (!job) {
      throw new Error("Jobs baseline migrations must run first");
    }

    await q.query(`ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS work_mode varchar(20) NOT NULL DEFAULT 'ON_SITE'`);
    await q.query(`ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS salary_min numeric(12,2)`);
    await q.query(`ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS salary_max numeric(12,2)`);
    await q.query(`ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS currency varchar(3) NOT NULL DEFAULT 'BDT'`);
    await q.query(`ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS salary_period varchar(20) NOT NULL DEFAULT 'MONTH'`);

    await q.query(`
      UPDATE public.jobs
      SET work_mode = 'REMOTE'
      WHERE job_type = 'REMOTE' OR location ILIKE '%remote%'
    `);

    await q.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE lower(conname) = 'chk_jobs_work_mode') THEN
          ALTER TABLE public.jobs
            ADD CONSTRAINT CHK_jobs_work_mode CHECK (work_mode IN ('ON_SITE', 'HYBRID', 'REMOTE'));
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE lower(conname) = 'chk_jobs_salary_period') THEN
          ALTER TABLE public.jobs
            ADD CONSTRAINT CHK_jobs_salary_period CHECK (salary_period IN ('HOUR', 'DAY', 'MONTH', 'YEAR'));
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE lower(conname) = 'chk_jobs_salary_range') THEN
          ALTER TABLE public.jobs
            ADD CONSTRAINT CHK_jobs_salary_range CHECK (
              (salary_min IS NULL OR salary_min >= 0)
              AND (salary_max IS NULL OR salary_max >= 0)
              AND (salary_min IS NULL OR salary_max IS NULL OR salary_min <= salary_max)
            );
        END IF;
      END $$;
    `);
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE public.jobs DROP COLUMN IF EXISTS work_mode`);
    await q.query(`ALTER TABLE public.jobs DROP COLUMN IF EXISTS salary_min`);
    await q.query(`ALTER TABLE public.jobs DROP COLUMN IF EXISTS salary_max`);
    await q.query(`ALTER TABLE public.jobs DROP COLUMN IF EXISTS currency`);
    await q.query(`ALTER TABLE public.jobs DROP COLUMN IF EXISTS salary_period`);
  }
}
