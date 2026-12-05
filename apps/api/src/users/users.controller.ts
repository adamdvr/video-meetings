import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { type AuthUser, JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { UpdateNameCommand } from './commands/update-name.command.js';
import { UpdateNameDto } from './dto/update-name.dto.js';
import type { ProfileView } from './profile.view.js';
import { GetProfileQuery } from './queries/get-profile.query.js';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('me')
  me(@CurrentUser() user: AuthUser): Promise<ProfileView> {
    return this.queryBus.execute(new GetProfileQuery(user.id));
  }

  @Patch('me')
  updateName(
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateNameDto,
  ): Promise<ProfileView> {
    return this.commandBus.execute(new UpdateNameCommand(user.id, dto.name));
  }
}
