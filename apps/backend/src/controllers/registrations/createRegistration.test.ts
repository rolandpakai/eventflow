import request from "supertest";
import express from "express";
import { createRegistration } from "./createRegistration";
import { eventDao, registrationDao } from "../../dao";
import { IUser, IEvent, RegistrationStatus, PaymentStatus } from "shared";

jest.mock("../../dao");

const mockEventDao = eventDao as jest.Mocked<typeof eventDao>;
const mockRegistrationDao = registrationDao as jest.Mocked<typeof registrationDao>;

const app = express();
app.use(express.json());

const mockUser: IUser = {
  id: "user-123",
  username: "testuser",
  email: "test@example.com",
  password: "hashedpassword",
  companyName: "Test Company",
  img: "test-image.jpg",
  isVIP: false,
  createdAt: new Date(),
  updatedAt: new Date(),
};

app.use((req: express.Request & { user?: IUser }, res, next) => {
  req.user = mockUser;
  next();
});

app.post("/registrations", createRegistration);

describe("Registration Controller - createRegistration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const validRegistrationData = {
    eventId: "event-123"
  };

  const mockEvent: IEvent = {
    id: "event-123",
    title: "Test Event",
    subtitle: "A test event",
    description: "This is a test event",
    isVIP: false,
    date: new Date("2025-12-01T10:00:00.000Z"),
    layoutId: "layout-123",
    hero: {
      image: "https://example.com/hero.jpg",
      cta: "Register Now"
    },
    location: {
      city: "Test City",
      venue: "Test Venue",
      address: "123 Test Street"
    },
    organizer: {
      id: "organizer-123",
      name: "Test Organizer",
      img: "https://example.com/organizer.jpg"
    },
    sessions: [],
    registration: {
      openDate: new Date("2025-09-01T00:00:00.000Z"),
      closeDate: new Date("2025-11-30T23:59:59.000Z"),
      earlyBirdDeadline: new Date("2025-10-01T23:59:59.000Z"),
      fee: 299.99,
      earlyBirdDiscount: 15
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  describe("Input Validation", () => {
    it("should reject empty event ID", async () => {
      const response = await request(app)
        .post("/registrations")
        .send({ eventId: "" });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Validation failed");
    });

    it("should reject missing event ID", async () => {
      const response = await request(app)
        .post("/registrations")
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Validation failed");
    });
  });

  describe("Event Validation", () => {
    it("should return 404 when event not found", async () => {
      mockEventDao.findById.mockResolvedValue(null);

      const response = await request(app)
        .post("/registrations")
        .send(validRegistrationData);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Event not found");
      expect(mockEventDao.findById).toHaveBeenCalledWith("event-123");
    });

    it("should reject registration when registration period has closed", async () => {
      const pastEvent = {
        ...mockEvent,
        registration: {
          ...mockEvent.registration,
          closeDate: new Date("2025-08-01T23:59:59.000Z")
        }
      };
      mockEventDao.findById.mockResolvedValue(pastEvent);

      const response = await request(app)
        .post("/registrations")
        .send(validRegistrationData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Registration for this event has closed");
    });
  });

  describe("VIP Access Control", () => {
    beforeEach(() => {
      mockEventDao.findById.mockResolvedValue(mockEvent);
      mockRegistrationDao.findByEventAndUser.mockResolvedValue(null);
    });

    it("should reject non-VIP user registration for VIP event", async () => {
      const vipEvent = { ...mockEvent, isVIP: true };
      mockEventDao.findById.mockResolvedValue(vipEvent);

      const response = await request(app)
        .post("/registrations")
        .send(validRegistrationData);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("VIP access required to register for this event");
    });
  });

  describe("Duplicate Registration Check", () => {
    beforeEach(() => {
      mockEventDao.findById.mockResolvedValue(mockEvent);
    });

    it("should reject registration if user is already registered", async () => {
      const existingRegistration = {
        id: "registration-123",
        eventId: "event-123",
        userId: "user-123",
        amountPaid: 299.99,
        isEarlyBird: false,
        status: RegistrationStatus.CONFIRMED,
        paymentStatus: PaymentStatus.PAID,
        registrationDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockRegistrationDao.findByEventAndUser.mockResolvedValue(existingRegistration);

      const response = await request(app)
        .post("/registrations")
        .send(validRegistrationData);

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("You are already registered for this event");
      expect(mockRegistrationDao.findByEventAndUser).toHaveBeenCalledWith("event-123", "user-123");
    });
  });

  describe("Error Handling", () => {
    it("should handle database errors during event lookup", async () => {
      mockEventDao.findById.mockRejectedValue(new Error("Database connection failed"));

      const response = await request(app)
        .post("/registrations")
        .send(validRegistrationData);

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Failed to create registration");
    });

    it("should handle database errors during duplicate check", async () => {
      mockEventDao.findById.mockResolvedValue(mockEvent);
      mockRegistrationDao.findByEventAndUser.mockRejectedValue(new Error("Database query failed"));

      const response = await request(app)
        .post("/registrations")
        .send(validRegistrationData);

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Failed to create registration");
    });
  });
});