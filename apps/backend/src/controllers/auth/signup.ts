import { Request, Response } from "express";
import { userDao } from "../../dao";
import { generateToken } from "../../utils/auth";
import { serverLogger } from "../../utils/logger";
import { signupSchema } from "../../validation/userValidation";
import { ApiResponse, AuthResponse, ValidationErrorResponse } from "shared";

export const signup = async (req: Request, res: Response<ApiResponse<AuthResponse | ValidationErrorResponse>>) => {
  try {
    const validationResult = signupSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      const validationErrors = validationResult.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      serverLogger.warn({
        module: "authController",
        validationErrors,
        requestBody: req.body,
      }, "User signup validation failed");

      return res.status(400).json({
        success: false,
        message: "Validation failed",
        data: {
          validationErrors
        }
      });
    }

    const validatedData = validationResult.data;
    const { username, email, password, companyName, img } = validatedData;

    const existingUser = await userDao.findByUsername(username);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Username already exists",
      });
    }

    const user = await userDao.create({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password,
      companyName: companyName.trim(),
      img: img?.trim(),
    });

    const token = generateToken(user);

    serverLogger.info({
      userId: user.id,
      username: user.username,
    }, "User registered successfully");

    res.status(201).json({
      success: true,
      message: "User registered successfully",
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
    serverLogger.error({ error: errorMessage }, "User registration failed");
    
    res.status(500).json({
      success: false,
      message: "Internal server error during registration",
    });
  }
};
