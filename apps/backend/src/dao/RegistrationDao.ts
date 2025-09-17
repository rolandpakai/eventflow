import Registration from "../models/Registration";
import { IRegistration } from "shared";
import { v4 as uuidv4 } from "uuid";

async function findAll(): Promise<IRegistration[]> {
  return await Registration.find().exec();
}

async function findById(id: string): Promise<IRegistration | null> {
  return await Registration.findOne({ id }).exec();
}

async function findByEventId(eventId: string): Promise<IRegistration[]> {
  return await Registration.find({ eventId }).sort({ registrationDate: -1 }).exec();
}

async function findByUserId(userId: string): Promise<IRegistration[]> {
  return await Registration.find({ userId }).sort({ registrationDate: -1 }).exec();
}

async function findByEventAndUser(eventId: string, userId: string): Promise<IRegistration | null> {
  return await Registration.findOne({ eventId, userId }).exec();
}

async function create(data: Partial<IRegistration>): Promise<IRegistration> {
  const registrationData = {
    ...data,
    id: data.id || uuidv4()
  };
  
  const registration = new Registration(registrationData);
  return await registration.save();
}

async function update(id: string, updates: Partial<IRegistration>): Promise<IRegistration | null> {
  return await Registration.findOneAndUpdate(
    { id },
    updates,
    { new: true, runValidators: true }
  ).exec();
}

async function deleteById(id: string): Promise<boolean> {
  const result = await Registration.deleteOne({ id }).exec();
  return result.deletedCount > 0;
}

async function clearAll(): Promise<number> {
  const result = await Registration.deleteMany({}).exec();
  return result.deletedCount || 0;
}

export const registrationDao = {
  findAll,
  findById,
  findByEventId,
  findByUserId,
  findByEventAndUser,
  create,
  update,
  deleteById,
  clearAll,
};
