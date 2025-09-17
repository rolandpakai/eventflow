import request from "supertest";
import express from "express";
import { login } from "./login";
import { userDao } from "../../dao";
import { generateToken } from "../../utils/auth";
import { IUserDocument } from "../../models/User";

jest.mock("../../dao");
jest.mock("../../utils/auth");

const mockUserDao = userDao as jest.Mocked<typeof userDao>;
const mockGenerateToken = generateToken as jest.MockedFunction<typeof generateToken>;

const app = express();
app.use(express.json());
app.post("/auth/login", login);

describe("Auth Controller - login", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockUser = {
    id: "user-123",
    username: "testuser",
    email: "test@example.com",
    password: "hashedpassword",
    companyName: "Test Company",
    img: "test-image.jpg",
    isVIP: false,
    createdAt: new Date("2023-01-01"),
    updatedAt: new Date("2023-01-01"),
    comparePassword: jest.fn(),
  } as unknown as IUserDocument;

  const validLoginData = {
    username: "testuser",
    password: "password123",
  };

  describe("Successful login", () => {
    beforeEach(() => {
      mockUserDao.findByUsername.mockResolvedValue(mockUser);
      (mockUser.comparePassword as jest.Mock).mockResolvedValue(true);
      mockGenerateToken.mockReturnValue("mock-jwt-token");
    });

    it("should login user with valid credentials", async () => {
      const response = await request(app)
        .post("/auth/login")
        .send(validLoginData);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        success: true,
        message: "Login successful",
        data: {
          user: {
            id: mockUser.id,
            username: mockUser.username,
            email: mockUser.email,
            companyName: mockUser.companyName,
            img: mockUser.img,
            isVIP: mockUser.isVIP,
          },
          token: "mock-jwt-token",
        },
      });
    });

    it("should call userDao.findByUsername with correct username", async () => {
      await request(app)
        .post("/auth/login")
        .send(validLoginData);

      expect(mockUserDao.findByUsername).toHaveBeenCalledWith("testuser");
    });

    it("should call comparePassword with provided password", async () => {
      await request(app)
        .post("/auth/login")
        .send(validLoginData);

      expect(mockUser.comparePassword).toHaveBeenCalledWith("password123");
    });

    it("should generate JWT token for authenticated user", async () => {
      await request(app)
        .post("/auth/login")
        .send(validLoginData);

      expect(mockGenerateToken).toHaveBeenCalledWith(mockUser);
    });

    it("should work with email as username", async () => {
      const emailLoginData = {
        username: "test@example.com",
        password: "password123",
      };

      const response = await request(app)
        .post("/auth/login")
        .send(emailLoginData);

      expect(mockUserDao.findByUsername).toHaveBeenCalledWith("test@example.com");
      expect(response.status).toBe(200);
    });

    it("should return user data without password field", async () => {
      const response = await request(app)
        .post("/auth/login")
        .send(validLoginData);

      expect(response.body.data.user).not.toHaveProperty("password");
      expect(response.body.data.user).toHaveProperty("id");
      expect(response.body.data.user).toHaveProperty("username");
      expect(response.body.data.user).toHaveProperty("email");
    });
  });

  describe("Validation errors", () => {
    it("should return 400 when username is missing", async () => {
      const response = await request(app)
        .post("/auth/login")
        .send({ password: "password123" });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        success: false,
        message: "Username/email and password are required",
      });
    });

    it("should return 400 when password is missing", async () => {
      const response = await request(app)
        .post("/auth/login")
        .send({ username: "testuser" });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        success: false,
        message: "Username/email and password are required",
      });
    });

    it("should return 400 when both username and password are missing", async () => {
      const response = await request(app)
        .post("/auth/login")
        .send({});

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        success: false,
        message: "Username/email and password are required",
      });
    });

    it("should return 400 when username is empty string", async () => {
      const response = await request(app)
        .post("/auth/login")
        .send({ username: "", password: "password123" });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        success: false,
        message: "Username/email and password are required",
      });
    });

    it("should return 400 when password is empty string", async () => {
      const response = await request(app)
        .post("/auth/login")
        .send({ username: "testuser", password: "" });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        success: false,
        message: "Username/email and password are required",
      });
    });
  });

  describe("Authentication failures", () => {
    it("should return 401 when user does not exist", async () => {
      mockUserDao.findByUsername.mockResolvedValue(null);

      const response = await request(app)
        .post("/auth/login")
        .send(validLoginData);

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        success: false,
        message: "Invalid credentials",
      });
    });

    it("should return 401 when password is incorrect", async () => {
      mockUserDao.findByUsername.mockResolvedValue(mockUser);
      (mockUser.comparePassword as jest.Mock).mockResolvedValue(false);

      const response = await request(app)
        .post("/auth/login")
        .send(validLoginData);

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        success: false,
        message: "Invalid credentials",
      });
    });
  });

  describe("Database errors", () => {
    it("should return 500 when userDao.findByUsername throws error", async () => {
      mockUserDao.findByUsername.mockRejectedValue(new Error("Database connection failed"));

      const response = await request(app)
        .post("/auth/login")
        .send(validLoginData);

      expect(response.status).toBe(500);
      expect(response.body).toEqual({
        success: false,
        message: "Internal server error during login",
      });
    });

    it("should return 500 when comparePassword throws error", async () => {
      mockUserDao.findByUsername.mockResolvedValue(mockUser);
      (mockUser.comparePassword as jest.Mock).mockRejectedValue(new Error("Bcrypt error"));

      const response = await request(app)
        .post("/auth/login")
        .send(validLoginData);

      expect(response.status).toBe(500);
      expect(response.body).toEqual({
        success: false,
        message: "Internal server error during login",
      });
    });

    it("should return 500 when generateToken throws error", async () => {
      mockUserDao.findByUsername.mockResolvedValue(mockUser);
      (mockUser.comparePassword as jest.Mock).mockResolvedValue(true);
      mockGenerateToken.mockImplementation(() => {
        throw new Error("JWT error");
      });

      const response = await request(app)
        .post("/auth/login")
        .send(validLoginData);

      expect(response.status).toBe(500);
      expect(response.body).toEqual({
        success: false,
        message: "Internal server error during login",
      });
    });
  });
});
