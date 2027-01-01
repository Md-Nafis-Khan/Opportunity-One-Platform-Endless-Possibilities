import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
  EntityManager,
  FindOptionsWhere,
  Repository,
} from "typeorm";

import { QueryNotificationDto } from "./dto/query-notification.dto";
import {
  Notification,
  NotificationReferenceType,
  NotificationType,
} from "./entities/notification.entity";

export interface NotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  referenceType?: NotificationReferenceType | string | null;
  referenceId?: string | null;
}

export interface NotificationListMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  unreadCount: number;
}

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
  ) {}

  private getRepository(manager?: EntityManager): Repository<Notification> {
    return manager
      ? manager.getRepository(Notification)
      : this.notificationRepository;
  }

  private inferReferenceType(
    type: NotificationType,
  ): NotificationReferenceType | null {
    switch (type) {
      case NotificationType.NEW_MESSAGE:
        return NotificationReferenceType.CONVERSATION;
      case NotificationType.APPLICATION_SUBMITTED:
      case NotificationType.APPLICATION_STATUS_CHANGED:
        return NotificationReferenceType.APPLICATION;
      case NotificationType.PROPOSAL_SUBMITTED:
      case NotificationType.PROPOSAL_STATUS_CHANGED:
        return NotificationReferenceType.PROPOSAL;
      case NotificationType.ENGAGEMENT_CREATED:
      case NotificationType.MILESTONE_UPDATED:
      case NotificationType.ENGAGEMENT_COMPLETED:
      case NotificationType.REVIEW_RECEIVED:
        return NotificationReferenceType.ENGAGEMENT;
      default:
        return null;
    }
  }

  private toDto(notification: Notification): Record<string, unknown> {
    return {
      id: notification.id,
      type: notification.type,
      title: notification.title,
      body: notification.body,
      referenceType: notification.referenceType,
      referenceId: notification.referenceId,
      isRead: notification.isRead,
      readAt: notification.readAt,
      createdAt: notification.createdAt,
    };
  }

  async findAll(
    userId: string,
    query: QueryNotificationDto,
  ): Promise<{
    data: Record<string, unknown>[];
    meta: NotificationListMeta;
  }> {
    const page = query?.page ?? 1;
    const limit = query?.limit ?? 10;

    const where: FindOptionsWhere<Notification> = { userId };
    if (query?.isRead !== undefined) {
      where.isRead = query.isRead;
    }
    if (query?.type !== undefined) {
      where.type = query.type;
    }
    if (query?.referenceType !== undefined) {
      where.referenceType = query.referenceType;
    }

    const [rows, total, unreadCount] = await Promise.all([
      this.notificationRepository.find({
        where,
        order: { createdAt: "DESC", id: "DESC" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.notificationRepository.count({ where }),
      this.notificationRepository.count({
        where: { userId, isRead: false },
      }),
    ]);

    return {
      data: rows.map((row) => this.toDto(row)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        unreadCount,
      },
    };
  }

  async getUnreadCount(userId: string): Promise<{ unreadCount: number }> {
    const unreadCount = await this.notificationRepository.count({
      where: { userId, isRead: false },
    });

    return { unreadCount };
  }

  async markRead(
    userId: string,
    id: string,
  ): Promise<Record<string, unknown>> {
    const notification = await this.notificationRepository.findOne({
      where: { id, userId },
    });

    if (!notification) {
      throw new NotFoundException("Notification not found");
    }

    if (notification.isRead) {
      return this.toDto(notification);
    }

    notification.isRead = true;
    notification.readAt = new Date();

    const saved = await this.notificationRepository.save(notification);
    return this.toDto(saved);
  }

  async markAllRead(
    userId: string,
  ): Promise<{ message: string; updatedCount: number }> {
    const result = await this.notificationRepository.update(
      { userId, isRead: false },
      { isRead: true, readAt: new Date() },
    );

    return {
      message: "All notifications marked as read",
      updatedCount: result.affected ?? 0,
    };
  }

  async create(
    input: NotificationInput,
    manager?: EntityManager,
  ): Promise<Record<string, unknown> | null> {
    const repository = this.getRepository(manager);
    const referenceType = input.referenceType ?? this.inferReferenceType(input.type);
    const referenceId = input.referenceId ?? null;

    // Keep one unread NEW_MESSAGE notification per recipient/conversation.
    if (
      input.type === NotificationType.NEW_MESSAGE &&
      referenceType === NotificationReferenceType.CONVERSATION &&
      referenceId
    ) {
      const existing = await repository.findOne({
        where: {
          userId: input.userId,
          type: NotificationType.NEW_MESSAGE,
          referenceType,
          referenceId,
          isRead: false,
        },
      });

      if (existing) {
        existing.title = input.title;
        existing.body = input.body;
        const saved = await repository.save(existing);
        return this.toDto(saved);
      }
    }

    const entity = repository.create({
      userId: input.userId,
      type: input.type,
      title: input.title,
      body: input.body,
      referenceType,
      referenceId,
      isRead: false,
      readAt: null,
    });

    const saved = await repository.save(entity);
    return this.toDto(saved);
  }

  async createMany(
    inputs: NotificationInput[],
    manager?: EntityManager,
  ): Promise<void> {
    for (const input of inputs) {
      await this.create(input, manager);
    }
  }

  async markConversationRead(
    userId: string,
    conversationId: string,
    manager?: EntityManager,
  ): Promise<void> {
    const repository = this.getRepository(manager);

    await repository.update(
      {
        userId,
        referenceType: NotificationReferenceType.CONVERSATION,
        referenceId: conversationId,
        isRead: false,
      },
      { isRead: true, readAt: new Date() },
    );
  }
}
