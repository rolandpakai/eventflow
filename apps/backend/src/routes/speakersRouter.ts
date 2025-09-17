import { Router } from "express";
import { getSpeaker } from "../controllers/speakers/getSpeaker";
import { getSpeakers } from "../controllers/speakers/getSpeakers";

const speakersRouter: Router = Router();

speakersRouter.get("/", getSpeakers);
speakersRouter.get("/:id", getSpeaker);

export default speakersRouter;
