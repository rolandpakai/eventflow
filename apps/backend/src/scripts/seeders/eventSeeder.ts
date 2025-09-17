import { eventDao } from "../../dao";
import { serverLogger } from "../../utils/logger";
import eventsData from "../../../mocks/events.mock.json";

export async function clearEvents(): Promise<void> {
  serverLogger.info("Clearing existing events");
  
  const deletedCount = await eventDao.clearAll();
  
  serverLogger.info({ count: deletedCount }, "Events cleared successfully");
}

export async function seedEvents(): Promise<void> {
  serverLogger.info({ count: eventsData.length }, "Starting to seed events");
  
  for (const eventData of eventsData) {
    try {
      const processedEventData = {
        ...eventData,
        date: new Date(eventData.date),
        sessions: eventData.sessions.map((session: any) => ({
          ...session,
          from: new Date(session.from),
          to: new Date(session.to)
        })),
        registration: {
          ...eventData.registration,
          openDate: new Date(eventData.registration.openDate),
          closeDate: new Date(eventData.registration.closeDate),
          earlyBirdDeadline: new Date(eventData.registration.earlyBirdDeadline)
        }
      };

      const event = await eventDao.create(processedEventData);
      
      serverLogger.info({ eventTitle: event.title }, "Created event");
    } catch (error) {
      serverLogger.error({ 
        eventTitle: eventData.title, 
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        validationErrors: error instanceof Error && "errors" in error ? error.errors : undefined
      }, "Failed to create event");
    }
  }
  
  serverLogger.info("Events seeding completed");
}
