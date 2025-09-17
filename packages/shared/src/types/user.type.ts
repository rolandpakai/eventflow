export interface IUser {
  id: string;
  username: string;
  email: string;
  password: string;
  companyName: string;
  img?: string;
  isVIP: boolean;
  createdAt: Date;
  updatedAt: Date;
}