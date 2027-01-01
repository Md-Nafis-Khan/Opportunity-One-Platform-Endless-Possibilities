import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";

import { User } from "@/modules/users/entities/user.entity";

/** Values of the existing `notifications_type_enum` PostgreSQL type. */
export enum NotificationType {
  NEW_MESSAGE = "NEW_MESSAGE",
  APPLICATION_SUBMITTED = "APPLICATION_SUBMITTED",
  APPLICATION_STATUS_CHANGED = "APPLICATION_STATUS_CHANGED",
  PROPOSAL_SUBMITTED = "PROPOSAL_SUBMITTED",
  PROPOSAL_STATUS_CHANGED = "PROPOSAL_STATUS_CHANGED",
  ENGAGEMENT_CREATED = "ENGAGEMENT_CREATED",
  MILESTONE_UPDATED = "MILESTONE_UPDATED",
  ENGAGEMENT_COMPLETED = "ENGAGEMENT_COMPLETED",
  REVIEW_RECEIVED = "REVIEW_RECEIVED",
  SYSTEM = "SYSTEM",
}

/** Values stored in the `reference_type` varchar column, used for deep links. */
export enum NotificationReferenceType {
  APPLICATION = "APPLICATION",
  PROPOSAL = "PROPOSAL",
  ENGAGEMENT = "ENGAGEMENT",
  CONVERSATION = "CONVERSATION",
  SYSTEM = "SYSTEM",
}

@Entity({ name: "notifications" })
@Index("IDX_notifications_user_created", { synchronize: false })
@Index("IDX_notifications_user_is_read", { synchronize: false })
export class Notification {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "user_id" })
  userId!: string;

  @ManyToOne(() => User, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id", referencedColumnName: "id" })
  user!: User;

  @Column({
    type: "enum",
    enum: NotificationType,
    enumName: "notifications_type_enum",
    default: NotificationType.SYSTEM,
  })
  type!: NotificationType;

  @Column({ type: "varchar", length: 200, name: "title" })
  title!: string;

  @Column({ type: "text", name: "body" })
  body!: string;

  @Column({ type: "varchar", length: 50, name: "reference_type", nullable: true })
  referenceType!: string | null;

  @Column({ type: "uuid", name: "reference_id", nullable: true })
  referenceId!: string | null;

  @Column({ type: "boolean", name: "is_read", default: false })
  isRead!: boolean;

  @Column({ type: "timestamptz", name: "read_at", nullable: true })
  readAt!: Date | null;

  @CreateDateColumn({ type: "timestamptz", name: "created_at" })
  createdAt!: Date;
}
