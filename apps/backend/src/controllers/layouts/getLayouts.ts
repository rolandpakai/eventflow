import { Request, Response } from "express";
import { layoutDao } from "../../dao";
import { serverLogger } from "../../utils/logger";
import { ApiResponse, LayoutsResponse } from "shared";

export const getLayouts = async (req: Request, res: Response<ApiResponse<LayoutsResponse>>): Promise<void> => {
  try {
    const layouts = await layoutDao.findAll();
    
    serverLogger.info({ 
      module: "layoutsController",
      count: layouts.length 
    }, "Retrieved layouts successfully");

    res.status(200).json({
      success: true,
      message: "Layouts retrieved successfully",
      data: {
        layouts,
        count: layouts.length
      }
    });
  } catch (error) {
    serverLogger.error({
      error: error instanceof Error ? error.message : "Unknown error"
    }, "Error retrieving layouts");

    res.status(500).json({
      success: false,
      message: "Failed to retrieve layouts",
    });
  }
};
