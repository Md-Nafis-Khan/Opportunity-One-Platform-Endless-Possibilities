
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { ProposalsController } from "./proposals.controller";
import { ProposalsService } from "./proposals.service";

import { Proposal } from "./entities/proposal.entity";
import { ProposalStatusHistory } from "./entities/proposal-status-history.entity";
import { Project } from "@/modules/projects/entities/project.entity";
import { User } from "@/modules/users/entities/user.entity";
import { NotificationsModule } from "@/modules/notifications/notifications.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Proposal,
      ProposalStatusHistory,
      Project,
      User,
    ]),
    NotificationsModule,
  ],
  controllers: [ProposalsController],
  providers: [ProposalsService],
  exports: [ProposalsService],
})
export class ProposalsModule {}
