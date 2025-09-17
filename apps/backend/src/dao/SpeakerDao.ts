import Speaker from "../models/Speaker";
import { ISpeaker } from "shared";
import { v4 as uuidv4 } from "uuid";

async function findAll(): Promise<ISpeaker[]> {
  return await Speaker.find().exec();
}

async function findById(id: string): Promise<ISpeaker | null> {
  return await Speaker.findOne({ id }).exec();
}

async function create(data: Partial<ISpeaker>): Promise<ISpeaker> {
  const speakerData = {
    ...data,
    id: data.id || uuidv4()
  };
  
  const speaker = new Speaker(speakerData);
  return await speaker.save();
}

async function update(id: string, updates: Partial<ISpeaker>): Promise<ISpeaker | null> {
  return await Speaker.findOneAndUpdate(
    { id },
    updates,
    { new: true, runValidators: true }
  ).exec();
}

async function deleteById(id: string): Promise<boolean> {
  const result = await Speaker.deleteOne({ id }).exec();
  return result.deletedCount > 0;
}

async function clearAll(): Promise<number> {
  const result = await Speaker.deleteMany({}).exec();
  return result.deletedCount || 0;
}

export const speakerDao = {
  findAll,
  findById,
  create,
  update,
  deleteById,
  clearAll
};
