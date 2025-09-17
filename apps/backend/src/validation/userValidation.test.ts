import { signupSchema, loginSchema, SignupRequest, LoginRequest } from "./userValidation";
import { PASSWORD_MIN_LENGTH } from "../defaults";

jest.mock("../defaults", () => ({
  PASSWORD_MIN_LENGTH: 8,
}));

describe("User Validation", () => {
  describe("signupSchema", () => {
    const validSignupData = {
      username: "testuser123",
      email: "test@example.com",
      password: "securepassword123",
      companyName: "Tech Corp",
      img: "https://example.com/avatar.jpg"
    };

    describe("valid data", () => {
      it("should validate correct signup data", () => {
        const result = signupSchema.safeParse(validSignupData);
        
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.username).toBe("testuser123");
          expect(result.data.email).toBe("test@example.com");
          expect(result.data.companyName).toBe("Tech Corp");
        }
      });

      it("should handle optional image URL", () => {
        const dataWithoutImage = { ...validSignupData };
        delete (dataWithoutImage as any).img;
        
        const result = signupSchema.safeParse(dataWithoutImage);
        
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.img).toBeUndefined();
        }
      });

      it("should transform empty image string to undefined", () => {
        const dataWithEmptyImage = { ...validSignupData, img: "" };
        
        const result = signupSchema.safeParse(dataWithEmptyImage);
        
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.img).toBeUndefined();
        }
      });

      it("should lowercase email addresses", () => {
        const dataWithUppercaseEmail = { ...validSignupData, email: "TEST@EXAMPLE.COM" };
        
        const result = signupSchema.safeParse(dataWithUppercaseEmail);
        
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.email).toBe("test@example.com");
        }
      });

      it("should trim whitespace from string fields", () => {
        const dataWithWhitespace = {
          ...validSignupData,
          username: "testuser123   ",
          email: "  test@example.com  ",
          companyName: "  Tech Corp  "
        };
        
        const result = signupSchema.safeParse(dataWithWhitespace);
        
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.username).toBe("testuser123");
          expect(result.data.email).toBe("test@example.com");
          expect(result.data.companyName).toBe("Tech Corp");
        }
      });
    });

    describe("username validation", () => {
      it("should reject username shorter than 3 characters", () => {
        const invalidData = { ...validSignupData, username: "ab" };
        
        const result = signupSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Username must be at least 3 characters long");
        }
      });

      it("should reject username longer than 30 characters", () => {
        const invalidData = { ...validSignupData, username: "a".repeat(31) };
        
        const result = signupSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Username must be no more than 30 characters long");
        }
      });

      it("should reject username with invalid characters", () => {
        const invalidUsernames = ["user@name", "user-name", "user name", "user.name", "user#name"];
        
        invalidUsernames.forEach(username => {
          const invalidData = { ...validSignupData, username };
          const result = signupSchema.safeParse(invalidData);
          
          expect(result.success).toBe(false);
          if (!result.success) {
            expect(result.error.issues[0].message).toBe("Username can only contain letters, numbers, and underscores");
          }
        });
      });

      it("should accept valid username formats", () => {
        const validUsernames = ["user123", "user_name", "USER123", "test_user_123", "a1_"];
        
        validUsernames.forEach(username => {
          const validData = { ...validSignupData, username };
          const result = signupSchema.safeParse(validData);
          
          expect(result.success).toBe(true);
        });
      });
    });

    describe("email validation", () => {
      it("should reject invalid email formats", () => {
        const invalidEmails = [
          "invalid-email",
          "@example.com",
          "test@",
          "test..test@example.com",
          "test@example",
          ""
        ];
        
        invalidEmails.forEach(email => {
          const invalidData = { ...validSignupData, email };
          const result = signupSchema.safeParse(invalidData);
          
          expect(result.success).toBe(false);
          if (!result.success) {
            expect(result.error.issues[0].message).toBe("Please enter a valid email address");
          }
        });
      });

      it("should accept valid email formats", () => {
        const validEmails = [
          "test@example.com",
          "user.name@domain.co.uk",
          "test+tag@example.org",
          "user123@test-domain.com"
        ];
        
        validEmails.forEach(email => {
          const validData = { ...validSignupData, email };
          const result = signupSchema.safeParse(validData);
          
          expect(result.success).toBe(true);
        });
      });
    });

    describe("password validation", () => {
      it("should reject password shorter than minimum length", () => {
        const invalidData = { ...validSignupData, password: "1234567" };
        
        const result = signupSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe(`Password must be at least ${PASSWORD_MIN_LENGTH} characters long`);
        }
      });

      it("should reject password longer than 100 characters", () => {
        const invalidData = { ...validSignupData, password: "a".repeat(101) };
        
        const result = signupSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Password is too long");
        }
      });

      it("should accept password at minimum length", () => {
        const validData = { ...validSignupData, password: "12345678" };
        
        const result = signupSchema.safeParse(validData);
        
        expect(result.success).toBe(true);
      });

      it("should accept complex passwords", () => {
        const complexPasswords = [
          "MySecure123!",
          "password_with_underscores_123",
          "P@ssw0rd!#$%",
          "longPasswordWithMixedCharacters123!"
        ];
        
        complexPasswords.forEach(password => {
          const validData = { ...validSignupData, password };
          const result = signupSchema.safeParse(validData);
          
          expect(result.success).toBe(true);
        });
      });
    });

    describe("company name validation", () => {
      it("should reject company name shorter than 2 characters", () => {
        const invalidData = { ...validSignupData, companyName: "A" };
        
        const result = signupSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Company name must be at least 2 characters long");
        }
      });

      it("should reject company name longer than 100 characters", () => {
        const invalidData = { ...validSignupData, companyName: "A".repeat(101) };
        
        const result = signupSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Company name must be no more than 100 characters long");
        }
      });

      it("should accept valid company names", () => {
        const validCompanyNames = [
          "ABC Corp",
          "Technology Solutions Inc.",
          "Start-up Co.",
          "Big Tech Company LLC",
          "Small Biz"
        ];
        
        validCompanyNames.forEach(companyName => {
          const validData = { ...validSignupData, companyName };
          const result = signupSchema.safeParse(validData);
          
          expect(result.success).toBe(true);
        });
      });
    });

    describe("image URL validation", () => {
      it("should accept valid image URLs", () => {
        const validUrls = [
          "https://example.com/image.jpg",
          "http://test.com/avatar.png",
          "https://cdn.example.com/users/123/avatar.gif"
        ];
        
        validUrls.forEach(img => {
          const validData = { ...validSignupData, img };
          const result = signupSchema.safeParse(validData);
          
          expect(result.success).toBe(true);
          if (result.success) {
            expect(result.data.img).toBe(img);
          }
        });
      });

      it("should reject invalid URLs", () => {
        const invalidUrls = [
          "not-a-url",
          "javascript:alert(\"xss\")",
        ];
        
        invalidUrls.forEach(img => {
          const invalidData = { ...validSignupData, img };
          const result = signupSchema.safeParse(invalidData);
          
          expect(result.success).toBe(false);
        });
      });
    });

    describe("TypeScript type inference", () => {
      it("should infer correct SignupRequest type", () => {
        const validData: SignupRequest = {
          username: "testuser",
          email: "test@example.com",
          password: "password123",
          companyName: "Test Corp",
          img: undefined
        };
        
        const result = signupSchema.safeParse(validData);
        expect(result.success).toBe(true);
      });
    });
  });

  describe("loginSchema", () => {
    const validLoginData = {
      username: "testuser",
      password: "password123"
    };

    describe("valid data", () => {
      it("should validate correct login data", () => {
        const result = loginSchema.safeParse(validLoginData);
        
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.username).toBe("testuser");
          expect(result.data.password).toBe("password123");
        }
      });

      it("should accept email as username", () => {
        const emailLoginData = {
          username: "user@example.com",
          password: "password123"
        };
        
        const result = loginSchema.safeParse(emailLoginData);
        
        expect(result.success).toBe(true);
      });

      it("should trim username whitespace", () => {
        const dataWithWhitespace = {
          username: "  testuser  ",
          password: "password123"
        };
        
        const result = loginSchema.safeParse(dataWithWhitespace);
        
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.username).toBe("testuser");
        }
      });
    });

    describe("username validation", () => {
      it("should reject empty username", () => {
        const invalidData = { ...validLoginData, username: "" };
        
        const result = loginSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Username or email is required");
        }
      });

      it("should reject whitespace-only username after trimming", () => {
        const invalidData = { ...validLoginData, username: "   " };
        
        const result = loginSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Username or email is required");
        }
      });
    });

    describe("password validation", () => {
      it("should reject empty password", () => {
        const invalidData = { ...validLoginData, password: "" };
        
        const result = loginSchema.safeParse(invalidData);
        
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Password is required");
        }
      });

      it("should accept any non-empty password", () => {
        const passwords = ["1", "short", "a".repeat(1000)];
        
        passwords.forEach(password => {
          const validData = { ...validLoginData, password };
          const result = loginSchema.safeParse(validData);
          
          expect(result.success).toBe(true);
        });
      });
    });

    describe("TypeScript type inference", () => {
      it("should infer correct LoginRequest type", () => {
        const validData: LoginRequest = {
          username: "testuser",
          password: "password123"
        };
        
        const result = loginSchema.safeParse(validData);
        expect(result.success).toBe(true);
      });
    });
  });
});
