import { ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type, TransformFnParams } from "class-transformer";
import { IsBoolean, IsEnum, IsInt, IsOptional, Max, Min } from "class-validator";

import {
  NotificationReferenceType,
  NotificationType,
} from "../entities/notification.entity";

export class QueryNotificationDto {
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  page = 1;

  @ApiPropertyOptional({ default: 10, minimum: 1, maximum: 100 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100)
  limit = 10;

  // @Type(() => String) prevents global enableImplicitConversion from turning
  // "false" into boolean true before the explicit transform runs.
  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @Type(() => String)
  @Transform(({ value }: TransformFnParams) => {
    if (value === undefined || value === null || value === "") {
      return undefined;
    }
    if (typeof value === "boolean") {
      return value;
    }
    if (typeof value === "string") {
      const normalized = value.trim().toLowerCase();
      if (normalized === "true") return true;
      if (normalized === "false") return false;
    }
    return value;
  })
  @IsBoolean()
  isRead?: boolean;

  @ApiPropertyOptional({ enum: NotificationType })
  @IsOptional() @IsEnum(NotificationType)
  type?: NotificationType;

  @ApiPropertyOptional({ enum: NotificationReferenceType })
  @IsOptional() @IsEnum(NotificationReferenceType)
  referenceType?: NotificationReferenceType;
}
