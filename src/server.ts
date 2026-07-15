import express from "express";
import testsRouter from "./routes/tests";

export function createApp() {
  const app = express();

  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/tests", testsRouter);

  return app;
}
