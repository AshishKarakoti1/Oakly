import { z } from "zod";

const password = z.string()
  .refine((value) => value.isWellFormed(), "Invalid Unicode in password.")
  .refine((value) => [...value].length >= 15, "Use at least 15 characters.")
  .refine((value) => Buffer.byteLength(value, "utf8") <= 72, "Use at most 72 UTF-8 bytes.");

export const registerSchema = z.object({
  body: z.strictObject({
    firstName: z.string().trim().min(1).max(80),
    lastName: z.string().trim().max(80).optional(),
    email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
    password,
  }),
});

export const loginSchema = z.object({
  body: z.strictObject({
    email: registerSchema.shape.body.shape.email,
    password,
  }),
});
