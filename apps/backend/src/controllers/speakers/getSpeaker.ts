import { Request, Response } from "express";
import { speakerDao } from "../../dao";
import { serverLogger } from "../../utils/logger";
import { ApiResponse, SpeakerResponse } from "shared";

export const getSpeaker = async (req: Request, res: Response<ApiResponse<SpeakerResponse>>) => {
    try {
        const { id } = req.params;
        const speaker = await speakerDao.findById(id);
        
        if (!speaker) {
            res.status(404).json({
                success: false,
                message: "Speaker not found",
            });
            return;
        }

        serverLogger.info({
            speakerId: id,
            speakerName: speaker.name,
        }, "Retrieved speaker successfully");

        res.status(200).json({
            success: true,
            message: "Speaker retrieved successfully",
            data: {
                speaker
            }
        });
    } catch (error) {
        serverLogger.error({
            speakerId: req.params.id,
            error: error instanceof Error ? error.message : "Unknown error"
        }, "Error retrieving speaker");

        res.status(500).json({
            success: false,
            message: "Failed to retrieve speaker",
        });
    }
};
