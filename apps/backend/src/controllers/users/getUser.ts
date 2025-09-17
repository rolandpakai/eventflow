import { Response } from "express";
import { AuthenticatedRequest } from "../../utils/auth";
import { ApiResponse, UserProfileResponse } from "shared";
import { userDao } from "../../dao";
import { serverLogger } from "../../utils/logger";

export const getUser = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<UserProfileResponse>>
) => {
  try {
    const { id } = req.params;
    const user = await userDao.findById(id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const safeUser = {
      id: user.id,
      username: user.username,
      email: user.email,
      companyName: user.companyName,
      img: user.img,
      isVIP: user.isVIP,
    };

    serverLogger.info({
      userId: id,
      username: user.username,
    }, "User profile retrieved successfully");

    res.status(200).json({
      success: true,
      message: "User retrieved successfully",
      data: {
        user: safeUser
      }
    });

  } catch (error) {
    serverLogger.error({ 
      error: error instanceof Error ? error.message : "Unknown error",
      userId: req.params.id,
    }, "Failed to retrieve user");
    
    res.status(500).json({
      success: false,
      message: "Failed to retrieve user",
    });
  }
};
