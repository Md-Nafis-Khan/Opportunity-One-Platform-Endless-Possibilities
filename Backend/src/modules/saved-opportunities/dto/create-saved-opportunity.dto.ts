import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsUUID } from "class-validator";
import { SavedTargetType } from "../entities/saved-opportunity.entity";

export class CreateSavedOpportunityDto {
  @ApiProperty({ enum: SavedTargetType, example: SavedTargetType.JOB })
  @IsEnum(SavedTargetType)
  targetType!: SavedTargetType;

  @ApiProperty({ format: "uuid" })
  @IsUUID()
  targetId!: string;
}
