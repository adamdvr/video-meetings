import { NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { type ProfileView, toProfileView } from '../profile.view.js';
import { UpdateNameCommand } from './update-name.command.js';

@CommandHandler(UpdateNameCommand)
export class UpdateNameHandler implements ICommandHandler<
  UpdateNameCommand,
  ProfileView
> {
  constructor(private readonly prisma: PrismaService) {}

  async execute({ userId, name }: UpdateNameCommand): Promise<ProfileView> {
    try {
      const user = await this.prisma.user.update({
        where: { id: userId },
        data: { name },
      });
      return toProfileView(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('User not found');
      }
      throw error;
    }
  }
}
