import { Schema, model } from "mongoose";
import { documentOptions } from "./fields.js";

const sessionSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    immutable: true,
    index: true,
  },
  expiresAt: { type: Date, required: true, immutable: true },
}, {
  ...documentOptions,
  timestamps: { createdAt: true, updatedAt: false },
});

// Cleanup is asynchronous. Authentication must also check expiresAt.
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default model("Session", sessionSchema);
