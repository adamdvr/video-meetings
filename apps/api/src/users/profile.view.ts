export interface ProfileView {
  id: string;
  email: string;
  name: string | null;
  createdAt: Date;
  avatarUpdatedAt: Date | null;
}

export const toProfileView = (user: {
  id: string;
  email: string;
  name: string | null;
  createdAt: Date;
}): ProfileView => ({
  id: user.id,
  email: user.email,
  name: user.name,
  createdAt: user.createdAt,
  avatarUpdatedAt: null,
});
