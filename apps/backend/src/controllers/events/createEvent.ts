import { Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { eventDao } from "../../dao";
import { serverLogger } from "../../utils/logger";
import { createEventSchema } from "../../validation/eventValidation";
import { AuthenticatedRequest } from "../../utils/auth";
import { ApiResponse, EventResponse, ValidationErrorResponse } from "shared";

export const createEvent = async (
    req: AuthenticatedRequest, 
    res: Response<ApiResponse<EventResponse | ValidationErrorResponse>>
) => {
    const currentUser = req.user!;

    try {
        const validationResult = createEventSchema.safeParse(req.body);
    
        if (!validationResult.success) {
            const validationErrors = validationResult.error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message,
            }));

            serverLogger.warn({
                module: "eventsController",
                validationErrors,
                requestBody: req.body,
            }, "Event creation validation failed");

            return res.status(400).json({
                success: false,
                message: "Validation failed",
                data: {
                    validationErrors
                }
            });
        }
        
        const validatedData = validationResult.data;

        const eventData = {
            ...validatedData,
            id: uuidv4(),
            date: new Date(validatedData.date),
            organizer: {
                id: currentUser.id,
                name: currentUser.companyName,
                img: currentUser.img || undefined
            },
            registration: {
                ...validatedData.registration,
                openDate: new Date(validatedData.registration.openDate),
                closeDate: new Date(validatedData.registration.closeDate),
                earlyBirdDeadline: new Date(validatedData.registration.earlyBirdDeadline),
            },
            sessions: validatedData.sessions.map(session => ({
                ...session,
                from: new Date(session.from),
                to: new Date(session.to),
            })),
        };

        const createdEvent = await eventDao.create(eventData);

        serverLogger.info({
            module: "eventsController",
            eventId: createdEvent.id,
            eventTitle: createdEvent.title,
        }, "Created event successfully");

        res.status(201).json({
            success: true,
            message: "Event created successfully",
            data: {
                event: createdEvent
            }
        });
    } catch (error) {
        serverLogger.error({
            module: "eventsController",
            error: error instanceof Error ? error.message : "Unknown error",
            requestBody: req.body,
        }, "Error creating event");

        res.status(500).json({
            success: false,
            message: "Failed to create event",
        });
    }
};
