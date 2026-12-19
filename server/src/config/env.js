import { z } from "zod";

const schema = z.object({
  CLIENT_ORIGIN: z.url({ protocol: /^https?$/ }).refine((value) => {
    return URL.canParse(value) && new URL(value).origin === value;
  }),
  MONGODB_URI: z.string().trim().regex(/^mongodb(\+srv)?:\/\/[^\s<>]+$/),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.string().regex(/^\d+$/).default("5000").transform(Number)
    .pipe(z.number().int().min(1).max(65535)),
});

const result = schema.safeParse(process.env);

if (!result.success) {
  const fields = result.error.issues.map((issue) => issue.path.join("."));
  throw new Error(`Invalid environment configuration: ${fields.join(", ")}`);
}

export const env = result.data;
