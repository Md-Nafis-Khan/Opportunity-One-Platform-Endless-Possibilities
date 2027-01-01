import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Engagement } from "./entities/engagement.entity";
import { Milestone } from "./entities/milestone.entity";
import { Review } from "./entities/review.entity";
import { NotificationsModule } from "@/modules/notifications/notifications.module";
import { EngagementsService } from "./engagements.service";
import { EngagementsController } from "./engagements.controller";

@Module({
  imports: [TypeOrmModule.forFeature([Engagement, Milestone, Review]), NotificationsModule],
  controllers: [EngagementsController],
  providers: [EngagementsService],
  exports: [EngagementsService],
})
export class EngagementsModule {}
