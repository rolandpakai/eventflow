import { Response } from "express";
import { AuthenticatedRequest } from "../../utils/auth";
import { eventDao } from "../../dao";
import { updateEventSchema } from "../../validation/eventValidation";
import { serverLogger } from "../../utils/logger";
import { ApiResponse, EventResponse, ValidationErrorResponse } from "shared";

export const updateEvent = async (
  req: AuthenticatedRequest, 
  res: Response<ApiResponse<EventResponse | ValidationErrorResponse>>
) => {
  const eventId = req.params.id;
  const currentUser = req.user!;

  try {
    const validationResult = updateEventSchema.safeParse({ ...req.body, id: eventId });

    if (!validationResult.success) {
      const validationErrors = validationResult.error.issues.map(err => ({
        field: err.path.join("."),
        message: err.message
      }));

      serverLogger.warn({
        eventId,
        userId: currentUser.id,
        validationErrors
      }, "Event update validation failed");

      return res.status(400).json({
        success: false,
        message: "Validation failed",
        data: { validationErrors }
      });
    }
      
    const existingEvent = await eventDao.findById(eventId);
    
    if (!existingEvent) {
      serverLogger.warn({
        eventId,
        userId: currentUser.id
      }, "Event not found for update");

      return res.status(404).json({
        success: false,
        message: "Event not found",
        data: { validationErrors: [] }
      });
    }

    if (existingEvent.organizer.id !== currentUser.id) {
      serverLogger.warn({
        eventId,
        userId: currentUser.id,
        organizerId: existingEvent.organizer.id
      }, "Unauthorized event update attempt");

      return res.status(403).json({
        success: false,
        message: "Only the event organizer can update this event",
        data: { validationErrors: [] }
      });
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, ...updateData } = validationResult.data;
    const updatedEvent = await eventDao.update(eventId, updateData);

    if (!updatedEvent) {
      serverLogger.error({
        eventId,
        userId: currentUser.id
      }, "Failed to update event");

      return res.status(500).json({
        success: false,
        message: "Failed to update event",
        data: { validationErrors: [] }
      });
    }

    serverLogger.info({
      eventId: updatedEvent.id,
      eventTitle: updatedEvent.title,
      updatedFields: Object.keys(updateData)
    }, "Event updated successfully");

    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: {
        event: {
          id: updatedEvent.id,
          title: updatedEvent.title,
          subtitle: updatedEvent.subtitle,
          description: updatedEvent.description,
          isVIP: updatedEvent.isVIP,
          date: updatedEvent.date,
          layoutId: updatedEvent.layoutId,
          hero: updatedEvent.hero,
          location: updatedEvent.location,
          organizer: updatedEvent.organizer,
          sessions: updatedEvent.sessions,
          registration: updatedEvent.registration,
          createdAt: updatedEvent.createdAt,
          updatedAt: updatedEvent.updatedAt
        }
      }
    });

  } catch (error) {
    serverLogger.error({
      error: error instanceof Error ? error.message : "Unknown error",
      eventId,
      userId: currentUser?.id
    }, "Error updating event");

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: { validationErrors: [] }
    });
  }
};
