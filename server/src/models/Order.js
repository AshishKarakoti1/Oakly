import { Schema, model } from "mongoose";
import { documentOptions, embedded, integer, list, slug, text } from "./fields.js";
import { addressSchema } from "../validators/order.validator.js";

const address = new Schema({
  fullName: text,
  mobile: { ...text, match: /^[6-9]\d{9}$/ },
  building: text,
  locality: text,
  landmark: { type: String, trim: true, default: "" },
  city: text,
  state: text,
  pinCode: text,
  country: { ...text, default: "India" },
}, embedded);

const positive = { ...integer, min: 1 };
const item = new Schema({
  productId: slug,
  variantId: slug,
  productName: text,
  variantName: text,
  color: { ...text, match: /^#[0-9a-f]{6}$/i },
  size: String,
  capacity: { ...positive, required: false },
  upholstery: String,
  image: { type: String, default: null },
  unitPrice: positive,
  quantity: positive,
}, embedded);

const order = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
  email: { ...text, immutable: true, maxLength: 254, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  address: {
    type: address, required: true, immutable: true,
    validate: (value) => addressSchema.safeParse(value.toObject()).success,
  },
  items: { ...list(item, "variantId"), immutable: true },
  currency: { ...text, enum: ["INR"], default: "INR", immutable: true },
  subtotal: { ...positive, immutable: true },
  shipping: { ...integer, immutable: true },
  total: { ...positive, immutable: true },
  paymentMethod: { ...text, enum: ["cod", "simulated"], immutable: true },
  paymentStatus: { ...text, enum: ["pending", "paid", "refunded", "voided"] },
  status: { ...text, enum: ["placed", "processing", "shipped", "delivered", "cancelled"], default: "placed" },
  idempotencyKey: {
    ...text, immutable: true, select: false, lowercase: true,
    match: /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/,
  },
  requestFingerprint: { ...text, immutable: true, select: false, match: /^[a-f0-9]{64}$/ },
}, documentOptions);

// Validate the snapshot arithmetic without applying today's shipping policy to old orders.
order.pre("validate", function () {
  if (this.items?.every(Boolean)) {
    const sum = this.items.reduce((n, line) => n + line.quantity * line.unitPrice, 0);
    if (sum !== this.subtotal) this.invalidate("subtotal", "Item subtotal mismatch.");
  }
  if (this.total !== this.subtotal + this.shipping) this.invalidate("total", "Order total mismatch.");
  if (this.isNew && this.paymentStatus !== (this.paymentMethod === "cod" ? "pending" : "paid")) {
    this.invalidate("paymentStatus", "Invalid initial payment status.");
  }
});

order.index({ userId: 1, idempotencyKey: 1 }, { unique: true });
order.index({ userId: 1, createdAt: -1, _id: -1 });

export default model("Order", order);
