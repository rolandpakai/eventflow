import { Response } from "express";
import { AuthenticatedRequest } from "../../utils/auth";
import { userDao } from "../../dao";
import { updateUserSchema } from "../../validation/userValidation";
import { serverLogger } from "../../utils/logger";
import { ApiResponse, UserProfileResponse, ValidationErrorResponse } from "shared";

export const updateUser = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<UserProfileResponse | ValidationErrorResponse>>
) => {
  const userId = req.params.id;
  const currentUser = req.user!;

  try {
    // Only allow users to update their own profile
    if (currentUser.id !== userId) {
      serverLogger.warn({
        module: "usersController",
        userId: currentUser.id,
        targetUserId: userId,
      }, "Unauthorized user update attempt");

      return res.status(403).json({
        success: false,
        message: "You can only update your own profile",
      });
    }

    const validationResult = updateUserSchema.safeParse({ ...req.body, id: userId });

    if (!validationResult.success) {
      const validationErrors = validationResult.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      serverLogger.warn({
        module: "usersController",
        userId: currentUser.id,
        validationErrors,
        requestBody: req.body,
      }, "User update validation failed");

      return res.status(400).json({
        success: false,
        message: "Validation failed",
        data: {
          validationErrors
        }
      });
    }

    const validatedData = validationResult.data;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, ...updateData } = validatedData;

    // Debug logging
    serverLogger.info({
      module: "usersController",
      userId: currentUser.id,
      updateData,
      originalBody: req.body,
    }, "Processing user update");

    // Check for duplicate username/email if they're being updated
    if (updateData.username) {
      const existingUserByUsername = await userDao.findByUsername(updateData.username);
      if (existingUserByUsername && existingUserByUsername.id !== userId) {
        serverLogger.warn({
          module: "usersController",
          userId: currentUser.id,
          duplicateUsername: updateData.username,
        }, "Username already exists");

        return res.status(409).json({
          success: false,
          message: "Username already exists",
        });
      }
    }

    if (updateData.email) {
      const existingUserByEmail = await userDao.findByEmail(updateData.email);
      if (existingUserByEmail && existingUserByEmail.id !== userId) {
        serverLogger.warn({
          module: "usersController",
          userId: currentUser.id,
          duplicateEmail: updateData.email,
        }, "Email already exists");

        return res.status(409).json({
          success: false,
          message: "Email already exists",
        });
      }
    }

    const updatedUser = await userDao.update(userId, updateData);

    if (!updatedUser) {
      serverLogger.error({
        module: "usersController",
        userId: currentUser.id,
        targetUserId: userId,
      }, "User not found for update");

      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Convert Mongoose document to plain object and remove sensitive data
    const userObject = JSON.parse(JSON.stringify(updatedUser));
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, createdAt, updatedAt, _id, ...safeUserData } = userObject;

    serverLogger.info({
      module: "usersController",
      userId: currentUser.id,
      updatedFields: Object.keys(updateData),
      updatedUser: safeUserData,
    }, "User updated successfully");

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: {
        user: safeUserData
      }
    });

  } catch (error) {
    serverLogger.error({
      module: "usersController",
      userId: currentUser.id,
      targetUserId: userId,
      error: error instanceof Error ? error.message : "Unknown error",
    }, "Failed to update user");

    return res.status(500).json({
      success: false,
      message: "Failed to update user",
    });
  }
};
