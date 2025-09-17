import { layoutDao } from "../../dao";
import { serverLogger } from "../../utils/logger";
import { ILayout } from "../../models";
import layoutsData from "../../../mocks/layouts.mock.json";

export async function clearLayouts(): Promise<void> {
  serverLogger.info("Clearing existing layouts");
  
  const deletedCount = await layoutDao.clearAll();
  
  serverLogger.info({ count: deletedCount }, "Layouts cleared successfully");
}

export async function seedLayouts(): Promise<void> {
  serverLogger.info({ count: layoutsData.length }, "Starting to seed layouts");
  
  for (const layoutData of layoutsData) {
    try {
      const layout = await layoutDao.create(layoutData as Partial<ILayout>);
      
      serverLogger.info({ layoutName: layout.name }, "Created layout");
    } catch (error) {
      serverLogger.error({ layoutName: layoutData.name, error }, "Failed to create layout");
    }
  }
  
  serverLogger.info("Layouts seeding completed");
};
