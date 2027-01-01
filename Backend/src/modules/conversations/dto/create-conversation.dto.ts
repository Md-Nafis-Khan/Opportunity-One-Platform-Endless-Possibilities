import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsUUID } from "class-validator";
import { ConversationContextType } from "../entities/conversation.entity";

export class CreateConversationDto {
  @ApiProperty({ enum: ConversationContextType })
  @IsEnum(ConversationContextType)
  contextType!: ConversationContextType;

  @ApiProperty({ format: "uuid" })
  @IsUUID()
  contextId!: string;
}
