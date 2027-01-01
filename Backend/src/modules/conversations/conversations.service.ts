import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, EntityManager, In, Repository } from "typeorm";

import { AuthUser } from "@/common/interfaces/auth-user.interface";
import { Role } from "@/common/enums/role.enum";
import { JobApplication } from "@/modules/applications/entities/job-application.entity";
import { Engagement } from "@/modules/engagements/entities/engagement.entity";
import { Job } from "@/modules/jobs/entities/job.entity";
import {
  MembershipRole,
  OrganizationMembership,
} from "@/modules/organizations/entities/organization-membership.entity";
import { Project } from "@/modules/projects/entities/project.entity";
import { Proposal } from "@/modules/proposals/entities/proposal.entity";
import { User } from "@/modules/users/entities/user.entity";
import { NotificationsService } from "@/modules/notifications/notifications.service";
import {
  NotificationReferenceType,
  NotificationType,
} from "@/modules/notifications/entities/notification.entity";

import { CreateConversationDto } from "./dto/create-conversation.dto";
import { QueryConversationDto } from "./dto/query-conversation.dto";
import { QueryMessagesDto } from "./dto/query-messages.dto";
import { SendMessageDto } from "./dto/send-message.dto";
import {
  Conversation,
  ConversationContextType,
} from "./entities/conversation.entity";
import { ConversationParticipant } from "./entities/conversation-participant.entity";
import { Message } from "./entities/message.entity";

export interface SafeUserDto {
  id: string;
  fullName: string;
  role: Role;
}

export interface ConversationParticipantDto {
  userId: string;
  joinedAt: Date;
  lastReadAt: Date | null;
  user: SafeUserDto;
}

export interface ConversationDto {
  id: string;
  contextType: string;
  contextId: string;
  applicationId: string | null;
  proposalId: string | null;
  engagementId: string | null;
  lastMessageAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  participants: ConversationParticipantDto[];
}

export interface MessageDto {
  id: string;
  conversationId: string;
  senderUserId: string;
  content: string;
  createdAt: Date;
  sender: SafeUserDto;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

@Injectable()
export class ConversationsService {
  constructor(
    @InjectRepository(Conversation)
    private readonly conversations: Repository<Conversation>,
    @InjectRepository(ConversationParticipant)
    private readonly participants: Repository<ConversationParticipant>,
    @InjectRepository(Message)
    private readonly messages: Repository<Message>,
    @InjectRepository(JobApplication)
    private readonly jobApplications: Repository<JobApplication>,
    @InjectRepository(Job)
    private readonly jobs: Repository<Job>,
    @InjectRepository(OrganizationMembership)
    private readonly memberships: Repository<OrganizationMembership>,
    @InjectRepository(User)
    private readonly users: Repository<User>,
    @InjectRepository(Proposal)
    private readonly proposals: Repository<Proposal>,
    @InjectRepository(Project)
    private readonly projects: Repository<Project>,
    @InjectRepository(Engagement)
    private readonly engagements: Repository<Engagement>,
    private readonly dataSource: DataSource,
    private readonly notificationsService: NotificationsService,
  ) {}

  private static toSafeUser(user: User): SafeUserDto {
    return {
      id: user.id,
      fullName: user.fullName,
      role: user.role,
    };
  }

  private static toConversationDto(
    conversation: Conversation,
  ): ConversationDto {
    return {
      id: conversation.id,
      contextType: conversation.contextType,
      contextId: conversation.contextId,
      applicationId: conversation.applicationId,
      proposalId: conversation.proposalId,
      engagementId: conversation.engagementId,
      lastMessageAt: conversation.lastMessageAt,
      createdAt: conversation.createdAt,
      updatedAt: conversation.updatedAt,
      participants: (conversation.participants ?? []).map((participant) => ({
        userId: participant.userId,
        joinedAt: participant.joinedAt,
        lastReadAt: participant.lastReadAt,
        user: ConversationsService.toSafeUser(participant.user),
      })),
    };
  }

  private static toMessageDto(message: Message): MessageDto {
    return {
      id: message.id,
      conversationId: message.conversationId,
      senderUserId: message.senderUserId,
      content: message.content,
      createdAt: message.createdAt,
      sender: ConversationsService.toSafeUser(message.sender),
    };
  }

  private static isUniqueViolation(error: unknown): boolean {
    const pgError = error as { code?: string; driverError?: { code?: string } };
    return pgError?.code === "23505" || pgError?.driverError?.code === "23505";
  }

  private async loadConversation(
    id: string,
    manager?: EntityManager,
  ): Promise<Conversation | null> {
    const repo = manager
      ? manager.getRepository(Conversation)
      : this.conversations;
    return repo.findOne({
      where: { id },
      relations: { participants: { user: true } },
      order: { participants: { joinedAt: "ASC" } },
    });
  }

  private async requireParticipant(
    conversationId: string,
    userId: string,
    manager?: EntityManager,
  ): Promise<Conversation> {
    const conversation = await this.loadConversation(conversationId, manager);
    if (
      !conversation ||
      !(conversation.participants ?? []).some((p) => p.userId === userId)
    ) {
      throw new NotFoundException("Conversation not found");
    }
    return conversation;
  }

  private async syncParticipants(
    conversationId: string,
    participantIds: string[],
    manager?: EntityManager,
  ): Promise<void> {
    const repo = manager
      ? manager.getRepository(ConversationParticipant)
      : this.participants;
    const existing = await repo.find({ where: { conversationId } });
    const existingUserIds = new Set(existing.map((p) => p.userId));
    const missing = participantIds.filter((userId) => !existingUserIds.has(userId));
    if (missing.length === 0) return;

    try {
      await repo.save(
        missing.map((userId) =>
          repo.create({
            conversationId,
            userId,
            lastReadAt: null,
          }),
        ),
      );
    } catch (error: unknown) {
      // Another request may have added the same participant concurrently.
      if (!ConversationsService.isUniqueViolation(error)) throw error;
    }
  }

  private async resolveContextParticipants(
    actor: AuthUser,
    dto: CreateConversationDto,
  ): Promise<string[]> {
    switch (dto.contextType) {
      case ConversationContextType.APPLICATION: {
        const application = await this.jobApplications.findOneBy({
          id: dto.contextId,
        });
        if (!application) throw new NotFoundException("Application not found");
        const job = await this.jobs.findOneBy({ id: application.jobId });
        if (!job) throw new NotFoundException("Job not found");

        const ownerMemberships = await this.memberships.find({
          where: {
            organizationId: job.organizationId,
            role: MembershipRole.OWNER,
          },
        });
        const ownerCandidateIds = [
          ...new Set(ownerMemberships.map((membership) => membership.userId)),
        ];
        const activeOwners = ownerCandidateIds.length
          ? await this.users.find({
              where: { id: In(ownerCandidateIds), isActive: true },
            })
          : [];

        return [
          ...new Set([application.applicantId, ...activeOwners.map((u) => u.id)]),
        ];
      }
      case ConversationContextType.PROPOSAL: {
        const proposal = await this.proposals.findOne({
          where: { id: dto.contextId },
          relations: { freelancer: true, project: { client: true } },
        });
        if (!proposal) throw new NotFoundException("Proposal not found");
        return [
          ...new Set([proposal.freelancer.id, proposal.project.client.id]),
        ];
      }
      case ConversationContextType.ENGAGEMENT: {
        const engagement = await this.engagements.findOneBy({
          id: dto.contextId,
        });
        if (!engagement) throw new NotFoundException("Engagement not found");
        return [
          ...new Set([engagement.clientUserId, engagement.freelancerUserId]),
        ];
      }
      default:
        throw new NotFoundException("Conversation context not found");
    }
  }

  async openConversation(
    actor: AuthUser,
    dto: CreateConversationDto,
  ): Promise<{ conversation: ConversationDto; created: boolean }> {
    const participantIds = await this.resolveContextParticipants(actor, dto);
    if (!participantIds.includes(actor.id)) {
      throw new ForbiddenException(
        "You are not authorized to access this conversation",
      );
    }

    const existing = await this.conversations.findOneBy({
      contextType: dto.contextType,
      contextId: dto.contextId,
    });
    if (existing) {
      await this.syncParticipants(existing.id, participantIds);
      const conversation = await this.requireParticipant(existing.id, actor.id);
      return {
        conversation: ConversationsService.toConversationDto(conversation),
        created: false,
      };
    }

    try {
      return await this.dataSource.transaction(async (manager) => {
        const conversationRepo = manager.getRepository(Conversation);
        const conversation = await conversationRepo.save(
          conversationRepo.create({
            contextType: dto.contextType,
            contextId: dto.contextId,
            applicationId:
              dto.contextType === ConversationContextType.APPLICATION
                ? dto.contextId
                : null,
            proposalId:
              dto.contextType === ConversationContextType.PROPOSAL
                ? dto.contextId
                : null,
            engagementId:
              dto.contextType === ConversationContextType.ENGAGEMENT
                ? dto.contextId
                : null,
            lastMessageAt: null,
          }),
        );

        const participantRepo = manager.getRepository(ConversationParticipant);
        await participantRepo.save(
          participantIds.map((userId) =>
            participantRepo.create({
              conversationId: conversation.id,
              userId,
              lastReadAt: null,
            }),
          ),
        );

        const loaded = await this.requireParticipant(
          conversation.id,
          actor.id,
          manager,
        );
        return {
          conversation: ConversationsService.toConversationDto(loaded),
          created: true,
        };
      });
    } catch (error: unknown) {
      if (!ConversationsService.isUniqueViolation(error)) throw error;

      const raced = await this.conversations.findOneBy({
        contextType: dto.contextType,
        contextId: dto.contextId,
      });
      if (!raced) throw error;
      await this.syncParticipants(raced.id, participantIds);
      const conversation = await this.requireParticipant(raced.id, actor.id);
      return {
        conversation: ConversationsService.toConversationDto(conversation),
        created: false,
      };
    }
  }

  async findAll(
    actor: AuthUser,
    query: QueryConversationDto,
  ): Promise<PaginatedResponse<ConversationDto>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const qb = this.conversations
      .createQueryBuilder("conversation")
      .innerJoinAndSelect("conversation.participants", "participant")
      .leftJoinAndSelect("participant.user", "user")
      .where(
        `EXISTS (
          SELECT 1 FROM "conversation_participants" cp
          WHERE cp."conversation_id" = conversation.id
            AND cp."user_id" = :actorId
        )`,
        { actorId: actor.id },
      );

    if (query.contextType) {
      qb.andWhere("conversation.contextType = :contextType", {
        contextType: query.contextType,
      });
    }

    const [rows, total] = await qb
      .orderBy("conversation.lastMessageAt", "DESC", "NULLS LAST")
      .addOrderBy("conversation.createdAt", "DESC")
      .addOrderBy("conversation.id", "DESC")
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data: rows.map(ConversationsService.toConversationDto),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(actor: AuthUser, id: string): Promise<ConversationDto> {
    const conversation = await this.requireParticipant(id, actor.id);
    return ConversationsService.toConversationDto(conversation);
  }

  async findMessages(
    actor: AuthUser,
    id: string,
    query: QueryMessagesDto,
  ): Promise<PaginatedResponse<MessageDto>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 50;

    return this.dataSource.transaction(async (manager) => {
      await this.requireParticipant(id, actor.id, manager);

      await manager.getRepository(ConversationParticipant).update(
        { conversationId: id, userId: actor.id },
        { lastReadAt: new Date() },
      );
      await this.notificationsService.markConversationRead(
        actor.id,
        id,
        manager,
      );

      const [rows, total] = await manager
        .getRepository(Message)
        .createQueryBuilder("message")
        .innerJoinAndSelect("message.sender", "sender")
        .where("message.conversationId = :conversationId", { conversationId: id })
        .orderBy("message.createdAt", "ASC")
        .addOrderBy("message.id", "ASC")
        .skip((page - 1) * limit)
        .take(limit)
        .getManyAndCount();

      return {
        data: rows.map(ConversationsService.toMessageDto),
        meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
      };
    });
  }

  async sendMessage(
    actor: AuthUser,
    id: string,
    dto: SendMessageDto,
  ): Promise<MessageDto> {
    return this.dataSource.transaction(async (manager) => {
      await this.requireParticipant(id, actor.id, manager);

      const sender = await manager.getRepository(User).findOneBy({
        id: actor.id,
      });
      const senderName = sender?.fullName || "A participant";

      const messageRepo = manager.getRepository(Message);
      const message = await messageRepo.save(
        messageRepo.create({
          conversationId: id,
          senderUserId: actor.id,
          content: dto.content,
          createdAt: new Date(),
        }),
      );

      await manager
        .getRepository(Conversation)
        .update({ id }, { lastMessageAt: message.createdAt });
      await manager.getRepository(ConversationParticipant).update(
        { conversationId: id, userId: actor.id },
        { lastReadAt: message.createdAt },
      );
      await this.notificationsService.markConversationRead(
        actor.id,
        id,
        manager,
      );

      const otherParticipants = await manager
        .getRepository(ConversationParticipant)
        .createQueryBuilder("participant")
        .innerJoinAndSelect("participant.user", "user")
        .where("participant.conversationId = :conversationId", {
          conversationId: id,
        })
        .andWhere("participant.userId <> :senderId", { senderId: actor.id })
        .getMany();

      const body =
        dto.content.length > 300
          ? `${dto.content.slice(0, 297)}...`
          : dto.content;

      for (const participant of otherParticipants) {
        if (participant.user && !participant.user.isActive) continue;
        await this.notificationsService.create(
          {
            userId: participant.userId,
            type: NotificationType.NEW_MESSAGE,
            referenceType: NotificationReferenceType.CONVERSATION,
            title: `${senderName} sent you a message`,
            body,
            referenceId: id,
          },
          manager,
        );
      }

      return {
        id: message.id,
        conversationId: message.conversationId,
        senderUserId: message.senderUserId,
        content: message.content,
        createdAt: message.createdAt,
        sender: sender
          ? ConversationsService.toSafeUser(sender)
          : {
              id: actor.id,
              fullName: senderName,
              role: (actor.roles?.[0] as Role) ?? Role.JOB_SEEKER,
            },
      };
    });
  }
}
