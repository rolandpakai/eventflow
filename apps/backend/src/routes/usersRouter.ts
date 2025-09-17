import { Router } from "express";
import { getUser } from "../controllers/users/getUser";
import { getUsers } from "../controllers/users/getUsers";
import { updateUser } from "../controllers/users/updateUser";
import { authenticateToken } from "../utils/auth";

const usersRouter: Router = Router();

usersRouter.get("/", authenticateToken, getUsers);
usersRouter.get("/:id", authenticateToken, getUser);
usersRouter.put("/:id", authenticateToken, updateUser);

export default usersRouter;
