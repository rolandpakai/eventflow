import request from "supertest";
import express from "express";
import { getEvents } from "./getEvents";
import { eventDao } from "../../dao";
import { IEvent } from "shared";

jest.mock("../../dao");

const mockEventDao = eventDao as jest.Mocked<typeof eventDao>;
const app = express();
app.use(express.json());
app.get("/events", getEvents);

describe("Events Controller - getEvents", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockEvent: Partial<IEvent> = {
    id: "event-1",
    title: "Test Event",
    subtitle: "Test Subtitle",
    date: new Date("2025-12-01"),
    location: { city: "Test City", venue: "Test Venue", address: "Test Address" },
    registration: {
      openDate: new Date("2025-09-01"),
      closeDate: new Date("2025-11-30"),
      earlyBirdDeadline: new Date("2025-10-01"),
      fee: 299.99,
      earlyBirdDiscount: 15
    },
    isVIP: false,
  };

  describe("Basic functionality", () => {
    it("should return all events", async () => {
      mockEventDao.findAll.mockResolvedValue([mockEvent as IEvent]);

      const response = await request(app).get("/events");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.events).toHaveLength(1);
      expect(response.body.data.count).toBe(1);
      expect(mockEventDao.findAll).toHaveBeenCalledWith({
        filter: {},
        sort: { date: 1 },
      });
    });

    it("should return proper count in response", async () => {
      const mockEvents = [mockEvent as IEvent, { ...mockEvent, id: "event-2" } as IEvent];
      mockEventDao.findAll.mockResolvedValue(mockEvents);

      const response = await request(app).get("/events");

      expect(response.status).toBe(200);
      expect(response.body.data.count).toBe(2);
      expect(response.body.data.events).toHaveLength(2);
    });
  });

  describe("Date filtering", () => {
    it("should filter events by date-from parameter", async () => {
      mockEventDao.findAll.mockResolvedValue([mockEvent as IEvent]);

      const response = await request(app).get("/events?date-from=2025-11-01");

      expect(response.status).toBe(200);
      expect(mockEventDao.findAll).toHaveBeenCalledWith({
        filter: { date: { $gte: new Date("2025-11-01").getTime() } },
        sort: { date: 1 },
      });
    });

    it("should filter events by date-to parameter", async () => {
      mockEventDao.findAll.mockResolvedValue([mockEvent as IEvent]);

      const response = await request(app).get("/events?date-to=2025-12-31");

      expect(response.status).toBe(200);
      expect(mockEventDao.findAll).toHaveBeenCalledWith({
        filter: { date: { $lte: new Date("2025-12-31").getTime() } },
        sort: { date: 1 },
      });
    });

    it("should filter events by date range", async () => {
      mockEventDao.findAll.mockResolvedValue([mockEvent as IEvent]);

      const response = await request(app).get("/events?date-from=2025-11-01&date-to=2025-12-31");

      expect(response.status).toBe(200);
      expect(mockEventDao.findAll).toHaveBeenCalledWith({
        filter: { 
          date: { 
            $gte: new Date("2025-11-01").getTime(),
            $lte: new Date("2025-12-31").getTime()
          } 
        },
        sort: { date: 1 },
      });
    });
  });

  describe("View modes and features", () => {
    it("should return list view when view=list", async () => {
      mockEventDao.findAllListView.mockResolvedValue([mockEvent as IEvent]);

      const response = await request(app).get("/events?view=list");

      expect(response.status).toBe(200);
      expect(mockEventDao.findAllListView).toHaveBeenCalledWith({
        filter: {},
        sort: { date: 1 },
      });
    });
  });

  describe("Error handling", () => {
    it("should handle database errors gracefully", async () => {
      mockEventDao.findAll.mockRejectedValue(new Error("Database connection failed"));

      const response = await request(app).get("/events");

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Failed to retrieve events");
    });
  });
});
