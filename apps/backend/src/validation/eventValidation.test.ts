import { createEventSchema, updateEventSchema } from "./eventValidation";

describe("Event Validation", () => {
  describe("createEventSchema", () => {
    const validEventData = {
      title: "Tech Conference 2025",
      subtitle: "The future of technology",
      description: "A comprehensive conference about emerging technologies and their impact on society.",
      isVIP: false,
      date: "2025-12-01T09:00:00.000Z",
      layoutId: "layout-123",
      hero: {
        image: "https://example.com/hero.jpg",
        cta: "Register Now"
      },
      location: {
        city: "San Francisco",
        venue: "Convention Center",
        address: "123 Main St, San Francisco, CA 94105"
      },
      sessions: [
        {
          id: "session-1",
          title: "AI and Machine Learning",
          from: "2025-12-01T10:00:00.000Z",
          to: "2025-12-01T11:00:00.000Z",
          speakerId: "speaker-1",
          description: "Introduction to AI",
          level: "Beginner" as const,
          track: "Technology",
          room: "Room A"
        }
      ],
      registration: {
        openDate: "2025-09-01T00:00:00.000Z",
        closeDate: "2025-11-30T23:59:59.000Z",
        earlyBirdDeadline: "2025-10-01T23:59:59.000Z",
        fee: 299.99,
        earlyBirdDiscount: 15
      }
    };

    describe("valid data", () => {
      it("should validate correct event data", () => {
        const result = createEventSchema.safeParse(validEventData);
        
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.title).toBe("Tech Conference 2025");
          expect(result.data.isVIP).toBe(false);
        }
      });

      it("should apply default values", () => {
        const dataWithoutDefaults = { ...validEventData };
        delete (dataWithoutDefaults as any).isVIP;
        delete (dataWithoutDefaults as any).sessions;

        const result = createEventSchema.safeParse(dataWithoutDefaults);
        
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.isVIP).toBe(false);
          expect(result.data.sessions).toEqual([]);
        }
      });

      it("should handle VIP events", () => {
        const vipEventData = { ...validEventData, isVIP: true };
        
        const result = createEventSchema.safeParse(vipEventData);
        
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.isVIP).toBe(true);
        }
      });
    });

    describe("title validation", () => {
      it("should reject empty title", () => {
        const invalidData = { ...validEventData, title: "" };
        
        const result = createEventSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Title is required");
        }
      });

      it("should reject title that is too long", () => {
        const invalidData = { ...validEventData, title: "a".repeat(201) };
        
        const result = createEventSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Title too long");
        }
      });

      it("should trim title whitespace", () => {
        const dataWithWhitespace = { ...validEventData, title: "  Tech Conference  " };
        
        const result = createEventSchema.safeParse(dataWithWhitespace);
        
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.title).toBe("Tech Conference");
        }
      });
    });

    describe("subtitle validation", () => {
      it("should allow empty subtitle", () => {
        const dataWithEmptySubtitle = { ...validEventData, subtitle: "" };
        
        const result = createEventSchema.safeParse(dataWithEmptySubtitle);
        
        expect(result.success).toBe(true);
      });

      it("should reject subtitle that is too long", () => {
        const invalidData = { ...validEventData, subtitle: "a".repeat(301) };
        
        const result = createEventSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Subtitle too long");
        }
      });
    });

    describe("description validation", () => {
      it("should reject empty description", () => {
        const invalidData = { ...validEventData, description: "" };
        
        const result = createEventSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Description is required");
        }
      });

      it("should reject description that is too long", () => {
        const invalidData = { ...validEventData, description: "a".repeat(2001) };
        
        const result = createEventSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Description too long");
        }
      });
    });

    describe("date validation", () => {
      it("should accept valid ISO date string", () => {
        const validData = { ...validEventData, date: "2025-12-01T09:00:00.000Z" };
        
        const result = createEventSchema.safeParse(validData);
        
        expect(result.success).toBe(true);
      });

      it("should accept Date object", () => {
        const validData = { ...validEventData, date: new Date("2025-12-01") };
        
        const result = createEventSchema.safeParse(validData);
        
        expect(result.success).toBe(true);
      });

      it("should reject invalid date format", () => {
        const invalidData = { ...validEventData, date: "invalid-date" };
        
        const result = createEventSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Invalid date format");
        }
      });
    });

    describe("hero validation", () => {
      it("should validate hero with valid URL", () => {
        const validData = {
          ...validEventData,
          hero: {
            image: "https://example.com/image.jpg",
            cta: "Register Now"
          }
        };
        
        const result = createEventSchema.safeParse(validData);
        
        expect(result.success).toBe(true);
      });

      it("should allow empty image URL", () => {
        const validData = {
          ...validEventData,
          hero: {
            image: "",
            cta: "Register Now"
          }
        };
        
        const result = createEventSchema.safeParse(validData);
        
        expect(result.success).toBe(true);
      });

      it("should reject invalid image URL", () => {
        const invalidData = {
          ...validEventData,
          hero: {
            image: "not-a-url",
            cta: "Register Now"
          }
        };
        
        const result = createEventSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
      });

      it("should reject CTA that is too long", () => {
        const invalidData = {
          ...validEventData,
          hero: {
            image: "https://example.com/image.jpg",
            cta: "a".repeat(101)
          }
        };
        
        const result = createEventSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("CTA too long");
        }
      });
    });

    describe("location validation", () => {
      it("should validate complete location", () => {
        const validData = {
          ...validEventData,
          location: {
            city: "San Francisco",
            venue: "Convention Center",
            address: "123 Main St"
          }
        };
        
        const result = createEventSchema.safeParse(validData);
        
        expect(result.success).toBe(true);
      });

      it("should reject empty city", () => {
        const invalidData = {
          ...validEventData,
          location: {
            city: "",
            venue: "Convention Center",
            address: "123 Main St"
          }
        };
        
        const result = createEventSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("City is required");
        }
      });

      it("should reject venue that is too long", () => {
        const invalidData = {
          ...validEventData,
          location: {
            city: "San Francisco",
            venue: "a".repeat(201),
            address: "123 Main St"
          }
        };
        
        const result = createEventSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Venue name too long");
        }
      });
    });

    describe("session validation", () => {
      it("should validate valid session", () => {
        const result = createEventSchema.safeParse(validEventData);
        
        expect(result.success).toBe(true);
      });

      it("should reject invalid session level", () => {
        const invalidData = {
          ...validEventData,
          sessions: [{
            ...validEventData.sessions[0],
            level: "Expert" as any
          }]
        };
        
        const result = createEventSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Level must be Beginner, Intermediate, or Advanced");
        }
      });

      it("should validate all session levels", () => {
        const levels = ["Beginner", "Intermediate", "Advanced"] as const;
        
        levels.forEach(level => {
          const validData = {
            ...validEventData,
            sessions: [{
              ...validEventData.sessions[0],
              level
            }]
          };
          
          const result = createEventSchema.safeParse(validData);
          expect(result.success).toBe(true);
        });
      });
    });

    describe("registration validation", () => {
      it("should validate valid registration dates", () => {
        const result = createEventSchema.safeParse(validEventData);
        
        expect(result.success).toBe(true);
      });

      it("should reject negative fee", () => {
        const invalidData = {
          ...validEventData,
          registration: {
            ...validEventData.registration,
            fee: -10
          }
        };
        
        const result = createEventSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Fee cannot be negative");
        }
      });

      it("should reject early bird deadline before open date", () => {
        const invalidData = {
          ...validEventData,
          registration: {
            ...validEventData.registration,
            openDate: "2025-10-01T00:00:00.000Z",
            earlyBirdDeadline: "2025-09-01T00:00:00.000Z"
          }
        };
        
        const result = createEventSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Early bird deadline must be after or equal to registration open date");
        }
      });

      it("should reject registration close after event date", () => {
        const invalidData = {
          ...validEventData,
          date: "2025-11-01T09:00:00.000Z",
          registration: {
            ...validEventData.registration,
            closeDate: "2025-12-01T23:59:59.000Z"
          }
        };
        
        const result = createEventSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Registration must close before or on the event date");
        }
      });
    });
  });

  describe("updateEventSchema", () => {
    const validUpdateData = {
      id: "event-123",
      title: "Updated Conference",
      subtitle: "Updated subtitle",
      description: "Updated description",
      isVIP: true,
      date: "2025-12-15T09:00:00.000Z",
      layoutId: "layout-456"
    };

    it("should validate update with all optional fields", () => {
      const result = updateEventSchema.safeParse(validUpdateData);
      
      expect(result.success).toBe(true);
    });

    it("should validate update with only ID", () => {
      const minimalData = { id: "event-123" };
      
      const result = updateEventSchema.safeParse(minimalData);
      
      expect(result.success).toBe(true);
    });

    it("should reject missing ID", () => {
      const invalidData = { title: "Updated Conference" };
      
      const result = updateEventSchema.safeParse(invalidData);
      
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("Invalid input: expected string, received undefined");
      }
    });

    it("should transform date strings to Date objects", () => {
      const dataWithDateString = {
        id: "event-123",
        date: "2025-12-15T09:00:00.000Z"
      };
      
      const result = updateEventSchema.safeParse(dataWithDateString);
      
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.date).toBeInstanceOf(Date);
      }
    });

    it("should validate optional registration with date constraints", () => {
      const dataWithRegistration = {
        id: "event-123",
        date: "2025-12-15T09:00:00.000Z",
        registration: {
          openDate: "2025-09-01T00:00:00.000Z",
          closeDate: "2025-12-14T23:59:59.000Z",
          earlyBirdDeadline: "2025-10-01T23:59:59.000Z",
          fee: 399.99,
          earlyBirdDiscount: 20
        }
      };
      
      const result = updateEventSchema.safeParse(dataWithRegistration);
      
      expect(result.success).toBe(true);
    });
  });
});
