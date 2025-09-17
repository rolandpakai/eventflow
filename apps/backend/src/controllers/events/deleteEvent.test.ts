import request from "supertest";
import express from "express";
import { deleteEvent } from "./deleteEvent";
import { eventDao } from "../../dao";
import { IUser, IEvent } from "shared";

jest.mock("../../dao");

const mockEventDao = eventDao as jest.Mocked<typeof eventDao>;

const app = express();
app.use(express.json());

app.use((req: any, res, next) => {
  req.user = {
    id: "user-123",
    username: "testuser",
    email: "test@example.com",
    companyName: "Test Company",
    img: "test-image.jpg",
    isVIP: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as IUser;
  next();
});

app.delete("/events/:id", deleteEvent);

describe("Events Controller - deleteEvent", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockEvent: Partial<IEvent> = {
    id: "event-123",
    title: "Test Event",
    subtitle: "Test Subtitle",
    description: "Test Description",
    organizer: {
      id: "user-123",
      name: "Test Company",
      img: "test-image.jpg",
    },
    isVIP: false,
    date: new Date("2025-12-01"),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  describe("Successful deletion", () => {
    it("should delete event when user is the organizer", async () => {
      mockEventDao.findById.mockResolvedValue(mockEvent as IEvent);
      mockEventDao.deleteById.mockResolvedValue(true);

      const response = await request(app)
        .delete("/events/event-123");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Event deleted successfully");
      expect(response.body.data.id).toBe("event-123");
      
      expect(mockEventDao.findById).toHaveBeenCalledWith("event-123");
      expect(mockEventDao.deleteById).toHaveBeenCalledWith("event-123");
    });
  });

  describe("Event not found", () => {
    it("should return 404 when event does not exist", async () => {
      mockEventDao.findById.mockResolvedValue(null);

      const response = await request(app)
        .delete("/events/nonexistent-event");

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Event not found");
      expect(response.body.data.validationErrors).toEqual([]);
      
      expect(mockEventDao.findById).toHaveBeenCalledWith("nonexistent-event");
      expect(mockEventDao.deleteById).not.toHaveBeenCalled();
    });
  });

  describe("Authorization", () => {
    it("should return 403 when user is not the organizer", async () => {
      const eventByAnotherUser = {
        ...mockEvent,
        organizer: {
          id: "another-user",
          name: "Another Company",
        },
      };
      
      mockEventDao.findById.mockResolvedValue(eventByAnotherUser as IEvent);

      const response = await request(app)
        .delete("/events/event-123");

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Only the event organizer can delete this event");
      expect(response.body.data.validationErrors).toEqual([]);
      
      expect(mockEventDao.findById).toHaveBeenCalledWith("event-123");
      expect(mockEventDao.deleteById).not.toHaveBeenCalled();
    });


    it("should work for different authenticated users", async () => {
      const app2 = express();
      app2.use(express.json());
      app2.use((req: any, res, next) => {
        req.user = {
          id: "user-456",
          username: "anotheruser",
          email: "another@example.com",
          companyName: "Another Company",
        } as IUser;
        next();
      });
      app2.delete("/events/:id", deleteEvent);

      const eventByUser456 = {
        ...mockEvent,
        organizer: {
          id: "user-456",
          name: "Another Company",
        },
      };

      mockEventDao.findById.mockResolvedValue(eventByUser456 as IEvent);
      mockEventDao.deleteById.mockResolvedValue(true);

      const response = await request(app2)
        .delete("/events/event-123");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe("Database errors", () => {
    it("should return 500 when database findById fails", async () => {
      mockEventDao.findById.mockRejectedValue(new Error("Database connection failed"));

      const response = await request(app)
        .delete("/events/event-123");

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Internal server error while deleting event");
      expect(response.body.data.validationErrors).toEqual([]);
    });

    it("should return 500 when deleteById returns false", async () => {
      mockEventDao.findById.mockResolvedValue(mockEvent as IEvent);
      mockEventDao.deleteById.mockResolvedValue(false);

      const response = await request(app)
        .delete("/events/event-123");

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Failed to delete event");
      expect(response.body.data.validationErrors).toEqual([]);
    });

    it("should return 500 when deleteById throws error", async () => {
      mockEventDao.findById.mockResolvedValue(mockEvent as IEvent);
      mockEventDao.deleteById.mockRejectedValue(new Error("Delete operation failed"));

      const response = await request(app)
        .delete("/events/event-123");

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Internal server error while deleting event");
      expect(response.body.data.validationErrors).toEqual([]);
    });
  });

  describe("Authentication requirement", () => {
    it("should require authenticated user", async () => {
      const unauthenticatedApp = express();
      unauthenticatedApp.use(express.json());
      unauthenticatedApp.delete("/events/:id", deleteEvent);

      const response = await request(unauthenticatedApp)
        .delete("/events/event-123");

      expect(response.status).toBe(500);
    });
  });
});
