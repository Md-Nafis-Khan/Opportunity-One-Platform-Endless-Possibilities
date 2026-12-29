import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Organization } from "../../organizations/entities/organization.entity";
import { JobApplication } from "../../applications/entities/job-application.entity";

export enum JobType {
  FULL_TIME = "FULL_TIME",
  PART_TIME = "PART_TIME",
  CONTRACT = "CONTRACT",
  INTERNSHIP = "INTERNSHIP",
  TEMPORARY = "TEMPORARY",
  REMOTE = "REMOTE",
}

export enum JobStatus {
  DRAFT = "DRAFT",
  OPEN = "OPEN",
  CLOSED = "CLOSED",
}

export enum WorkMode {
  ON_SITE = "ON_SITE",
  HYBRID = "HYBRID",
  REMOTE = "REMOTE",
}

export enum SalaryPeriod {
  HOUR = "HOUR",
  DAY = "DAY",
  MONTH = "MONTH",
  YEAR = "YEAR",
}

@Entity("jobs")
export class Job {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "organization_id" })
  organizationId!: string;

  @ManyToOne(() => Organization, { onDelete: "CASCADE" })
  @JoinColumn({ name: "organization_id" })
  organization!: Organization;

  @Column({ type: "varchar", length: 180 })
  title!: string;

  @Column({ type: "text" })
  description!: string;

  @Column({ type: "varchar", length: 50, name: "job_type", default: JobType.FULL_TIME })
  jobType!: JobType;

  @Column({ type: "varchar", length: 255, nullable: true })
  location!: string | null;

  @Column({ type: "varchar", length: 20, default: JobStatus.OPEN })
  status!: JobStatus;

  @Column({ type: "timestamptz", nullable: true })
  deadline!: Date | null;

  @Column({ type: "varchar", length: 20, name: "work_mode", default: WorkMode.ON_SITE })
  workMode!: WorkMode;

  @Column({ type: "numeric", precision: 12, scale: 2, name: "salary_min", nullable: true })
  salaryMin!: string | null;

  @Column({ type: "numeric", precision: 12, scale: 2, name: "salary_max", nullable: true })
  salaryMax!: string | null;

  @Column({ type: "varchar", length: 3, default: "BDT" })
  currency!: string;

  @Column({ type: "varchar", length: 20, name: "salary_period", default: SalaryPeriod.MONTH })
  salaryPeriod!: SalaryPeriod;

  @OneToMany(() => JobApplication, (application) => application.job)
  applications!: JobApplication[];

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;
}
