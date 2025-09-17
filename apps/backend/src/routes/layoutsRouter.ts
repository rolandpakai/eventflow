import { Router } from "express";
import { getLayout } from "../controllers/layouts/getLayout";
import { getLayouts } from "../controllers/layouts/getLayouts";

const layoutsRouter: Router = Router();

layoutsRouter.get("/", getLayouts);
layoutsRouter.get("/:id", getLayout);

export default layoutsRouter;
