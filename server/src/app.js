import cookieParser from "cookie-parser";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import { isDatabaseReady } from "./config/db.js";
import AppError from "./utils/AppError.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

import adminRoutes from "./routes/admin.routes.js";
import authRoutes from './routes/auth.routes.js';
import userRoutes from "./routes/user.routes.js";
import shoppingRoutes from "./routes/shopping.routes.js";
import orderRoutes from "./routes/order.routes.js";
import checkoutRoutes from "./routes/checkout.routes.js";
import catalogueRoutes from "./routes/catalogue.routes.js";

const app = express();
if (env.TRUST_PROXY_HOPS === 1) app.set("trust proxy", 1);

// Never cache customer, session or administrative responses at a shared proxy.
app.use(["/api/v1/admin", "/api/v1/shopping"], (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

app.use(helmet({ strictTransportSecurity: env.NODE_ENV === "production" }));
app.use(cors({
  origin: [env.CLIENT_ORIGIN],
  credentials: true,
  methods: ["GET", "HEAD", "POST", "PATCH", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "X-Oakly-Request"],
}));
// Cover parser errors as well as successful and rejected account requests.
app.use(["/api/v1/auth", "/api/v1/users", "/api/v1/checkout", "/api/v1/orders"], (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
}, express.json({ limit: "8kb" }));

app.use(cookieParser());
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

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/shopping", shoppingRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/checkout", checkoutRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1", catalogueRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
