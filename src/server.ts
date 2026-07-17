import express from "express";
import examenesRouter from "./routes/examenes";

export function createApp() {
  const app = express();

  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/examenes", examenesRouter);

  return app;
}
