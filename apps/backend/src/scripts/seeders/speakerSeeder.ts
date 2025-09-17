import { speakerDao } from "../../dao";
import { serverLogger } from "../../utils/logger";
import speakersData from "../../../mocks/speakers.mock.json";

export async function clearSpeakers(): Promise<void> {
  serverLogger.info("Clearing existing speakers");
  
  const deletedCount = await speakerDao.clearAll();
  
  serverLogger.info({ count: deletedCount }, "Speakers cleared successfully");
}

export async function seedSpeakers(): Promise<void> {
  serverLogger.info({ count: speakersData.length }, "Starting to seed Speakers");
  
  for (const speakerData of speakersData) {
    const { id, name, title, bio, image } = speakerData;
    try {
      const speaker = await speakerDao.create({
        id,
        name,
        title,
        bio,
        image
      });
      
      serverLogger.info({ speakerName: speaker.name }, "Created speaker");
    } catch (error) {
      serverLogger.error({ speakerName: speakerData.name, error }, "Failed to create speaker");
    }
  }
  
  serverLogger.info("Speakers seeding completed");
}
