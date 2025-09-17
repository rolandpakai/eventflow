import { Response } from "express";
import { eventDao } from "../../dao";
import { serverLogger } from "../../utils/logger";
import { AuthenticatedRequest } from "../../utils/auth";
import { ApiResponse, PopulatedEventResponse } from "shared";

export const getEvent = async (req: AuthenticatedRequest, res: Response<ApiResponse<PopulatedEventResponse>>) => {
    try {
        const { id } = req.params;
        const event = await eventDao.findByIdWithAggregation(id);
        
        if (!event) {
            res.status(404).json({
                success: false,
                message: "Event not found",
            });
            return;
        }

        if (event.isVIP) {
            if (!req.user) {
                res.status(401).json({
                    success: false,
                    message: "Authentication required to access VIP events",
                });
                return;
            }

            if (!req.user.isVIP) {
                res.status(403).json({
                    success: false,
                    message: "VIP access required to view this event",
                });
                return;
            }
        }

        serverLogger.info({
            eventId: id,
            eventTitle: event.title,
        }, "Retrieved event with populated data successfully");

        res.status(200).json({
            success: true,
            message: "Event retrieved successfully",
            data: {
                event
            }
        });
    } catch (error) {
        serverLogger.error({
            eventId: req.params.id,
            error: error instanceof Error ? error.message : "Unknown error"
        }, "Error retrieving event");

        res.status(500).json({
            success: false,
            message: "Failed to retrieve event",
        });
    }
};