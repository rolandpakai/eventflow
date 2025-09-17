import { Layout, ILayout } from "../models";
import { v4 as uuidv4 } from "uuid";

async function findAll(): Promise<ILayout[]> {
  return await Layout.find({}).sort({ name: 1 }).exec();
}

async function findById(id: string): Promise<ILayout | null> {
  return await Layout.findOne({ id }).exec();
}

async function create(data: Partial<ILayout>): Promise<ILayout> {
  const layoutData = {
    ...data,
    id: data.id || uuidv4()
  };
  
  const layout = new Layout(layoutData);
  return await layout.save();
}

async function update(id: string, updates: Partial<ILayout>): Promise<ILayout | null> {
  return await Layout.findOneAndUpdate(
    { id },
    updates,
    { new: true, runValidators: true }
  ).exec();
}

async function deleteById(id: string): Promise<boolean> {
  const result = await Layout.deleteOne({ id }).exec();
  return result.deletedCount > 0;
}

async function clearAll(): Promise<number> {
  const result = await Layout.deleteMany({}).exec();
  return result.deletedCount || 0;
}

export const layoutDao = {
  findAll,
  findById,
  create,
  update,
  deleteById,
  clearAll,
};
