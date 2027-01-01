import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Res,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";

import { CurrentUser } from "@/common/decorators/current-user.decorator";
import { JwtGuard } from "@/common/guard/jwt.guard";
import { AuthUser } from "@/common/interfaces/auth-user.interface";
import { ConversationsService } from "./conversations.service";
import { CreateConversationDto } from "./dto/create-conversation.dto";
import { QueryConversationDto } from "./dto/query-conversation.dto";
import { QueryMessagesDto } from "./dto/query-messages.dto";
import { SendMessageDto } from "./dto/send-message.dto";
import { ConversationContextType } from "./entities/conversation.entity";

@ApiTags("Conversations")
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller("conversations")
export class ConversationsController {
  constructor(
    private readonly conversationsService: ConversationsService,
  ) {}

  @Post()
  @ApiOperation({
    summary: "Open or retrieve a conversation for a context",
    description:
      "Creates a conversation for an application, proposal or engagement, or returns the existing one with status 200.",
  })
  @ApiResponse({
    status: 201,
    description: "Conversation created (or 200 if it already existed)",
  })
  @ApiResponse({ status: 403, description: "Forbidden - not a context participant" })
  @ApiResponse({ status: 404, description: "Not Found - context not found" })
  async openConversation(
    @CurrentUser() actor: AuthUser,
    @Body() dto: CreateConversationDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.conversationsService.openConversation(actor, dto);
    if (!result.created) {
      res.status(HttpStatus.OK);
    }
    return result.conversation;
  }

  @Get()
  @ApiOperation({
    summary: "List conversations the current user participates in",
  })
  @ApiQuery({ name: "page", required: false, type: Number, description: "Page number (default: 1)" })
  @ApiQuery({ name: "limit", required: false, type: Number, description: "Items per page (default: 20, max: 100)" })
  @ApiQuery({
    name: "contextType",
    required: false,
    enum: ConversationContextType,
    description: "Filter by context type",
  })
  @ApiResponse({ status: 200, description: "Paginated list of conversations" })
  findAll(
    @CurrentUser() actor: AuthUser,
    @Query() query: QueryConversationDto,
  ) {
    return this.conversationsService.findAll(actor, query);
  }

  @Get(":id/messages")
  @ApiOperation({
    summary: "List messages in a conversation and mark it as read",
  })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiQuery({ name: "page", required: false, type: Number, description: "Page number (default: 1)" })
  @ApiQuery({ name: "limit", required: false, type: Number, description: "Items per page (default: 50, max: 100)" })
  @ApiResponse({ status: 200, description: "Paginated list of messages" })
  @ApiResponse({ status: 404, description: "Not Found - conversation not found or access denied" })
  findMessages(
    @CurrentUser() actor: AuthUser,
    @Param("id", ParseUUIDPipe) id: string,
    @Query() query: QueryMessagesDto,
  ) {
    return this.conversationsService.findMessages(actor, id, query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a single conversation by ID" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiResponse({ status: 200, description: "Conversation details" })
  @ApiResponse({ status: 404, description: "Not Found - conversation not found or access denied" })
  findOne(
    @CurrentUser() actor: AuthUser,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    return this.conversationsService.findOne(actor, id);
  }

  @Post(":id/messages")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Send a message in a conversation" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiResponse({ status: 201, description: "Message sent" })
  @ApiResponse({ status: 404, description: "Not Found - conversation not found or access denied" })
  sendMessage(
    @CurrentUser() actor: AuthUser,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: SendMessageDto,
  ) {
    return this.conversationsService.sendMessage(actor, id, dto);
  }
}
