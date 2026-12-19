import { z } from "zod";
import { registerSchema } from "./auth.validator.js";

const { firstName, lastName } = registerSchema.shape.body.shape;

export const profileSchema = z.object({
  body: z.strictObject({ firstName: firstName.optional(), lastName })
    .refine((body) => body.firstName !== undefined || body.lastName !== undefined,
      "Provide a first or last name."),
});
