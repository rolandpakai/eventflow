import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import { IUser } from "shared";
import { userDao } from "../dao";
import { serverLogger } from "./logger";
import { DEFAULT_JWT_EXPIRES_IN } from "../defaults";

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || DEFAULT_JWT_EXPIRES_IN;

export interface AuthenticatedRequest extends Request {
  user?: IUser;
}

export interface JwtPayload {
  userId: string;
  username: string;
}

export function generateToken(user: IUser): string {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET not configured");
  }

  const payload: JwtPayload = {
    userId: user.id,
    username: user.username,
  };

  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions);
}

export function verifyToken(token: string): JwtPayload {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET not configured");
  }

  return jwt.verify(token, JWT_SECRET) as JwtPayload;
}

export async function authenticateToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Bearer token required",
      });
      return;
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      res.status(401).json({
        success: false,
        message: "Access token required",
      });
      return;
    }

    const payload = verifyToken(token);
    const user = await userDao.findById(payload.userId);

    if (!user) {
      res.status(401).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      const status = error instanceof jwt.TokenExpiredError ? 401 : 403;
      const message = error instanceof jwt.TokenExpiredError ? "Token expired" : "Invalid token";
      
      res.status(status).json({
        success: false,
        message,
      });
      return;
    }

    serverLogger.error({ error: error instanceof Error ? error.message : "Unknown error" }, "Authentication error");
    res.status(500).json({
      success: false,
      message: "Authentication error",
    });
  }
}

export async function optionalAuthentication(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      next();
      return;
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      next();
      return;
    }

    const payload = verifyToken(token);
    const user = await userDao.findById(payload.userId);
    
    if (user) {
      req.user = user;
    }
  } catch (error) {
    serverLogger.warn({ error: error instanceof Error ? error.message : "Unknown error" }, "Optional authentication failed");
  }
  
  next();
}
