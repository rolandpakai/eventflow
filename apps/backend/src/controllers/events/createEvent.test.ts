import request from "supertest";
import express from "express";
import { createEvent } from "./createEvent";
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

app.post("/events", createEvent);

describe("Events Controller - createEvent", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Authentication", () => {
    it("should require authentication (user object)", async () => {
      const unauthenticatedApp = express();
      unauthenticatedApp.use(express.json());
      unauthenticatedApp.post("/events", createEvent);

      const response = await request(unauthenticatedApp)
        .post("/events")
        .send(validEventData);

      expect(response.status).toBe(500);
    });
  });

  const validEventData = {
    title: "Test Event",
    subtitle: "A test event subtitle",
    description: "This is a detailed description of the test event",
    isVIP: false,
    date: "2025-12-01T10:00:00.000Z",
    layoutId: "layout-123",
    hero: {
      image: "https://example.com/hero.jpg",
      cta: "Register Now",
    },
    location: {
      city: "Test City",
      venue: "Test Venue",
      address: "123 Test Street, Test City",
    },
    sessions: [
      {
        id: "session-1",
        title: "Opening Keynote",
        from: "2025-12-01T09:00:00.000Z",
        to: "2025-12-01T10:00:00.000Z",
        speakerId: "speaker-1",
        description: "Opening keynote session",
        level: "Beginner",
        track: "Main Track",
        room: "Main Hall",
      },
    ],
    registration: {
      openDate: "2025-09-01T00:00:00.000Z",
      closeDate: "2025-11-30T23:59:59.000Z",
      earlyBirdDeadline: "2025-10-01T23:59:59.000Z",
      fee: 299.99,
      earlyBirdDiscount: 15,
    },
  };

  const mockCreatedEvent: Partial<IEvent> = {
    id: "event-123",
    ...validEventData,
    date: new Date(validEventData.date),
    organizer: {
      id: "user-123",
      name: "Test Company",
      img: "test-image.jpg",
    },
    registration: {
      openDate: new Date(validEventData.registration.openDate),
      closeDate: new Date(validEventData.registration.closeDate),
      earlyBirdDeadline: new Date(validEventData.registration.earlyBirdDeadline),
      fee: validEventData.registration.fee,
      earlyBirdDiscount: validEventData.registration.earlyBirdDiscount,
    },
    sessions: [
      {
        id: "session-1",
        title: "Opening Keynote",
        from: new Date(validEventData.sessions[0].from),
        to: new Date(validEventData.sessions[0].to),
        speakerId: "speaker-1",
        description: "Opening keynote session",
        level: "Beginner",
        track: "Main Track",
        room: "Main Hall",
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  describe("Successful event creation", () => {
    it("should create a new event with valid data", async () => {
      mockEventDao.create.mockResolvedValue(mockCreatedEvent as IEvent);

      const response = await request(app)
        .post("/events")
        .send(validEventData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Event created successfully");
      expect(response.body.data.event).toBeDefined();
      expect(response.body.data.event.id).toBe("event-123");
      expect(response.body.data.event.title).toBe(validEventData.title);
      
      expect(mockEventDao.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: validEventData.title,
          subtitle: validEventData.subtitle,
          description: validEventData.description,
          isVIP: validEventData.isVIP,
          layoutId: validEventData.layoutId,
          hero: validEventData.hero,
          location: validEventData.location,
          organizer: {
            id: "user-123",
            name: "Test Company",
            img: "test-image.jpg",
          },
          id: expect.any(String),
          date: expect.any(Date),
          registration: expect.objectContaining({
            openDate: expect.any(Date),
            closeDate: expect.any(Date),
            earlyBirdDeadline: expect.any(Date),
            fee: validEventData.registration.fee,
            earlyBirdDiscount: validEventData.registration.earlyBirdDiscount,
          }),
          sessions: expect.arrayContaining([
            expect.objectContaining({
              id: "session-1",
              title: "Opening Keynote",
              from: expect.any(Date),
              to: expect.any(Date),
              speakerId: "speaker-1",
              level: "Beginner",
              track: "Main Track",
              room: "Main Hall",
            }),
          ]),
        })
      );
    });

    it("should set organizer from authenticated user", async () => {
      mockEventDao.create.mockResolvedValue(mockCreatedEvent as IEvent);

      await request(app)
        .post("/events")
        .send(validEventData);

      expect(mockEventDao.create).toHaveBeenCalledWith(
        expect.objectContaining({
          organizer: {
            id: "user-123",
            name: "Test Company",
            img: "test-image.jpg",
          },
        })
      );
    });
  });

  describe("Validation errors", () => {
    it("should return 400 for missing required title", async () => {
      const invalidData = { ...validEventData };
      delete (invalidData as any).title;

      const response = await request(app)
        .post("/events")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Validation failed");
      expect(response.body.data.validationErrors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "title",
            message: "Invalid input: expected string, received undefined",
          }),
        ])
      );
      expect(mockEventDao.create).not.toHaveBeenCalled();
    });

    it("should return 400 for invalid date format", async () => {
      const invalidData = {
        ...validEventData,
        date: "invalid-date",
      };

      const response = await request(app)
        .post("/events")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Validation failed");
      expect(response.body.data.validationErrors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "date",
            message: expect.stringContaining("Invalid date format"),
          }),
        ])
      );
    });

    it("should return 400 when early bird deadline is after close date", async () => {
      const invalidData = {
        ...validEventData,
        registration: {
          ...validEventData.registration,
          earlyBirdDeadline: "2025-12-01T23:59:59.000Z",
        },
      };

      const response = await request(app)
        .post("/events")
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
        ...validEventData,
        date: "2025-11-01T10:00:00.000Z",
        registration: {
          ...validEventData.registration,
          closeDate: "2025-12-01T23:59:59.000Z",
        },
      };

      const response = await request(app)
        .post("/events")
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

    it("should return 400 for empty location fields", async () => {
      const invalidData = {
        ...validEventData,
        location: {
          city: "",
          venue: "",
          address: "",
        },
      };

      const response = await request(app)
        .post("/events")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.data.validationErrors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "location.city",
            message: expect.stringContaining("required"),
          }),
          expect.objectContaining({
            field: "location.venue",
            message: expect.stringContaining("required"),
          }),
          expect.objectContaining({
            field: "location.address",
            message: expect.stringContaining("required"),
          }),
        ])
      );
    });

    it("should return 400 for invalid hero image URL", async () => {
      const invalidData = {
        ...validEventData,
        hero: {
          image: "not-a-valid-url",
          cta: "Register Now",
        },
      };

      const response = await request(app)
        .post("/events")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.data.validationErrors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "hero.image",
          }),
        ])
      );
    });

    it("should handle multiple validation errors", async () => {
      const invalidData = {
        title: "", 
        subtitle: "a".repeat(301),
        description: "",
        date: "invalid-date",
        layoutId: "",
        hero: {
          image: "invalid-url",
          cta: "",
        },
        location: {
          city: "",
          venue: "",
          address: "",
        },
        sessions: [],
        registration: {
          openDate: "2025-09-01T00:00:00.000Z",
          closeDate: "2025-08-01T23:59:59.000Z",
          earlyBirdDeadline: "2025-10-01T23:59:59.000Z",
          fee: -100,
          earlyBirdDiscount: 150,
        },
      };

      const response = await request(app)
        .post("/events")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.data.validationErrors.length).toBeGreaterThan(5);
    });
  });

  describe("Database errors", () => {
    it("should return 500 when database create fails", async () => {
      mockEventDao.create.mockRejectedValue(new Error("Database connection failed"));

      const response = await request(app)
        .post("/events")
        .send(validEventData);

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Failed to create event");
      expect(mockEventDao.create).toHaveBeenCalled();
    });

    it("should handle timeout errors", async () => {
      mockEventDao.create.mockRejectedValue(new Error("Connection timeout"));

      const response = await request(app)
        .post("/events")
        .send(validEventData);

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Failed to create event");
    });
  });
});
