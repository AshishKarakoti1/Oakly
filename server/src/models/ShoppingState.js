import { Schema, model } from "mongoose";
import { documentOptions, embedded, integer, slug } from "./fields.js";

const publicId = { ...slug, maxLength: 120 };
const pair = { productId: publicId, variantId: publicId };
const cartItem = new Schema({ ...pair, quantity: { ...integer, min: 1 } }, embedded);
const savedItem = new Schema(pair, embedded);

function selections(schema) {
  return {
    type: [schema],
    default: [],
    validate: {
      validator(items) {
        return items.every(Boolean) &&
          new Set(items.map((item) => item.variantId)).size === items.length;
      },
      message: "A configuration may appear only once per list.",
    },
  };
}

const receipt = new Schema({
  migrationId: { type: String, required: true },
  fingerprint: { type: String, required: true },
  expiresAt: { type: Date, required: true },
}, embedded);

const schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, immutable: true },
  cart: selections(cartItem),
  wishlist: selections(savedItem),
  appliedMigrations: { type: [receipt], default: [], select: false },
  revision: { ...integer, default: 0 },
}, { ...documentOptions, versionKey: false });

export default model("ShoppingState", schema);
