import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";

import { CurrentUser } from "@/common/decorators/current-user.decorator";
import { JwtGuard } from "@/common/guard/jwt.guard";
import { AuthUser } from "@/common/interfaces/auth-user.interface";

import { QueryNotificationDto } from "./dto/query-notification.dto";
import { NotificationsService } from "./notifications.service";

@ApiTags("Notifications")
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller("notifications")
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
  ) {}

  @Get("")
  @ApiOperation({ summary: "Get the current user's notifications" })
  findAll(
    @CurrentUser() actor: AuthUser,
    @Query() query: QueryNotificationDto,
  ) {
    return this.notificationsService.findAll(actor.id, query);
  }

  @Get("unread-count")
  @ApiOperation({ summary: "Get the current user's unread notification count" })
  getUnreadCount(@CurrentUser() actor: AuthUser) {
    return this.notificationsService.getUnreadCount(actor.id);
  }

  @Patch("read-all")
  @ApiOperation({ summary: "Mark all of the current user's notifications as read" })
  markAllRead(@CurrentUser() actor: AuthUser) {
    return this.notificationsService.markAllRead(actor.id);
  }

  @Patch(":id/read")
  @ApiOperation({ summary: "Mark a single notification as read" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  markRead(
    @CurrentUser() actor: AuthUser,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    return this.notificationsService.markRead(actor.id, id);
  }
}
