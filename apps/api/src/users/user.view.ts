import type { User } from '../generated/prisma/client.js';

export interface UserView {
  id: string;
  email: string;
  name: string | null;
  passwordHash: string;
}

export const toUserView = ({
  id,
  email,
  name,
  passwordHash,
}: User): UserView => ({
  id,
  email,
  name,
  passwordHash,
});
