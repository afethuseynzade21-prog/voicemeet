import cors from "cors";
import express from "express";
import meetingsRouter from "./routes/meetings.js";
import { firestoreStatus } from "./services/firestoreService.js";

export function createApp() {
  const app = express();

  app.use(
    cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" })
  );
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", firestore: firestoreStatus() });
  });

  app.use("/api/meetings", meetingsRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: "Tapılmadı." });
  });

  return app;
}
