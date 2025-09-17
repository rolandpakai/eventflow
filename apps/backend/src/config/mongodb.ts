import mongoose from "mongoose";
import { serverLogger } from "../utils/logger";

class MongoDBConnection {
  private connectionString: string;

  constructor() {
    this.connectionString = process.env.MONGODB_URL || "mongodb://localhost:27017/eventflow";
  }

  async connect(): Promise<void> {
    try {
      await mongoose.connect(this.connectionString);
      serverLogger.info("Connected to MongoDB successfully");
    } catch (error) {
      serverLogger.error({ error }, "Failed to connect to MongoDB");
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      await mongoose.disconnect();
      serverLogger.info("Disconnected from MongoDB");
    } catch (error) {
      serverLogger.error({ error }, "Error disconnecting from MongoDB");
      throw error;
    }
  }

  getConnectionState(): string {
    const states = {
      0: "disconnected",
      1: "connected",
      2: "connecting",
      3: "disconnecting",
    };
    return states[mongoose.connection.readyState as keyof typeof states] || "unknown";
  }

  isConnected(): boolean {
    return mongoose.connection.readyState === 1;
  }
}

export const mongoConnection = new MongoDBConnection();
