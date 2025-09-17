import User from "../models/User";
import { IUser } from "shared";
import { IUserDocument } from "../models/User";
import { v4 as uuidv4 } from "uuid";

async function findAll(): Promise<IUser[]> {
  return await User.find().exec();
}

async function findById(id: string): Promise<IUser | null> {
  return await User.findOne({ id }).exec();
}

async function findByUsername(username: string): Promise<IUserDocument | null> {
  return await User.findOne({ username }).exec();
}

async function findByEmail(email: string): Promise<IUser | null> {
  return await User.findOne({ email }).exec();
}

async function create(data: Partial<IUser>): Promise<IUser> {
  const userData = {
    ...data,
    id: data.id || uuidv4()
  };
  
  const user = new User(userData);
  return await user.save();
}

async function update(id: string, updates: Partial<IUser>): Promise<IUser | null> {
  return await User.findOneAndUpdate(
    { id },
    updates,
    { new: true, runValidators: true }
  ).exec();
}

async function deleteById(id: string): Promise<boolean> {
  const result = await User.deleteOne({ id }).exec();
  return result.deletedCount > 0;
}

async function clearAll(): Promise<number> {
  const result = await User.deleteMany({}).exec();
  return result.deletedCount || 0;
}

export const userDao = {
  findAll,
  findById,
  findByUsername,
  findByEmail,
  create,
  update,
  deleteById,
  clearAll
};
