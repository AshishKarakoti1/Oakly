import { Schema, model } from "mongoose";
import { documentOptions, text } from "./fields.js";

function hidePassword(_doc, value) {
  delete value.passwordHash;
  return value;
}

const userSchema = new Schema({
  firstName: { ...text, maxLength: 80 },
  lastName: { type: String, trim: true, maxLength: 80, default: "" },
  email: {
    ...text,
    lowercase: true,
    maxLength: 254,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    unique: true,
  },
  // Registration hashes the password before creating the document.
  passwordHash: {
    type: String,
    required: true,
    select: false,
    match: /^\$2[ab]\$(0[4-9]|[12]\d|3[01])\$[./A-Za-z0-9]{53}$/,
  },
  role: {
    type: String,
    required: true,
    enum: ["customer", "admin"],
    default: "customer",
  },
}, {
  ...documentOptions,
  toJSON: { transform: hidePassword },
  toObject: { transform: hidePassword },
});

export default model("User", userSchema);
