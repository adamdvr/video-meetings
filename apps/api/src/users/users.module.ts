import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { CreateUserHandler } from './commands/create-user.handler.js';
import { UpdateNameHandler } from './commands/update-name.handler.js';
import { FindUserByEmailHandler } from './queries/find-user-by-email.handler.js';
import { GetProfileHandler } from './queries/get-profile.handler.js';
import { UsersController } from './users.controller.js';

@Module({
  imports: [CqrsModule],
  controllers: [UsersController],
  providers: [
    CreateUserHandler,
    UpdateNameHandler,
    FindUserByEmailHandler,
    GetProfileHandler,
  ],
})
export class UsersModule {}
