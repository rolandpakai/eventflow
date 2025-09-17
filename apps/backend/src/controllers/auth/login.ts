import { Request, Response } from "express";
import { userDao } from "../../dao";
import { generateToken } from "../../utils/auth";
import { serverLogger } from "../../utils/logger";
import { ApiResponse, AuthResponse } from "shared";

export const login = async (req: Request, res: Response<ApiResponse<AuthResponse>>) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username/email and password are required",
      });
    }

    const user = await userDao.findByUsername(username);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      serverLogger.warn({
        username,
        userId: user.id,
      }, "Failed login attempt - invalid password");
      
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = generateToken(user);

    serverLogger.info({
      userId: user.id,
      username: user.username,
    }, "User logged in successfully");

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          companyName: user.companyName,
          img: user.img,
          isVIP: user.isVIP,
        },
        token,
      },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    serverLogger.error({ error: errorMessage }, "Login failed");
    
    res.status(500).json({
      success: false,
      message: "Internal server error during login",
    });
  }
};
