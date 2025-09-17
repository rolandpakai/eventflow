import request from "supertest";
import express from "express";
import { signup } from "./signup";
import { userDao } from "../../dao";
import { generateToken } from "../../utils/auth";
import { IUser } from "shared";

jest.mock("../../dao");
jest.mock("../../utils/auth");

const mockUserDao = userDao as jest.Mocked<typeof userDao>;
const mockGenerateToken = generateToken as jest.MockedFunction<typeof generateToken>;

const app = express();
app.use(express.json());
app.post("/auth/signup", signup);

describe("Auth Controller - signup", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockCreatedUser = {
    id: "user-123",
    username: "testuser",
    email: "test@example.com",
    password: "hashedpassword",
    companyName: "Test Company",
    img: "https://example.com/image.jpg",
    isVIP: false,
    createdAt: new Date("2023-01-01"),
    updatedAt: new Date("2023-01-01"),
  } as unknown as IUser;

  const validSignupData = {
    username: "testuser",
    email: "test@example.com",
    password: "password123",
    companyName: "Test Company",
    img: "https://example.com/image.jpg",
  };

  describe("Successful signup", () => {
    beforeEach(() => {
      mockUserDao.findByUsername.mockResolvedValue(null);
      mockUserDao.create.mockResolvedValue(mockCreatedUser);
      mockGenerateToken.mockReturnValue("mock-jwt-token");
    });

    it("should register user with valid data", async () => {
      const response = await request(app)
        .post("/auth/signup")
        .send(validSignupData);

      expect(response.status).toBe(201);
      expect(response.body).toEqual({
        success: true,
        message: "User registered successfully",
        data: {
          user: {
            id: mockCreatedUser.id,
            username: mockCreatedUser.username,
            email: mockCreatedUser.email,
            companyName: mockCreatedUser.companyName,
            img: mockCreatedUser.img,
            isVIP: mockCreatedUser.isVIP,
          },
          token: "mock-jwt-token",
        },
      });
    });

    it("should call userDao.findByUsername to check for existing user", async () => {
      await request(app)
        .post("/auth/signup")
        .send(validSignupData);

      expect(mockUserDao.findByUsername).toHaveBeenCalledWith("testuser");
    });

    it("should call userDao.create with processed data", async () => {
      await request(app)
        .post("/auth/signup")
        .send(validSignupData);

      expect(mockUserDao.create).toHaveBeenCalledWith({
        username: "testuser",
        email: "test@example.com",
        password: "password123",
        companyName: "Test Company",
        img: "https://example.com/image.jpg",
      });
    });

    it("should generate JWT token for new user", async () => {
      await request(app)
        .post("/auth/signup")
        .send(validSignupData);

      expect(mockGenerateToken).toHaveBeenCalledWith(mockCreatedUser);
    });

    it("should return user data without password field", async () => {
      const response = await request(app)
        .post("/auth/signup")
        .send(validSignupData);

      expect(response.body.data.user).not.toHaveProperty("password");
      expect(response.body.data.user).toHaveProperty("id");
      expect(response.body.data.user).toHaveProperty("username");
      expect(response.body.data.user).toHaveProperty("email");
    });
  });

  describe("Username validation", () => {
    beforeEach(() => {
      mockUserDao.findByUsername.mockResolvedValue(null);
    });

    it("should return 400 for username shorter than 3 characters", async () => {
      const invalidData = { ...validSignupData, username: "ab" };

      const response = await request(app)
        .post("/auth/signup")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Validation failed");
      expect(response.body.data.validationErrors).toContainEqual({
        field: "username",
        message: "Username must be at least 3 characters long",
      });
    });

    it("should return 400 for username longer than 30 characters", async () => {
      const invalidData = { ...validSignupData, username: "a".repeat(31) };

      const response = await request(app)
        .post("/auth/signup")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.data.validationErrors).toContainEqual({
        field: "username",
        message: "Username must be no more than 30 characters long",
      });
    });

    it("should return 400 for username with invalid characters", async () => {
      const invalidData = { ...validSignupData, username: "test-user!" };

      const response = await request(app)
        .post("/auth/signup")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.data.validationErrors).toContainEqual({
        field: "username",
        message: "Username can only contain letters, numbers, and underscores",
      });
    });

    it("should accept valid username with underscores and numbers", async () => {
      mockUserDao.create.mockResolvedValue(mockCreatedUser);
      mockGenerateToken.mockReturnValue("mock-jwt-token");
      
      const validData = { ...validSignupData, username: "test_user_123" };

      const response = await request(app)
        .post("/auth/signup")
        .send(validData);

      expect(response.status).toBe(201);
    });

    it("should return 400 when username is missing", async () => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { username, ...dataWithoutUsername } = validSignupData;

      const response = await request(app)
        .post("/auth/signup")
        .send(dataWithoutUsername);

      expect(response.status).toBe(400);
      expect(response.body.data.validationErrors).toContainEqual({
        field: "username",
        message: "Invalid input: expected string, received undefined",
      });
    });
  });

  describe("Email validation", () => {
    beforeEach(() => {
      mockUserDao.findByUsername.mockResolvedValue(null);
    });

    it("should return 400 for invalid email format", async () => {
      const invalidData = { ...validSignupData, email: "invalid-email" };

      const response = await request(app)
        .post("/auth/signup")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.data.validationErrors).toContainEqual({
        field: "email",
        message: "Please enter a valid email address",
      });
    });

    it("should convert email to lowercase", async () => {
      mockUserDao.create.mockResolvedValue(mockCreatedUser);
      mockGenerateToken.mockReturnValue("mock-jwt-token");
      
      const dataWithUppercaseEmail = { ...validSignupData, email: "TEST@EXAMPLE.COM" };

      await request(app)
        .post("/auth/signup")
        .send(dataWithUppercaseEmail);

      expect(mockUserDao.create).toHaveBeenCalledWith(
        expect.objectContaining({
          email: "test@example.com",
        })
      );
    });

    it("should return 400 when email is missing", async () => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { email, ...dataWithoutEmail } = validSignupData;

      const response = await request(app)
        .post("/auth/signup")
        .send(dataWithoutEmail);

      expect(response.status).toBe(400);
      expect(response.body.data.validationErrors).toContainEqual({
        field: "email",
        message: "Invalid input: expected string, received undefined",
      });
    });
  });

  describe("Password validation", () => {
    beforeEach(() => {
      mockUserDao.findByUsername.mockResolvedValue(null);
    });

    it("should return 400 for password shorter than minimum length", async () => {
      const invalidData = { ...validSignupData, password: "1234567" }; // 7 chars, minimum is 8

      const response = await request(app)
        .post("/auth/signup")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.data.validationErrors).toContainEqual({
        field: "password",
        message: "Password must be at least 8 characters long",
      });
    });

    it("should return 400 for password longer than 100 characters", async () => {
      const invalidData = { ...validSignupData, password: "a".repeat(101) };

      const response = await request(app)
        .post("/auth/signup")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.data.validationErrors).toContainEqual({
        field: "password",
        message: "Password is too long",
      });
    });

    it("should return 400 when password is missing", async () => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...dataWithoutPassword } = validSignupData;

      const response = await request(app)
        .post("/auth/signup")
        .send(dataWithoutPassword);

      expect(response.status).toBe(400);
      expect(response.body.data.validationErrors).toContainEqual({
        field: "password",
        message: "Invalid input: expected string, received undefined",
      });
    });
  });

  describe("Company name validation", () => {
    beforeEach(() => {
      mockUserDao.findByUsername.mockResolvedValue(null);
    });

    it("should return 400 for company name shorter than 2 characters", async () => {
      const invalidData = { ...validSignupData, companyName: "A" };

      const response = await request(app)
        .post("/auth/signup")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.data.validationErrors).toContainEqual({
        field: "companyName",
        message: "Company name must be at least 2 characters long",
      });
    });

    it("should return 400 for company name longer than 100 characters", async () => {
      const invalidData = { ...validSignupData, companyName: "A".repeat(101) };

      const response = await request(app)
        .post("/auth/signup")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.data.validationErrors).toContainEqual({
        field: "companyName",
        message: "Company name must be no more than 100 characters long",
      });
    });

    it("should return 400 when company name is missing", async () => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { companyName, ...dataWithoutCompanyName } = validSignupData;

      const response = await request(app)
        .post("/auth/signup")
        .send(dataWithoutCompanyName);

      expect(response.status).toBe(400);
      expect(response.body.data.validationErrors).toContainEqual({
        field: "companyName",
        message: "Invalid input: expected string, received undefined",
      });
    });
  });

  describe("Image URL validation", () => {
    beforeEach(() => {
      mockUserDao.findByUsername.mockResolvedValue(null);
      mockUserDao.create.mockResolvedValue(mockCreatedUser);
      mockGenerateToken.mockReturnValue("mock-jwt-token");
    });

    it("should return 400 for invalid URL format", async () => {
      const invalidData = { ...validSignupData, img: "not-a-url" };

      const response = await request(app)
        .post("/auth/signup")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.data.validationErrors).toContainEqual(
        expect.objectContaining({
          field: "img",
          message: expect.stringContaining("Invalid"),
        })
      );
    });

    it("should return 400 for javascript: URL scheme", async () => {
      const invalidData = { ...validSignupData, img: "javascript:alert(\"xss\")" };

      const response = await request(app)
        .post("/auth/signup")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.data.validationErrors).toContainEqual({
        field: "img",
        message: "Invalid URL scheme",
      });
    });

    it("should return 400 for data: URL scheme", async () => {
      const invalidData = { ...validSignupData, img: "data:image/png;base64,123" };

      const response = await request(app)
        .post("/auth/signup")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.data.validationErrors).toContainEqual({
        field: "img",
        message: "Invalid URL scheme",
      });
    });

    it("should accept valid HTTPS URL", async () => {
      const validData = { ...validSignupData, img: "https://example.com/image.jpg" };

      const response = await request(app)
        .post("/auth/signup")
        .send(validData);

      expect(response.status).toBe(201);
    });

    it("should accept valid HTTP URL", async () => {
      const validData = { ...validSignupData, img: "http://example.com/image.jpg" };

      const response = await request(app)
        .post("/auth/signup")
        .send(validData);

      expect(response.status).toBe(201);
    });
  });

  describe("Username conflict", () => {
    it("should return 409 when username already exists", async () => {
      mockUserDao.findByUsername.mockResolvedValue(mockCreatedUser as any);

      const response = await request(app)
        .post("/auth/signup")
        .send(validSignupData);

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        success: false,
        message: "Username already exists",
      });
    });

    it("should check for existing username before creating user", async () => {
      mockUserDao.findByUsername.mockResolvedValue(mockCreatedUser as any);

      await request(app)
        .post("/auth/signup")
        .send(validSignupData);

      expect(mockUserDao.findByUsername).toHaveBeenCalledWith("testuser");
      expect(mockUserDao.create).not.toHaveBeenCalled();
    });
  });

  describe("Multiple validation errors", () => {
    beforeEach(() => {
      mockUserDao.findByUsername.mockResolvedValue(null);
    });

    it("should return all validation errors at once", async () => {
      const invalidData = {
        username: "ab",
        email: "invalid-email",
        password: "123",
        companyName: "A",
        img: "not-a-url", 
      };

      const response = await request(app)
        .post("/auth/signup")
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.data.validationErrors).toHaveLength(5);
      expect(response.body.data.validationErrors).toContainEqual(
        expect.objectContaining({ field: "username" })
      );
      expect(response.body.data.validationErrors).toContainEqual(
        expect.objectContaining({ field: "email" })
      );
      expect(response.body.data.validationErrors).toContainEqual(
        expect.objectContaining({ field: "password" })
      );
      expect(response.body.data.validationErrors).toContainEqual(
        expect.objectContaining({ field: "companyName" })
      );
      expect(response.body.data.validationErrors).toContainEqual(
        expect.objectContaining({ field: "img" })
      );
    });
  });

  describe("Database errors", () => {
    beforeEach(() => {
      mockUserDao.findByUsername.mockResolvedValue(null);
    });

    it("should return 500 when userDao.findByUsername throws error", async () => {
      mockUserDao.findByUsername.mockRejectedValue(new Error("Database connection failed"));

      const response = await request(app)
        .post("/auth/signup")
        .send(validSignupData);

      expect(response.status).toBe(500);
      expect(response.body).toEqual({
        success: false,
        message: "Internal server error during registration",
      });
    });

    it("should return 500 when userDao.create throws error", async () => {
      mockUserDao.create.mockRejectedValue(new Error("Database insertion failed"));

      const response = await request(app)
        .post("/auth/signup")
        .send(validSignupData);

      expect(response.status).toBe(500);
      expect(response.body).toEqual({
        success: false,
        message: "Internal server error during registration",
      });
    });

    it("should return 500 when generateToken throws error", async () => {
      mockUserDao.create.mockResolvedValue(mockCreatedUser);
      mockGenerateToken.mockImplementation(() => {
        throw new Error("JWT error");
      });

      const response = await request(app)
        .post("/auth/signup")
        .send(validSignupData);

      expect(response.status).toBe(500);
      expect(response.body).toEqual({
        success: false,
        message: "Internal server error during registration",
      });
    });
  });
});
