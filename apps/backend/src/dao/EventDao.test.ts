import { eventDao } from "./EventDao";
import Event from "../models/Event";
import { IEvent } from "shared";
import { FilterQuery } from "mongoose";

jest.setTimeout(30000);

describe("Event DAO", () => {
  describe("findAll", () => {
    beforeEach(async () => {
      const baseRegistration = {
        openDate: new Date("2025-09-01"),
        closeDate: new Date("2025-11-30"),
        earlyBirdDeadline: new Date("2025-10-01"),
        fee: 299.99,
        earlyBirdDiscount: 15
      };

      await Event.create([
        {
          id: "event-1",
          title: "Tech Conference 2025",
          subtitle: "Latest in Technology",
          description: "A comprehensive tech conference",
          date: new Date("2025-12-01"),
          layoutId: "layout-1",
          hero: { cta: "Register Now" },
          location: { city: "New York", venue: "Convention Center", address: "123 Main St" },
          organizer: { id: "org-1", name: "Tech Corp" },
          sessions: [],
          registration: { ...baseRegistration, fee: 299.99, earlyBirdDiscount: 15 },
          isVIP: false,
        },
        {
          id: "event-2",
          title: "VIP Networking Event",
          subtitle: "Exclusive Networking",
          description: "VIP networking experience",
          date: new Date("2025-11-15"),
          layoutId: "layout-2",
          hero: { cta: "Join VIP" },
          location: { city: "San Francisco", venue: "Hotel Grand", address: "456 Oak Ave" },
          organizer: { id: "org-2", name: "Network Inc" },
          sessions: [],
          registration: { ...baseRegistration, fee: 599.99, earlyBirdDiscount: 20 },
          isVIP: true,
        },
        {
          id: "event-3",
          title: "Workshop Series",
          subtitle: "Hands-on Learning",
          description: "Interactive workshop series",
          date: new Date("2025-10-20"),
          layoutId: "layout-3",
          hero: { cta: "Learn More" },
          location: { city: "Chicago", venue: "Learning Center", address: "789 Pine St" },
          organizer: { id: "org-3", name: "Learn Co" },
          sessions: [],
          registration: { ...baseRegistration, fee: 199.99, earlyBirdDiscount: 10 },
          isVIP: false,
        },
      ]);
    });

    it("should return all events when no filter provided", async () => {
      const result = await eventDao.findAll({});
      expect(result).toHaveLength(3);
      expect(result[0].title).toBe("Workshop Series");
      expect(result[1].title).toBe("VIP Networking Event");
      expect(result[2].title).toBe("Tech Conference 2025");
    });

    it("should apply filter correctly", async () => {
      const filter: FilterQuery<IEvent> = { isVIP: true };
      const result = await eventDao.findAll({ filter });
      expect(result).toHaveLength(1);
      expect(result[0].title).toBe("VIP Networking Event");
    });

    it("should apply projection correctly", async () => {
      const projection = "title date";
      const result = await eventDao.findAll({ projection });
      expect(result).toHaveLength(3);
      expect(result[0]).toHaveProperty("title");
      expect(result[0]).toHaveProperty("date");
    });

    it("should sort by date ascending by default", async () => {
      const result = await eventDao.findAll({});
      expect(new Date(result[0].date).getTime()).toBeLessThan(new Date(result[1].date).getTime());
      expect(new Date(result[1].date).getTime()).toBeLessThan(new Date(result[2].date).getTime());
    });
  });

  describe("findById", () => {
    let eventId: string;

    beforeEach(async () => {
      const event = await Event.create({
        id: "test-event-id",
        title: "Test Event",
        subtitle: "Test Subtitle",
        description: "Test Description",
        date: new Date("2025-12-01"),
        layoutId: "layout-test",
        hero: { cta: "Register" },
        location: { city: "Test City", venue: "Test Venue", address: "123 Test St" },
        organizer: { id: "org-test", name: "Test Org" },
        sessions: [],
        registration: {
          openDate: new Date("2025-09-01"),
          closeDate: new Date("2025-11-30"),
          earlyBirdDeadline: new Date("2025-10-01"),
          fee: 100,
          earlyBirdDiscount: 5
        },
        isVIP: false,
      });
      eventId = event.id;
    });

    it("should find event by ID", async () => {
      const result = await eventDao.findById(eventId);
      expect(result).toBeTruthy();
      expect(result?.title).toBe("Test Event");
      expect(result?.id).toBe(eventId);
    });

    it("should return null for non-existent ID", async () => {
      const result = await eventDao.findById("non-existent-id");
      expect(result).toBeNull();
    });
  });

  describe("create", () => {
    it("should create event with valid data", async () => {
      const eventData = {
        title: "New Test Event",
        subtitle: "New Test Subtitle",
        description: "New Test Description",
        date: new Date("2025-12-15"),
        layoutId: "layout-new",
        hero: { cta: "Sign Up" },
        location: { city: "New Test City", venue: "New Test Venue", address: "456 New St" },
        organizer: { id: "org-new", name: "New Org" },
        sessions: [],
        registration: {
          openDate: new Date("2025-09-01"),
          closeDate: new Date("2025-12-10"),
          earlyBirdDeadline: new Date("2025-10-01"),
          fee: 150,
          earlyBirdDiscount: 10
        },
        isVIP: true,
      };

      const result = await eventDao.create(eventData);
      expect(result).toBeTruthy();
      expect(result.title).toBe(eventData.title);
      expect(result.isVIP).toBe(true);
      expect(result.id).toBeDefined();
    });

    it("should generate ID if not provided", async () => {
      const eventData = {
        title: "Event Without ID",
        subtitle: "Test Subtitle",
        description: "Test Description",
        date: new Date("2025-12-20"),
        layoutId: "layout-auto",
        hero: { cta: "Register" },
        location: { city: "Test City", venue: "Test Venue", address: "789 Test Ave" },
        organizer: { id: "org-auto", name: "Auto Org" },
        sessions: [],
        registration: {
          openDate: new Date("2025-09-01"),
          closeDate: new Date("2025-12-15"),
          earlyBirdDeadline: new Date("2025-10-01"),
          fee: 200,
          earlyBirdDiscount: 0
        },
        isVIP: false,
      };

      const result = await eventDao.create(eventData);
      expect(result.id).toBeDefined();
      expect(typeof result.id).toBe("string");
    });

    it("should validate required fields", async () => {
      const invalidEventData = {
        subtitle: "Test Subtitle",
      };

      await expect(eventDao.create(invalidEventData)).rejects.toThrow();
    });
  });
});
