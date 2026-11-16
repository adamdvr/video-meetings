export interface ProfileView {
  id: string;
  email: string;
  name: string | null;
  createdAt: Date;
  avatarUpdatedAt: Date | null;
}
