import { Controller, Get, UseGuards } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { type AuthUser, JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { ProfileView } from './profile.view.js';
import { GetProfileQuery } from './queries/get-profile.query.js';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get('me')
  me(@CurrentUser() user: AuthUser): Promise<ProfileView> {
    return this.queryBus.execute(new GetProfileQuery(user.id));
  }
}
