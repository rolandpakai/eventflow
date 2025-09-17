process.env.JWT_SECRET = "test-secret-key";
process.env.JWT_EXPIRES_IN = "1h";

import jwt from "jsonwebtoken";
import { Response } from "express";
import { generateToken, verifyToken, authenticateToken, AuthenticatedRequest } from "../utils/auth";
import { IUser } from "shared";

describe("Authentication Utils", () => {
  const mockUser: IUser = {
    id: "user-123",
    username: "testuser",
    email: "test@example.com",
    password: "hashedpassword",
    createdAt: new Date(),
    updatedAt: new Date(),
  } as IUser;

  describe("generateToken", () => {
    it("should generate valid JWT token", () => {
      const token = generateToken(mockUser);
      expect(typeof token).toBe("string");
      expect(token.length).toBeGreaterThan(0);
    });

    it("should include userId in token payload", () => {
      const token = generateToken(mockUser);
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      expect(decoded.userId).toBe(mockUser.id);
      expect(decoded.username).toBe(mockUser.username);
    });

    it("should respect token expiration time", () => {
      const token = generateToken(mockUser);
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      expect(decoded.exp).toBeDefined();
      expect(decoded.iat).toBeDefined();
    });

    it("should throw error when JWT_SECRET is not configured", async () => {
      const originalSecret = process.env.JWT_SECRET;
      delete process.env.JWT_SECRET;
      
      jest.resetModules();
      
      // Re-import the function after deleting JWT_SECRET
      const authModule = await import("./auth");
      
      expect(() => authModule.generateToken(mockUser)).toThrow("JWT_SECRET not configured");
      
      process.env.JWT_SECRET = originalSecret;
      jest.resetModules();
    });
  });

  describe("verifyToken", () => {
    it("should verify valid token", () => {
      const token = generateToken(mockUser);
      const payload = verifyToken(token);
      expect(payload.userId).toBe(mockUser.id);
      expect(payload.username).toBe(mockUser.username);
    });

    it("should throw error for invalid token", () => {
      expect(() => verifyToken("invalid-token")).toThrow();
    });

    it("should throw error for expired token", () => {
      if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET must be set for this test");
      }
      
      const expiredToken = jwt.sign(
        { userId: mockUser.id, username: mockUser.username },
        process.env.JWT_SECRET,
        { expiresIn: "-1h" }
      );
      expect(() => verifyToken(expiredToken)).toThrow();
    });

    it("should throw error when JWT_SECRET is not configured", async () => {
      const originalSecret = process.env.JWT_SECRET;
      delete process.env.JWT_SECRET;
      
      jest.resetModules();
      
      // Re-import the function after deleting JWT_SECRET
      const authModule = await import("./auth");
      
      expect(() => authModule.verifyToken("any-token")).toThrow("JWT_SECRET not configured");
      
      process.env.JWT_SECRET = originalSecret;
      jest.resetModules();
    });
  });

  describe("authenticateToken middleware", () => {
    let mockRequest: Partial<AuthenticatedRequest>;
    let mockResponse: Partial<Response>;
    let mockNext: jest.Mock;

    beforeEach(() => {
      mockRequest = {
        headers: {},
      };
      mockResponse = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
      };
      mockNext = jest.fn();
    });

    it("should reject missing authorization header", async () => {
      await authenticateToken(
        mockRequest as AuthenticatedRequest,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: "Bearer token required",
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it("should reject non-Bearer token", async () => {
      mockRequest.headers = {
        authorization: "Basic some-token",
      };

      await authenticateToken(
        mockRequest as AuthenticatedRequest,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: "Bearer token required",
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it("should reject missing token", async () => {
      mockRequest.headers = {
        authorization: "Bearer ",
      };

      await authenticateToken(
        mockRequest as AuthenticatedRequest,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: "Access token required",
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it("should reject invalid token", async () => {
      mockRequest.headers = {
        authorization: "Bearer invalid-token",
      };

      await authenticateToken(
        mockRequest as AuthenticatedRequest,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: "Invalid token",
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it("should reject expired token", async () => {
      if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET must be set for this test");
      }
      
      const expiredToken = jwt.sign(
        { userId: mockUser.id, username: mockUser.username },
        process.env.JWT_SECRET,
        { expiresIn: "-1h" }
      );

      mockRequest.headers = {
        authorization: `Bearer ${expiredToken}`,
      };

      await authenticateToken(
        mockRequest as AuthenticatedRequest,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: "Token expired",
      });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });
});
