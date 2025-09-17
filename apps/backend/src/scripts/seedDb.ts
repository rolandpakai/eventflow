import { mongoConnection } from "../config/mongodb";
import { serverLogger } from "../utils/logger";
import { clearSpeakers, seedSpeakers } from "./seeders/speakerSeeder";
import { clearEvents, seedEvents } from "./seeders/eventSeeder";
import { clearLayouts, seedLayouts } from "./seeders/layoutSeeder";

const seedDb = async ({ clear = true, connectDb = false } = {}): Promise<void> => {
  try {
    if (connectDb) {
      await mongoConnection.connect();
    }

    if (clear) {
      await clearSpeakers();
      await clearLayouts();
      await clearEvents();
    }
    
    await seedSpeakers();
    await seedLayouts();
    await seedEvents();
    
    serverLogger.info("Database seeding completed successfully");
  } catch (error) {
    serverLogger.error({ error }, "Error seeding database");
    throw error;
  }
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const clear = process.argv.includes("--clear");

  seedDb({ clear, connectDb: true })
    .then(() => {
      serverLogger.info("Seeding process completed");
      process.exit(0);
    })
    .catch((error) => {
      serverLogger.error({ error }, "Seeding process failed");
      process.exit(1);
    });
}

export default seedDb;