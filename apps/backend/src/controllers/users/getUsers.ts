import { Response } from "express";
import { AuthenticatedRequest } from "../../utils/auth";
import { ApiResponse, UsersResponse } from "shared";
import { userDao } from "../../dao";
import { serverLogger } from "../../utils/logger";

export const getUsers = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<UsersResponse>>
) => {
  try {
    const users = await userDao.findAll();
    
    const safeUsers = users.map(user => ({
      id: user.id,
      username: user.username,
      email: user.email,
      companyName: user.companyName,
      img: user.img,
      isVIP: user.isVIP,
    }));

    serverLogger.info({
      count: safeUsers.length,
    }, "Users retrieved successfully");

    res.status(200).json({
      success: true,
      message: "Users retrieved successfully",
      data: {
        users: safeUsers,
        count: safeUsers.length
      }
    });

  } catch (error) {
    serverLogger.error({ 
      error: error instanceof Error ? error.message : "Unknown error"
    }, "Failed to retrieve users");
    
    res.status(500).json({
      success: false,
      message: "Failed to retrieve users",
    });
  }
};
