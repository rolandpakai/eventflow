import { Response } from "express";
import { AuthenticatedRequest } from "../../utils/auth";
import { ApiResponse, PaymentStatus, RegistrationResponse, RegistrationStatus, ValidationErrorResponse } from "shared";
import { createRegistrationSchema } from "../../validation/registrationValidation";
import { serverLogger } from "../../utils/logger";
import { eventDao, registrationDao } from "../../dao";
import Registration from "../../models/Registration";

export const createRegistration = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse<RegistrationResponse | ValidationErrorResponse>>
) => {
  const validationResult = createRegistrationSchema.safeParse(req.body);
  
  if (!validationResult.success) {
    const validationErrors = validationResult.error.issues.map(err => ({
      field: err.path.join("."),
      message: err.message,
    }));

    return res.status(400).json({
      success: false,
      message: "Validation failed",
      data: { validationErrors },
    });
  }

  try {
    const validatedData = validationResult.data;
    const currentUser = req.user!;
    const event = await eventDao.findById(validatedData.eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
        data: { validationErrors: [] },
      });
    }

    const now = new Date();
    if (now > event.registration.closeDate) {
      return res.status(400).json({
        success: false,
        message: "Registration for this event has closed",
        data: { validationErrors: [] },
      });
    }

    const existingRegistration = await registrationDao.findByEventAndUser(
      validatedData.eventId,
      currentUser.id
    );

    if (existingRegistration) {
      return res.status(409).json({
        success: false,
        message: "You are already registered for this event",
        data: { validationErrors: [] },
      });
    }

    if (event.isVIP && !currentUser.isVIP) {
      return res.status(403).json({
        success: false,
        message: "VIP access required to register for this event",
        data: { validationErrors: [] },
      });
    }

    const isEarlyBird = now >= event.registration.openDate && now <= event.registration.earlyBirdDeadline;
    const amountPaid = isEarlyBird 
      ? event.registration.fee * (1 - event.registration.earlyBirdDiscount / 100)
      : event.registration.fee;

    const registration = new Registration({
      eventId: validatedData.eventId,
      userId: currentUser.id,
      amountPaid,
      isEarlyBird,
      status: RegistrationStatus.PENDING,
      paymentStatus: PaymentStatus.PENDING,
    });

    const savedRegistration = await registration.save();

    serverLogger.info({
      userId: currentUser.id,
      eventId: validatedData.eventId,
      registrationId: savedRegistration.id,
      amountPaid,
      isEarlyBird,
    }, "User registered for event");

    res.status(201).json({
      success: true,
      message: "Registration created successfully",
      data: { registration: savedRegistration },
    });

  } catch (error) {
    serverLogger.error({ 
      error: error instanceof Error ? error.message : "Unknown error"
    }, "Failed to create registration");
    
    res.status(500).json({
      success: false,
      message: "Failed to create registration",
    });
  }
};
