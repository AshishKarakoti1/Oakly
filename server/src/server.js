import { env } from "./config/env.js";
import { connectDB, disconnectDB } from "./config/db.js";
import app from "./app.js";

if (env.NODE_ENV === "production") {
  const required = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"];
  const missing = required.filter(key => !process.env[key]?.trim());
  if (missing.length) throw new Error("Missing production settings: " + missing.join(", "));
}

try {
  await connectDB();
} catch (error) {
  console.error("MongoDB startup failed.");
  console.error("Error name:", error.name);
  console.error("Error code:", error.code);
  console.error("Cause:", error.cause?.code);
  console.error("System call:", error.syscall);
  process.exit(1);
}

const server = app.listen(env.PORT, () => {
  console.log(`Oakly API listening on port ${env.PORT} (${env.NODE_ENV})`);
});

server.on("error", (error) => {
  console.error("HTTP server failed:", error.code);
  process.exit(1);
});

function shutdown() {
  console.log("Stopping Oakly API...");
  server.close(async () => {
    try {
      await disconnectDB();
    } catch {
      console.error("Database shutdown failed.");
      process.exitCode = 1;
    }
  });
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
