import { createRegistrationSchema, CreateRegistrationInput } from "./registrationValidation";

describe("Registration Validation", () => {
  describe("createRegistrationSchema", () => {
    describe("valid data", () => {
      it("should validate correct registration data", () => {
        const validData = {
          eventId: "event-123"
        };
        
        const result = createRegistrationSchema.safeParse(validData);
        
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.eventId).toBe("event-123");
        }
      });

      it("should accept various event ID formats", () => {
        const validEventIds = [
          "event-123",
          "evt_456",
          "EVENT-789",
          "event.123.test",
          "very-long-event-id-with-many-parts-123456789"
        ];
        
        validEventIds.forEach(eventId => {
          const validData = { eventId };
          const result = createRegistrationSchema.safeParse(validData);
          
          expect(result.success).toBe(true);
          if (result.success) {
            expect(result.data.eventId).toBe(eventId);
          }
        });
      });
    });

    describe("eventId validation", () => {
      it("should reject empty event ID", () => {
        const invalidData = {
          eventId: ""
        };
        
        const result = createRegistrationSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Event ID is required");
        }
      });

      it("should reject missing event ID", () => {
        const invalidData = {};
        
        const result = createRegistrationSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Invalid input: expected string, received undefined");
        }
      });

      it("should reject null event ID", () => {
        const invalidData = {
          eventId: null
        };
        
        const result = createRegistrationSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
      });

      it("should reject undefined event ID", () => {
        const invalidData = {
          eventId: undefined
        };
        
        const result = createRegistrationSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
      });

      it("should reject numeric event ID", () => {
        const invalidData = {
          eventId: 123
        };
        
        const result = createRegistrationSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
      });
    });

    describe("extra fields", () => {
      it("should ignore extra fields", () => {
        const dataWithExtraFields = {
          eventId: "event-123",
          extraField: "should be ignored",
          anotherField: 456
        };
        
        const result = createRegistrationSchema.safeParse(dataWithExtraFields);
        
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data).toEqual({ eventId: "event-123" });
          expect(result.data).not.toHaveProperty("extraField");
          expect(result.data).not.toHaveProperty("anotherField");
        }
      });
    });

    describe("TypeScript type inference", () => {
      it("should infer correct CreateRegistrationInput type", () => {
        const validData: CreateRegistrationInput = {
          eventId: "event-123"
        };
        
        const result = createRegistrationSchema.safeParse(validData);
        expect(result.success).toBe(true);
      });
    });
  });
});
