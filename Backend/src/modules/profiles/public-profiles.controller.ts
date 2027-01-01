import { Controller, Get, Param, ParseUUIDPipe } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";

import { ProfilesService } from "./profiles.service";

@ApiTags("Professional Profiles")
@Controller("profiles/public")
export class PublicProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Get(":userId")
  @ApiOperation({
    summary: "Get a user's public professional profile",
    description:
      "Returns safe public fields only. If the user has not created a profile, `profile` is null.",
  })
  findPublicProfile(@Param("userId", ParseUUIDPipe) userId: string) {
    return this.profilesService.findPublicProfile(userId);
  }
}
