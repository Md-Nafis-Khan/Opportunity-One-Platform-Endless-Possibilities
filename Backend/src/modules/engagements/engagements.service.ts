import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, EntityManager, Repository } from "typeorm";

import { AuthUser } from "@/common/interfaces/auth-user.interface";
import { NotificationsService } from "@/modules/notifications/notifications.service";
import {
  NotificationReferenceType,
  NotificationType,
} from "@/modules/notifications/entities/notification.entity";
import { Role } from "@/common/enums/role.enum";

import { Engagement, EngagementStatus } from "./entities/engagement.entity";
import { Milestone, MilestoneStatus } from "./entities/milestone.entity";
import { Review } from "./entities/review.entity";
import { UpdateEngagementTermsDto } from "./dto/update-engagement-terms.dto";
import { CreateMilestoneDto } from "./dto/create-milestone.dto";
import { UpdateMilestoneStatusDto } from "./dto/update-milestone-status.dto";
import { CreateReviewDto } from "./dto/create-review.dto";

@Injectable()
export class EngagementsService {
  constructor(
    @InjectRepository(Engagement)
    private readonly engagements: Repository<Engagement>,

    @InjectRepository(Milestone)
    private readonly milestones: Repository<Milestone>,

    @InjectRepository(Review)
    private readonly reviews: Repository<Review>,

    private readonly dataSource: DataSource,
    private readonly notificationsService: NotificationsService,
  ) {}

  private otherParticipantId(engagement: Engagement, actorId: string): string {
    return engagement.clientUserId === actorId
      ? engagement.freelancerUserId
      : engagement.clientUserId;
  }

  private async notifyOtherParticipant(
    engagement: Engagement,
    actorId: string,
    type: NotificationType,
    title: string,
    body: string,
    manager?: EntityManager,
  ): Promise<void> {
    await this.notificationsService.create(
      {
        userId: this.otherParticipantId(engagement, actorId),
        type,
        referenceType: NotificationReferenceType.ENGAGEMENT,
        title,
        body,
        referenceId: engagement.id,
      },
      manager,
    );
  }

  private assertParticipant(
    engagement: Engagement,
    user: AuthUser,
    allowAdmin: boolean,
  ): void {
    const isAdmin = user.roles?.includes(Role.ADMIN) ?? false;
    if (allowAdmin && isAdmin) return;
    if (
      engagement.clientUserId !== user.id &&
      engagement.freelancerUserId !== user.id
    ) {
      throw new ForbiddenException(
        "You are not a participant of this engagement",
      );
    }
  }

  private async requireEngagement(id: string): Promise<Engagement> {
    const engagement = await this.engagements.findOne({ where: { id } });
    if (!engagement) {
      throw new NotFoundException(`Engagement with ID ${id} not found`);
    }
    return engagement;
  }

  private async requireMilestone(id: string): Promise<Milestone> {
    const milestone = await this.milestones.findOne({ where: { id } });
    if (!milestone) {
      throw new NotFoundException(`Milestone with ID ${id} not found`);
    }
    return milestone;
  }

  async findMine(user: AuthUser) {
    return this.engagements.find({
      where: [
        { clientUserId: user.id },
        { freelancerUserId: user.id },
      ],
      order: { createdAt: "DESC" },
    });
  }

  async findOne(id: string, user: AuthUser) {
    const engagement = await this.requireEngagement(id);
    this.assertParticipant(engagement, user, true);

    const [milestones, reviews] = await Promise.all([
      this.milestones.find({
        where: { engagementId: id },
        order: { createdAt: "ASC" },
      }),
      this.reviews.find({
        where: { engagementId: id },
        order: { createdAt: "DESC" },
      }),
    ]);

    return { ...engagement, milestones, reviews };
  }

  async updateTerms(
    id: string,
    dto: UpdateEngagementTermsDto,
    user: AuthUser,
  ) {
    const engagement = await this.requireEngagement(id);
    this.assertParticipant(engagement, user, true);
    if (engagement.status !== EngagementStatus.ACTIVE) {
      throw new ConflictException("Only active engagements can be updated");
    }

    engagement.agreedTerms = dto.agreedTerms ?? null;
    const saved = await this.engagements.save(engagement);
    await this.notifyOtherParticipant(
      saved,
      user.id,
      NotificationType.SYSTEM,
      "Engagement terms updated",
      "The agreed terms for your engagement were updated.",
    );
    return saved;
  }

  async addMilestone(
    id: string,
    dto: CreateMilestoneDto,
    user: AuthUser,
  ) {
    const engagement = await this.requireEngagement(id);
    this.assertParticipant(engagement, user, true);
    if (engagement.status !== EngagementStatus.ACTIVE) {
      throw new ConflictException(
        "Milestones can only be added to active engagements",
      );
    }

    const milestone = this.milestones.create({
      engagementId: engagement.id,
      title: dto.title,
      description: dto.description ?? null,
      dueDate: dto.dueDate,
      status: MilestoneStatus.PENDING,
      submittedAt: null,
      completedAt: null,
    });
    const saved = await this.milestones.save(milestone);
    await this.notifyOtherParticipant(
      engagement,
      user.id,
      NotificationType.MILESTONE_UPDATED,
      "New milestone added",
      `Milestone "${saved.title}" was added to your engagement.`,
    );
    return saved;
  }

  async updateMilestone(
    id: string,
    dto: UpdateMilestoneStatusDto,
    user: AuthUser,
  ) {
    const milestone = await this.requireMilestone(id);
    const engagement = await this.requireEngagement(milestone.engagementId);
    this.assertParticipant(engagement, user, true);

    if (milestone.status === MilestoneStatus.DONE) {
      throw new ConflictException("A completed milestone cannot be changed");
    }
    if (milestone.status === dto.status) return milestone;

    milestone.status = dto.status;
    if (dto.status === MilestoneStatus.SUBMITTED && !milestone.submittedAt) {
      milestone.submittedAt = new Date();
    }
    if (dto.status === MilestoneStatus.DONE) {
      if (!milestone.submittedAt) milestone.submittedAt = new Date();
      milestone.completedAt = new Date();
    }

    const saved = await this.milestones.save(milestone);
    if (
      dto.status === MilestoneStatus.SUBMITTED ||
      dto.status === MilestoneStatus.DONE
    ) {
      await this.notifyOtherParticipant(
        engagement,
        user.id,
        NotificationType.MILESTONE_UPDATED,
        dto.status === MilestoneStatus.SUBMITTED
          ? "Milestone submitted"
          : "Milestone completed",
        `Milestone "${saved.title}" is now ${saved.status}.`,
      );
    }
    return saved;
  }

  async removeMilestone(id: string, user: AuthUser) {
    const milestone = await this.requireMilestone(id);
    const engagement = await this.requireEngagement(milestone.engagementId);
    this.assertParticipant(engagement, user, true);

    if (milestone.status !== MilestoneStatus.PENDING) {
      throw new ConflictException("Only pending milestones can be deleted");
    }

    await this.milestones.delete(milestone.id);
    return { message: "Milestone deleted successfully" };
  }

  async complete(id: string, user: AuthUser) {
    return this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Engagement);
      const engagement = await repository.findOne({ where: { id } });
      if (!engagement) {
        throw new NotFoundException(`Engagement with ID ${id} not found`);
      }
      this.assertParticipant(engagement, user, true);
      if (engagement.status !== EngagementStatus.ACTIVE) {
        throw new ConflictException("Only active engagements can be completed");
      }

      engagement.status = EngagementStatus.COMPLETED;
      engagement.completedAt = new Date();
      const saved = await repository.save(engagement);
      await this.notifyOtherParticipant(
        saved,
        user.id,
        NotificationType.ENGAGEMENT_COMPLETED,
        "Engagement completed",
        "An engagement you participated in was marked complete.",
        manager,
      );
      return saved;
    });
  }

  async createReview(id: string, dto: CreateReviewDto, user: AuthUser) {
    const engagement = await this.requireEngagement(id);
    this.assertParticipant(engagement, user, false);
    if (engagement.status !== EngagementStatus.COMPLETED) {
      throw new ConflictException(
        "Reviews require a completed engagement",
      );
    }

    const existing = await this.reviews.findOne({
      where: { engagementId: id, reviewerUserId: user.id },
    });
    if (existing) {
      throw new ConflictException("You have already reviewed this engagement");
    }

    const revieweeUserId =
      engagement.clientUserId === user.id
        ? engagement.freelancerUserId
        : engagement.clientUserId;

    const review = this.reviews.create({
      engagementId: engagement.id,
      reviewerUserId: user.id,
      revieweeUserId,
      rating: dto.rating,
      comment: dto.comment ?? null,
    });

    try {
      const saved = await this.reviews.save(review);
      await this.notificationsService.create({
        userId: revieweeUserId,
        type: NotificationType.REVIEW_RECEIVED,
        referenceType: NotificationReferenceType.ENGAGEMENT,
        title: "Review received",
        body: `You received a ${dto.rating}/5 review.`,
        referenceId: engagement.id,
      });
      return saved;
    } catch (error: unknown) {
      const pgError = error as { code?: string; driverError?: { code?: string } };
      if (pgError.code === "23505" || pgError.driverError?.code === "23505") {
        throw new ConflictException("You have already reviewed this engagement");
      }
      throw error;
    }
  }
}
