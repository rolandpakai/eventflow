import request from "supertest";
import express from "express";
import { getEvent } from "./getEvent";
import { eventDao } from "../../dao";
import { IUser } from "shared";

jest.mock("../../dao");

const mockEventDao = eventDao as jest.Mocked<typeof eventDao>;

const app = express();
app.use(express.json());

const createAppWithAuth = (user?: IUser) => {
  const testApp = express();
  testApp.use(express.json());
  
  if (user) {
    testApp.use((req: any, res, next) => {
      req.user = user;
      next();
    });
  }
  
  testApp.get("/events/:id", getEvent);
  return testApp;
};

describe("Events Controller - getEvent", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockUser: IUser = {
    id: "user-123",
    username: "testuser",
    email: "test@example.com",
    companyName: "Test Company",
    img: "test-image.jpg",
    isVIP: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as IUser;

  const mockVipUser: IUser = {
    ...mockUser,
    id: "vip-user-123",
    isVIP: true,
  } as IUser;

  const mockPublicEvent = {
    id: "event-123",
    title: "Public Event",
    subtitle: "Public Event Subtitle",
    description: "Public Event Description",
    isVIP: false,
    date: new Date("2025-12-01"),
    organizer: {
      id: "organizer-123",
      name: "Event Organizer",
      img: "organizer.jpg",
    },
    layout: {
      id: "layout-123",
      name: "Standard Layout",
    },
    sessions: [
      {
        id: "session-1",
        title: "Session 1",
        speaker: {
          id: "speaker-1",
          name: "Speaker One",
          title: "Expert",
        },
      },
      {
        id: "session-2",
        title: "Session 2",
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockVipEvent = {
    ...mockPublicEvent,
    id: "vip-event-123",
    title: "VIP Event",
    isVIP: true,
  };

  describe("Successful retrieval - Public Events", () => {
    it("should retrieve public event without authentication", async () => {
      const appWithoutAuth = createAppWithAuth();
      mockEventDao.findByIdWithAggregation.mockResolvedValue(mockPublicEvent as any);

      const response = await request(appWithoutAuth)
        .get("/events/event-123");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Event retrieved successfully");
      expect(response.body.data.event).toEqual(expect.objectContaining({
        id: mockPublicEvent.id,
        title: mockPublicEvent.title,
        subtitle: mockPublicEvent.subtitle,
        description: mockPublicEvent.description,
        isVIP: mockPublicEvent.isVIP,
      }));
      
      expect(mockEventDao.findByIdWithAggregation).toHaveBeenCalledWith("event-123");
    });

    it("should retrieve public event with regular user authentication", async () => {
      const appWithAuth = createAppWithAuth(mockUser);
      mockEventDao.findByIdWithAggregation.mockResolvedValue(mockPublicEvent as any);

      const response = await request(appWithAuth)
        .get("/events/event-123");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.event).toEqual(expect.objectContaining({
        id: mockPublicEvent.id,
        title: mockPublicEvent.title,
        subtitle: mockPublicEvent.subtitle,
        description: mockPublicEvent.description,
        isVIP: mockPublicEvent.isVIP,
      }));
    });

    it("should retrieve public event with VIP user authentication", async () => {
      const appWithAuth = createAppWithAuth(mockVipUser);
      mockEventDao.findByIdWithAggregation.mockResolvedValue(mockPublicEvent as any);

      const response = await request(appWithAuth)
        .get("/events/event-123");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.event).toEqual(expect.objectContaining({
        id: mockPublicEvent.id,
        title: mockPublicEvent.title,
        subtitle: mockPublicEvent.subtitle,
        description: mockPublicEvent.description,
        isVIP: mockPublicEvent.isVIP,
      }));
    });
  });

  describe("Successful retrieval - VIP Events", () => {
    it("should retrieve VIP event with VIP user authentication", async () => {
      const appWithAuth = createAppWithAuth(mockVipUser);
      mockEventDao.findByIdWithAggregation.mockResolvedValue(mockVipEvent as any);

      const response = await request(appWithAuth)
        .get("/events/vip-event-123");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Event retrieved successfully");
      expect(response.body.data.event).toEqual(expect.objectContaining({
        id: mockVipEvent.id,
        title: mockVipEvent.title,
        subtitle: mockVipEvent.subtitle,
        description: mockVipEvent.description,
        isVIP: mockVipEvent.isVIP,
      }));
    });
  });

  describe("VIP Access Control", () => {
    it("should return 401 for VIP event without authentication", async () => {
      const appWithoutAuth = createAppWithAuth();
      mockEventDao.findByIdWithAggregation.mockResolvedValue(mockVipEvent as any);

      const response = await request(appWithoutAuth)
        .get("/events/vip-event-123");

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Authentication required to access VIP events");
    });

    it("should return 403 for VIP event with non-VIP user", async () => {
      const appWithAuth = createAppWithAuth(mockUser);
      mockEventDao.findByIdWithAggregation.mockResolvedValue(mockVipEvent as any);

      const response = await request(appWithAuth)
        .get("/events/vip-event-123");

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("VIP access required to view this event");
    });
  });

  describe("Event not found", () => {
    it("should return 404 when event does not exist", async () => {
      const appWithAuth = createAppWithAuth(mockUser);
      mockEventDao.findByIdWithAggregation.mockResolvedValue(null);

      const response = await request(appWithAuth)
        .get("/events/nonexistent-event");

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Event not found");
      
      expect(mockEventDao.findByIdWithAggregation).toHaveBeenCalledWith("nonexistent-event");
    });
  });

  describe("Database errors", () => {
    it("should return 500 when database query fails", async () => {
      const appWithAuth = createAppWithAuth(mockUser);
      mockEventDao.findByIdWithAggregation.mockRejectedValue(new Error("Database connection failed"));

      const response = await request(appWithAuth)
        .get("/events/event-123");

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Failed to retrieve event");
    });
  });
});
