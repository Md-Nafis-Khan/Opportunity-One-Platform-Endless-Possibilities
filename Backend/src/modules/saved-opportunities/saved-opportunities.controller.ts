import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import { JwtGuard } from "@/common/guard/jwt.guard";
import { AuthUser } from "@/common/interfaces/auth-user.interface";
import { CreateSavedOpportunityDto } from "./dto/create-saved-opportunity.dto";
import { QuerySavedOpportunityDto } from "./dto/query-saved-opportunity.dto";
import { SavedOpportunitiesService } from "./saved-opportunities.service";

@ApiTags("Saved Opportunities")
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller("saved-opportunities")
export class SavedOpportunitiesController {
  constructor(private readonly service: SavedOpportunitiesService) {}

  @Get()
  @ApiOperation({ summary: "List saved opportunities for the authenticated user" })
  @ApiResponse({ status: 200, description: "Paginated saved opportunities" })
  findAll(@Query() query: QuerySavedOpportunityDto, @CurrentUser() actor: AuthUser) {
    return this.service.findAll(actor.id, query);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Save an open job or project" })
  @ApiResponse({ status: 201, description: "Opportunity saved" })
  @ApiResponse({ status: 404, description: "Job or project not found" })
  @ApiResponse({ status: 409, description: "Opportunity is already saved" })
  create(@Body() dto: CreateSavedOpportunityDto, @CurrentUser() actor: AuthUser) {
    return this.service.create(actor.id, dto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Remove a saved opportunity" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiResponse({ status: 200, description: "Saved opportunity removed" })
  @ApiResponse({ status: 404, description: "Saved opportunity not found" })
  remove(@Param("id", ParseUUIDPipe) id: string, @CurrentUser() actor: AuthUser) {
    return this.service.remove(actor.id, id);
  }
}
