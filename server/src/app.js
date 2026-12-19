import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import { isDatabaseReady } from "./config/db.js";
import AppError from "./utils/AppError.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

import catalogueRoutes from "./routes/catalogue.routes.js";

const app = express();

app.use(helmet({ strictTransportSecurity: env.NODE_ENV === "production" }));
app.use(cors({
  origin: [env.CLIENT_ORIGIN],
  methods: ["GET", "HEAD", "POST"],
  allowedHeaders: ["Content-Type"],
}));
app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => {
  res.json({ success: true, data: { message: "Oakly API is running" } });
});

app.get("/api/v1/health", (req, res) => {
  res.set("Cache-Control", "no-store");
  res.json({ success: true, data: { service: "oakly-api", status: "ok" } });
});

app.get("/api/v1/ready", async (req, res) => {
  res.set("Cache-Control", "no-store");
  if (!(await isDatabaseReady())) {
    throw new AppError(503, "DATABASE_UNAVAILABLE", "Database unavailable.");
  }
  res.json({ success: true, data: { status: "ready" } });
});

app.use("/api/v1", catalogueRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
