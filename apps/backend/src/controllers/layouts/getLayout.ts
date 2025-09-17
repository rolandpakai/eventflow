import { Request, Response } from "express";
import { layoutDao } from "../../dao";
import { serverLogger } from "../../utils/logger";
import { ApiResponse, LayoutResponse } from "shared";

export const getLayout = async (req: Request, res: Response<ApiResponse<LayoutResponse>>): Promise<void> => {
  try {
    const { id } = req.params;
    const layout = await layoutDao.findById(id);

    if (!layout) {
      res.status(404).json({
        success: false,
        message: "Layout not found",
      });
      return;
    }

    serverLogger.info({
      layoutId: id,
      layoutName: layout.name,
    }, "Retrieved layout successfully");

    res.status(200).json({
      success: true,
      message: "Layout retrieved successfully",
      data: {
        layout
      }
    });
  } catch (error) {
    serverLogger.error({
      layoutId: req.params.id,
      error: error instanceof Error ? error.message : "Unknown error"
    }, "Error retrieving layout");

    res.status(500).json({
      success: false,
      message: "Failed to retrieve layout",
    });
  }
};
