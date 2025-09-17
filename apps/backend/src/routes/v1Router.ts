import { Router } from "express";
import { mongoConnection } from "../config/mongodb";
import eventsRouter from "./eventsRouter";
import authRouter from "./authRouter";
import registrationsRouter from "./registrationsRouter";
import layoutsRouter from "./layoutsRouter";
import speakersRouter from "./speakersRouter";
import usersRouter from "./usersRouter";

const v1Router: Router = Router();

v1Router.use("/events", eventsRouter);
v1Router.use("/auth", authRouter);
v1Router.use("/registrations", registrationsRouter);
v1Router.use("/layouts", layoutsRouter);
v1Router.use("/speakers", speakersRouter);
v1Router.use("/users", usersRouter);

v1Router.get("/health", (_, res) => {
  res.json({
    status: "OK",
    version: "1.0.0",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    database: {
      mongodb: {
        status: mongoConnection.getConnectionState(),
        connected: mongoConnection.isConnected()
      }
    }
  });
});

export default v1Router;
