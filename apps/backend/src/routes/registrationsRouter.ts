import { Router } from "express";
import { authenticateToken } from "../utils/auth";
import { createRegistration } from "../controllers/registrations/createRegistration";

const registrationsRouter: Router = Router();

registrationsRouter.post("/", authenticateToken, createRegistration);

export default registrationsRouter;
