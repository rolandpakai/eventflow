import { Response } from "express";
import { eventDao } from "../../dao";
import { AuthenticatedRequest } from "../../utils/auth";
import { serverLogger } from "../../utils/logger";
import { ApiResponse, DeletedResourceResponse, ValidationErrorResponse } from "shared";

export const deleteEvent = async (
  req: AuthenticatedRequest, 
  res: Response<ApiResponse<DeletedResourceResponse | ValidationErrorResponse>>
) => {
  const eventId = req.params.id;
  const currentUser = req.user!;

  try {
    const existingEvent = await eventDao.findById(eventId);
    
    if (!existingEvent) {
      serverLogger.warn({
        eventId,
        userId: currentUser.id
      }, "Event not found for deletion");

      return res.status(404).json({
        success: false,
        message: "Event not found",
        data: { validationErrors: [] }
      });
    }

    if (existingEvent.organizer.id !== currentUser.id) {
      serverLogger.warn({
        module: "eventsController",
        eventId,
        userId: currentUser.id,
        organizerId: existingEvent.organizer.id
      }, "Unauthorized event deletion attempt");

      return res.status(403).json({
        success: false,
        message: "Only the event organizer can delete this event",
        data: { validationErrors: [] }
      });
    }

    const deleted = await eventDao.deleteById(eventId);

    if (!deleted) {
      serverLogger.error({
        module: "eventsController",
        eventId,
      }, "Failed to delete event");

      return res.status(500).json({
        success: false,
        message: "Failed to delete event",
        data: { validationErrors: [] }
      });
    }

    serverLogger.info({
      module: "eventsController",
      eventId,
      eventTitle: existingEvent.title,
    }, "Event deleted successfully");

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: { id: eventId }
    });

  } catch (error) {
    serverLogger.error({
      module: "eventsController",
      error: error instanceof Error ? error.message : "Unknown error",
      eventId,
    }, "Error deleting event");

    return res.status(500).json({
      success: false,
      message: "Internal server error while deleting event",
      data: { validationErrors: [] }
    });
  }
};
