import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";
import { Job, JobStatus, JobType, WorkMode } from "@/modules/jobs/entities/job.entity";
import { Project } from "@/modules/projects/entities/project.entity";
import { ProjectStatus } from "@/modules/projects/enums/project-status.enum";
import { ProjectType } from "@/modules/projects/enums/project-type.enum";
import { CreateSavedOpportunityDto } from "./dto/create-saved-opportunity.dto";
import { QuerySavedOpportunityDto } from "./dto/query-saved-opportunity.dto";
import { SavedOpportunity, SavedTargetType } from "./entities/saved-opportunity.entity";

export interface JobOpportunitySummary {
  id: string;
  title: string;
  status: JobStatus;
  jobType: JobType;
  location: string | null;
  deadline: Date | null;
  workMode: WorkMode;
  currency: string;
  salaryMin: string | null;
  salaryMax: string | null;
  organizationName: string | null;
}

export interface ProjectOpportunitySummary {
  id: string;
  title: string;
  status: ProjectStatus;
  projectType: ProjectType;
  budgetMin: string | null;
  budgetMax: string | null;
  currency: string;
  deadline: string | null;
}

export type OpportunitySummary = JobOpportunitySummary | ProjectOpportunitySummary;

export interface SavedOpportunityResponse {
  id: string;
  targetType: SavedTargetType;
  targetId: string;
  createdAt: Date;
  opportunity: OpportunitySummary | null;
}

@Injectable()
export class SavedOpportunitiesService {
  constructor(
    @InjectRepository(SavedOpportunity)
    private readonly savedRepository: Repository<SavedOpportunity>,
    @InjectRepository(Job)
    private readonly jobsRepository: Repository<Job>,
    @InjectRepository(Project)
    private readonly projectsRepository: Repository<Project>,
  ) {}

  private isJobVisible(job: Job): boolean {
    return job.status === JobStatus.OPEN
      && (!job.deadline || job.deadline.getTime() > Date.now());
  }

  private toJobSummary(job: Job): JobOpportunitySummary {
    return {
      id: job.id,
      title: job.title,
      status: job.status,
      jobType: job.jobType,
      location: job.location,
      deadline: job.deadline,
      workMode: job.workMode,
      currency: job.currency,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      organizationName: job.organization?.name ?? null,
    };
  }

  private toProjectSummary(project: Project): ProjectOpportunitySummary {
    return {
      id: project.id,
      title: project.title,
      status: project.status,
      projectType: project.projectType,
      budgetMin: project.budgetMin,
      budgetMax: project.budgetMax,
      currency: project.currency,
      deadline: project.deadline,
    };
  }

  private async loadVisibleOpportunity(
    targetType: SavedTargetType,
    targetId: string,
  ): Promise<OpportunitySummary | null> {
    if (targetType === SavedTargetType.JOB) {
      const job = await this.jobsRepository.findOne({
        where: { id: targetId },
        relations: { organization: true },
      });
      return job && this.isJobVisible(job) ? this.toJobSummary(job) : null;
    }

    const project = await this.projectsRepository.findOneBy({ id: targetId });
    return project && project.status === ProjectStatus.OPEN
      ? this.toProjectSummary(project)
      : null;
  }

  private toResponse(
    row: SavedOpportunity,
    jobsById: Map<string, Job>,
    projectsById: Map<string, Project>,
  ): SavedOpportunityResponse {
    let opportunity: OpportunitySummary | null = null;

    if (row.targetType === SavedTargetType.JOB) {
      const job = jobsById.get(row.targetId);
      if (job && this.isJobVisible(job)) {
        opportunity = this.toJobSummary(job);
      }
    } else {
      const project = projectsById.get(row.targetId);
      if (project && project.status === ProjectStatus.OPEN) {
        opportunity = this.toProjectSummary(project);
      }
    }

    return {
      id: row.id,
      targetType: row.targetType,
      targetId: row.targetId,
      createdAt: row.createdAt,
      opportunity,
    };
  }

  async findAll(userId: string, query: QuerySavedOpportunityDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const [rows, total] = await this.savedRepository.findAndCount({
      where: {
        userId,
        ...(query.targetType ? { targetType: query.targetType } : {}),
      },
      order: { createdAt: "DESC", id: "DESC" },
      skip: (page - 1) * limit,
      take: limit,
    });

    const jobIds = [...new Set(
      rows.filter((row) => row.targetType === SavedTargetType.JOB).map((row) => row.targetId),
    )];
    const projectIds = [...new Set(
      rows.filter((row) => row.targetType === SavedTargetType.PROJECT).map((row) => row.targetId),
    )];

    const [jobs, projects] = await Promise.all([
      jobIds.length
        ? this.jobsRepository.find({
            where: { id: In(jobIds) },
            relations: { organization: true },
          })
        : Promise.resolve([] as Job[]),
      projectIds.length
        ? this.projectsRepository.find({ where: { id: In(projectIds) } })
        : Promise.resolve([] as Project[]),
    ]);

    const jobsById = new Map(jobs.map((job) => [job.id, job]));
    const projectsById = new Map(projects.map((project) => [project.id, project]));
    const data = rows.map((row) => this.toResponse(row, jobsById, projectsById));

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async create(
    userId: string,
    dto: CreateSavedOpportunityDto,
  ): Promise<SavedOpportunityResponse> {
    if (dto.targetType === SavedTargetType.JOB) {
      const job = await this.jobsRepository.findOne({
        where: { id: dto.targetId },
        relations: { organization: true },
      });
      if (!job || !this.isJobVisible(job)) {
        throw new NotFoundException("Job not found");
      }
    } else {
      const project = await this.projectsRepository.findOneBy({ id: dto.targetId });
      if (!project || project.status !== ProjectStatus.OPEN) {
        throw new NotFoundException("Project not found");
      }
    }

    const entity = this.savedRepository.create({
      userId,
      targetType: dto.targetType,
      targetId: dto.targetId,
    });

    try {
      const saved = await this.savedRepository.save(entity);
      return {
        id: saved.id,
        targetType: saved.targetType,
        targetId: saved.targetId,
        createdAt: saved.createdAt,
        opportunity: await this.loadVisibleOpportunity(saved.targetType, saved.targetId),
      };
    } catch (error: unknown) {
      const pgError = error as { code?: string; driverError?: { code?: string } };
      if (pgError.code === "23505" || pgError.driverError?.code === "23505") {
        throw new ConflictException("Opportunity is already saved");
      }
      throw error;
    }
  }

  async remove(userId: string, id: string): Promise<{ message: string }> {
    const row = await this.savedRepository.findOne({ where: { id, userId } });
    if (!row) throw new NotFoundException("Saved opportunity not found");
    await this.savedRepository.remove(row);
    return { message: "Saved opportunity removed successfully" };
  }
}
