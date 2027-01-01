import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { JobApplication } from "@/modules/applications/entities/job-application.entity";
import { Engagement } from "@/modules/engagements/entities/engagement.entity";
import { Job } from "@/modules/jobs/entities/job.entity";
import { NotificationsModule } from "@/modules/notifications/notifications.module";
import { OrganizationMembership } from "@/modules/organizations/entities/organization-membership.entity";
import { Project } from "@/modules/projects/entities/project.entity";
import { Proposal } from "@/modules/proposals/entities/proposal.entity";
import { User } from "@/modules/users/entities/user.entity";
import { ConversationsController } from "./conversations.controller";
import { ConversationsService } from "./conversations.service";
import { Conversation } from "./entities/conversation.entity";
import { ConversationParticipant } from "./entities/conversation-participant.entity";
import { Message } from "./entities/message.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Conversation,
      ConversationParticipant,
      Message,
      JobApplication,
      Job,
      OrganizationMembership,
      User,
      Proposal,
      Project,
      Engagement,
    ]),
    NotificationsModule,
  ],
  controllers: [ConversationsController],
  providers: [ConversationsService],
  exports: [ConversationsService],
})
export class ConversationsModule {}
