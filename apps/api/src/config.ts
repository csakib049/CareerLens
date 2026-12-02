import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  // Your real email. It goes into the User-Agent so sources can contact you instead of blocking you.
  CONTACT_EMAIL: z.string().optional().default(""),
  PORT: z.coerce.number().int().positive().default(3000),
  // The website address that is allowed to call this API (our React app).
  CORS_ORIGIN: z.string().default("http://localhost:5173"),
  // "production" on the hosting service.
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  // Max API requests per minute per visitor (IP address).
  RATE_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(120),
  // "true" = the server fetches new jobs by itself. Keep it "false" while developing.
  ENABLE_SCHEDULER: z.enum(["true", "false"]).default("false"),
  // When to fetch, in cron format. Default: every 6 hours at minute 0.
  INGEST_CRON: z.string().default("0 */6 * * *"),
});

export const env = envSchema.parse(process.env);