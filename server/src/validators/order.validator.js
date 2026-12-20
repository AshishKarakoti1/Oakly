import { z } from "zod";

export const states = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam",
  "Bihar", "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh",
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha",
  "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
  "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

const field = (max) => z.string().trim().min(1).max(max).regex(/^[^\x00-\x1f\x7f]+$/);
export const addressSchema = z.strictObject({
  fullName: field(160),
  mobile: field(24).transform((value) => value.replace(/[ -]/g, "").replace(/^\+91/, ""))
    .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number.")),
  building: field(160),
  locality: field(160),
  landmark: z.string().trim().max(120).regex(/^[^\x00-\x1f\x7f]*$/).default(""),
  city: field(80),
  state: z.enum(states),
  pinCode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid six-digit PIN."),
  country: z.literal("India").default("India"),
});

const revision = z.int().nonnegative();
export const previewSchema = z.object({ body: z.strictObject({ revision }) });

// The server supplies account identity, email, items, prices and payment status.
export const placeOrderSchema = z.object({
  body: z.strictObject({
    revision,
    address: addressSchema,
    paymentMethod: z.enum(["cod", "simulated"]),
    simulateFailure: z.boolean().default(false),
    idempotencyKey: z.uuidv4().toLowerCase(),
    previewId: z.string().regex(/^[a-f0-9]{64}$/),
  }),
});

export const orderDetailsSchema = z.object({
  query: z.strictObject({}).optional(),
  params: z.strictObject({ orderId: z.string().regex(/^[a-f0-9]{24}$/) }),
});


function pageNumber(max, fallback) {
  return z.string().regex(/^[1-9][0-9]*$/, "Expected a positive integer.")
    .transform(Number).pipe(z.int().max(max)).default(fallback);
}

export const orderListSchema = z.object({
  query: z.strictObject({
    page: pageNumber(1000000, 1),
    limit: pageNumber(20, 10),
  }),
});
