import express, { Express } from "express";
import cors from "cors";
import helmet from "helmet";
import apiRouter from "./routes/apiRouter";

const app: Express = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use("/api", apiRouter);

app.use((_, res) => {
  res.status(404).json({ error: "API route not found" });
});

export default app;