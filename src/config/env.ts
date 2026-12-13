import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

const validated = createEnv({
  server: {
    DB_URI: z.string().min(1),
    DB_NAME: z.string().min(1).default("nevo"),
    JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
    JWT_EXPIRES_IN_DAYS: z.coerce.number().int().positive(),
    CLOUDINARY_CLOUD_NAME: z.string().min(1),
    CLOUDINARY_API_KEY: z.string().min(1),
    CLOUDINARY_API_SECRET: z.string().min(1),
    RESEND_API_KEY: z.string().min(1),
    GITHUB_TOKEN: z.string().min(1).optional(),
  },
  client: {
    NEXT_PUBLIC_APP_URL: z.url(),
  },
  shared: {
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  },
  experimental__runtimeEnv: {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NODE_ENV: process.env.NODE_ENV,
  },
  emptyStringAsUndefined: true,
});

export const env = {
  NEXT_PUBLIC_APP_URL: validated.NEXT_PUBLIC_APP_URL,
  nodeEnv: validated.NODE_ENV,
  development: validated.NODE_ENV === "development",
  production: validated.NODE_ENV === "production",
  database: validated.DB_URI,
  databaseName: validated.DB_NAME,
  jwt: {
    secret: validated.JWT_SECRET,
    expiresInDays: validated.JWT_EXPIRES_IN_DAYS,
  },
  cloudinary: {
    cloud_name: validated.CLOUDINARY_CLOUD_NAME,
    api_key: validated.CLOUDINARY_API_KEY,
    api_secret: validated.CLOUDINARY_API_SECRET,
  },
  resendKey: validated.RESEND_API_KEY,
  githubToken: validated.GITHUB_TOKEN,
};
