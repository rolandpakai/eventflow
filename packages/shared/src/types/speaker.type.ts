export interface ISpeaker {
  id: string;
  name: string;
  title: string;
  bio: string;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}