import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";
import { ConversationParticipant } from "./conversation-participant.entity";

export enum ConversationContextType {
  APPLICATION = "APPLICATION",
  PROPOSAL = "PROPOSAL",
  ENGAGEMENT = "ENGAGEMENT",
}

@Entity({ name: "conversations" })
@Unique("UQ_conversations_context", ["contextType", "contextId"])
@Index("IDX_conversations_context", ["contextType", "contextId"])
@Index("IDX_conversations_last_message_at", ["lastMessageAt"])
export class Conversation {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({
    type: "enum",
    enum: ConversationContextType,
    enumName: "conversations_context_type_enum",
    name: "context_type",
  })
  contextType!: ConversationContextType;

  @Column({ type: "uuid", name: "context_id" })
  contextId!: string;

  @Column({ type: "uuid", name: "application_id", nullable: true })
  applicationId!: string | null;

  @Column({ type: "uuid", name: "proposal_id", nullable: true })
  proposalId!: string | null;

  @Column({ type: "uuid", name: "engagement_id", nullable: true })
  engagementId!: string | null;

  @Column({ type: "timestamptz", name: "last_message_at", nullable: true })
  lastMessageAt!: Date | null;

  @CreateDateColumn({ type: "timestamptz", name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamptz", name: "updated_at" })
  updatedAt!: Date;

  @OneToMany(
    () => ConversationParticipant,
    (participant) => participant.conversation,
  )
  participants!: ConversationParticipant[];
}
