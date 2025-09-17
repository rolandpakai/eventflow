import request from "supertest";
import express from "express";
import { updateEvent } from "./updateEvent";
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

app.put("/events/:id", updateEvent);

describe("Events Controller - updateEvent", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockEvent: Partial<IEvent> = {
    id: "event-123",
    title: "Original Event",
    subtitle: "Original Subtitle",
    description: "Original Description",
    organizer: {
      id: "user-123",
      name: "Test Company",
      img: "test-image.jpg",
    },
    isVIP: false,
    date: new Date("2025-12-01"),
    layoutId: "layout-123",
    hero: {
      image: "https://example.com/hero.jpg",
      cta: "Register Now",
    },
    location: {
      city: "Original City",
      venue: "Original Venue",
      address: "Original Address",
    },
    sessions: [],
    registration: {
      openDate: new Date("2025-09-01"),
      closeDate: new Date("2025-11-30"),
      earlyBirdDeadline: new Date("2025-10-01"),
      fee: 299.99,
      earlyBirdDiscount: 15,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const validUpdateData = {
    title: "Updated Event Title",
    subtitle: "Updated subtitle",
    description: "Updated description",
    isVIP: true,
    date: "2025-12-15T10:00:00.000Z",
    layoutId: "layout-456",
    hero: {
      image: "https://example.com/updated-hero.jpg",
      cta: "Register Today",
    },
    location: {
      city: "Updated City",
      venue: "Updated Venue",
      address: "Updated Address",
    },
    sessions: [
      {
        id: "session-1",
        title: "Updated Session",
        from: "2025-12-15T09:00:00.000Z",
        to: "2025-12-15T10:00:00.000Z",
        speakerId: "speaker-1",
        description: "Updated session description",
        level: "Advanced",
        track: "Technical Track",
        room: "Main Hall",
      },
    ],
    registration: {
      openDate: "2025-09-15T00:00:00.000Z",
      closeDate: "2025-12-14T23:59:59.000Z",
      earlyBirdDeadline: "2025-10-15T23:59:59.000Z",
      fee: 399.99,
      earlyBirdDiscount: 20,
    },
  };

  const mockUpdatedEvent = {
    ...mockEvent,
    ...validUpdateData,
    date: new Date(validUpdateData.date),
    registration: {
      openDate: new Date(validUpdateData.registration.openDate),
      closeDate: new Date(validUpdateData.registration.closeDate),
      earlyBirdDeadline: new Date(validUpdateData.registration.earlyBirdDeadline),
      fee: validUpdateData.registration.fee,
      earlyBirdDiscount: validUpdateData.registration.earlyBirdDiscount,
    },
    sessions: [
      {
        ...validUpdateData.sessions[0],
        from: new Date(validUpdateData.sessions[0].from),
        to: new Date(validUpdateData.sessions[0].to),
      },
    ],
    updatedAt: new Date(),
  };

  describe("Successful update", () => {
    it("should update event when user is the organizer", async () => {
      mockEventDao.findById.mockResolvedValue(mockEvent as IEvent);
      mockEventDao.update.mockResolvedValue(mockUpdatedEvent as IEvent);

      const response = await request(app)
        .put("/events/event-123")
        .send(validUpdateData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Event updated successfully");
      expect(response.body.data.event.title).toBe("Updated Event Title");
      expect(response.body.data.event.id).toBe("event-123");
      
      expect(mockEventDao.findById).toHaveBeenCalledWith("event-123");
      expect(mockEventDao.update).toHaveBeenCalledWith(
        "event-123",
        expect.objectContaining({
          title: "Updated Event Title",
          subtitle: "Updated subtitle",
          description: "Updated description",
          isVIP: true,
        })
      );
    });

    it("should handle partial updates", async () => {
      const partialUpdateData = {
        title: "Just Update Title",
        description: "Just update description",
      };

      const partiallyUpdatedEvent = {
        ...mockEvent,
        title: "Just Update Title",
        description: "Just update description",
        updatedAt: new Date(),
      };

      mockEventDao.findById.mockResolvedValue(mockEvent as IEvent);
      mockEventDao.update.mockResolvedValue(partiallyUpdatedEvent as IEvent);

      const response = await request(app)
        .put("/events/event-123")
        .send(partialUpdateData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.event.title).toBe("Just Update Title");
      expect(response.body.data.event.description).toBe("Just update description");
      
      expect(mockEventDao.update).toHaveBeenCalledWith(
        "event-123",
        expect.objectContaining({
          title: "Just Update Title",
          description: "Just update description",
        })
      );
    });
  });

  describe("Event not found", () => {
    it("should return 404 when event does not exist", async () => {
      mockEventDao.findById.mockResolvedValue(null);

      const response = await request(app)
        .put("/events/nonexistent-event")
        .send(validUpdateData);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Event not found");
      expect(response.body.data.validationErrors).toEqual([]);
      
      expect(mockEventDao.findById).toHaveBeenCalledWith("nonexistent-event");
      expect(mockEventDao.update).not.toHaveBeenCalled();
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
        .put("/events/event-123")
        .send(validUpdateData);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Only the event organizer can update this event");
      expect(response.body.data.validationErrors).toEqual([]);
      
      expect(mockEventDao.findById).toHaveBeenCalledWith("event-123");
      expect(mockEventDao.update).not.toHaveBeenCalled();
    });

    it("should work for different authenticated users who own the event", async () => {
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
      app2.put("/events/:id", updateEvent);

      const eventByUser456 = {
        ...mockEvent,
        organizer: {
          id: "user-456",
          name: "Another Company",
        },
      };

      const updatedEventByUser456 = {
        ...eventByUser456,
        title: "Updated by User 456",
      };

      mockEventDao.findById.mockResolvedValue(eventByUser456 as IEvent);
      mockEventDao.update.mockResolvedValue(updatedEventByUser456 as IEvent);

      const response = await request(app2)
        .put("/events/event-123")
        .send({ title: "Updated by User 456" });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe("Validation errors", () => {
    it("should return 400 for invalid date format", async () => {
      const invalidData = {
        ...validUpdateData,
        date: "invalid-date",
      };

      const response = await request(app)
        .put("/events/event-123")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Validation failed");
      expect(response.body.data.validationErrors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "date",
            message: "Invalid input",
          }),
        ])
      );
      expect(mockEventDao.findById).not.toHaveBeenCalled();
    });

    it("should return 400 for invalid session level", async () => {
      const invalidData = {
        ...validUpdateData,
        sessions: [
          {
            ...validUpdateData.sessions[0],
            level: "Invalid Level",
          },
        ],
      };

      const response = await request(app)
        .put("/events/event-123")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.data.validationErrors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "sessions.0.level",
            message: expect.stringContaining("Beginner, Intermediate, or Advanced"),
          }),
        ])
      );
    });

    it("should return 400 for registration dates that violate business rules", async () => {
      const invalidData = {
        ...validUpdateData,
        registration: {
          ...validUpdateData.registration,
          earlyBirdDeadline: "2025-12-20T23:59:59.000Z",
        },
      };

      const response = await request(app)
        .put("/events/event-123")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.data.validationErrors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: expect.stringContaining("earlyBirdDeadline"),
            message: expect.stringContaining("before or equal to registration close date"),
          }),
        ])
      );
    });

    it("should return 400 when registration closes after event date", async () => {
      const invalidData = {
        ...validUpdateData,
        date: "2025-11-01T10:00:00.000Z",
        registration: {
          ...validUpdateData.registration,
          closeDate: "2025-12-01T23:59:59.000Z",
        },
      };

      const response = await request(app)
        .put("/events/event-123")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.data.validationErrors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: expect.stringContaining("closeDate"),
            message: expect.stringContaining("before or on the event date"),
          }),
        ])
      );
    });

    it("should handle multiple validation errors", async () => {
      const invalidData = {
        title: "",
        date: "invalid-date",
        registration: {
          openDate: "2025-09-01T00:00:00.000Z",
          closeDate: "2025-08-01T23:59:59.000Z",
          earlyBirdDeadline: "2025-10-01T23:59:59.000Z",
          fee: -100,
          earlyBirdDiscount: 150,
        },
      };

      const response = await request(app)
        .put("/events/event-123")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.data.validationErrors.length).toBeGreaterThan(3);
    });
  });

  describe("Database errors", () => {
    it("should return 500 when database findById fails", async () => {
      mockEventDao.findById.mockRejectedValue(new Error("Database connection failed"));

      const response = await request(app)
        .put("/events/event-123")
        .send(validUpdateData);

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Internal server error");
      expect(response.body.data.validationErrors).toEqual([]);
    });

    it("should return 500 when update operation returns null", async () => {
      mockEventDao.findById.mockResolvedValue(mockEvent as IEvent);
      mockEventDao.update.mockResolvedValue(null);

      const response = await request(app)
        .put("/events/event-123")
        .send(validUpdateData);

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Failed to update event");
      expect(response.body.data.validationErrors).toEqual([]);
    });

    it("should return 500 when update operation throws error", async () => {
      mockEventDao.findById.mockResolvedValue(mockEvent as IEvent);
      mockEventDao.update.mockRejectedValue(new Error("Update operation failed"));

      const response = await request(app)
        .put("/events/event-123")
        .send(validUpdateData);

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Internal server error");
      expect(response.body.data.validationErrors).toEqual([]);
    });
  });

  describe("Authentication requirement", () => {
    it("should require authenticated user", async () => {
      const unauthenticatedApp = express();
      unauthenticatedApp.use(express.json());
      unauthenticatedApp.put("/events/:id", updateEvent);

      const response = await request(unauthenticatedApp)
        .put("/events/event-123")
        .send(validUpdateData);

      expect(response.status).toBe(500);
    }, 10000);
  });
});
