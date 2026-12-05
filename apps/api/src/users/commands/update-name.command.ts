import { Command } from '@nestjs/cqrs';
import type { ProfileView } from '../profile.view.js';

export class UpdateNameCommand extends Command<ProfileView> {
  constructor(
    public readonly userId: string,
    public readonly name: string | null,
  ) {
    super();
  }
}
