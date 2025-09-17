import { Router } from "express";
import { 
  getEvent, 
  getEvents, 
  createEvent, 
  updateEvent, 
  deleteEvent,
} from "../controllers/eventsController";
import { optionalAuthentication, authenticateToken } from "../utils/auth";

const eventsRouter: Router = Router();

eventsRouter.get("/", getEvents);
eventsRouter.post("/", authenticateToken, createEvent);
eventsRouter.get("/:id", optionalAuthentication, getEvent);
eventsRouter.put("/:id", authenticateToken, updateEvent);
eventsRouter.delete("/:id", authenticateToken, deleteEvent);

export default eventsRouter;