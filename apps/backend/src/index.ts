import "dotenv/config";
import { Server } from "http";
import server from "./server";
import { getPort, serverLogger } from "./utils";
import { mongoConnection } from "./config/mongodb";
import seedDb from "./scripts/seedDb";

export async function startServer(server: Server, port: number) {
  try {
    await mongoConnection.connect();
    
    server.listen(port, async () => {
      serverLogger.info({ port }, "Service is running");

      if (process.env.RUN_SEED === "true") {
        try {
          await seedDb();
          serverLogger.info("Initial database seeding completed");
        } catch (error) {
          serverLogger.error({ error }, "Failed to seed database on startup");
        }
      }
    });
  } catch (e) {
    serverLogger.error({ error: e }, "Failed to start server");
    process.exit(1);
  }
}

process.on("SIGINT", async () => {
  serverLogger.info("Received SIGINT, shutting down gracefully");
  await mongoConnection.disconnect();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  serverLogger.info("Received SIGTERM, shutting down gracefully");
  await mongoConnection.disconnect();
  process.exit(0);
});

startServer(server, getPort());
