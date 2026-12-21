import { z } from "zod";

const schema = z.object({
  JWT_SECRET: z.string().regex(/^[a-f0-9]{64}$/i),
  CLIENT_ORIGIN: z.url({ protocol: /^https?$/ }).refine((value) => {
    return URL.canParse(value) && new URL(value).origin === value;
  }),
  MONGODB_URI: z.string().trim().regex(/^mongodb(\+srv)?:\/\/[^\s<>]+$/),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  TRUST_PROXY_HOPS: z.enum(["0", "1"]).default("0").transform(Number),
  PORT: z.string().regex(/^\d+$/).default("5000").transform(Number)
    .pipe(z.number().int().min(1).max(65535)),
}).refine(
  (config) => config.NODE_ENV !== "production" || config.CLIENT_ORIGIN.startsWith("https://"),
  { path: ["CLIENT_ORIGIN"], message: "Production requires an HTTPS storefront." }
);

const result = schema.safeParse(process.env);

if (!result.success) {
  const fields = result.error.issues.map((issue) => issue.path.join("."));
  throw new Error(`Invalid environment configuration: ${fields.join(", ")}`);
}

export const env = result.data;

export const authConfig = Object.freeze({
  sessionSeconds: 7 * 24 * 60 * 60,
  bcryptRounds: 12,
  cookieName: "oakly_session",
  secureCookie: env.NODE_ENV === "production",
});
