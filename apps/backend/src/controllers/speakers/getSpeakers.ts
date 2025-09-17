import { Request, Response } from "express";
import { speakerDao } from "../../dao";
import { serverLogger } from "../../utils/logger";
import { ApiResponse, SpeakersResponse } from "shared";

export const getSpeakers = async (req: Request, res: Response<ApiResponse<SpeakersResponse>>) => {
    try {
        const speakers = await speakerDao.findAll();
        
        serverLogger.info({ 
            module: "speakersController",
            count: speakers.length 
        }, "Retrieved speakers successfully");

        res.status(200).json({
            success: true,
            message: "Speakers retrieved successfully",
            data: {
                speakers,
                count: speakers.length
            }
        });
    } catch (error) {
        serverLogger.error({
            error: error instanceof Error ? error.message : "Unknown error"
        }, "Error retrieving speakers");

        res.status(500).json({
            success: false,
            message: "Failed to retrieve speakers",
        });
    }
};
