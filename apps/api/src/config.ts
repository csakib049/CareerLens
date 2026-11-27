import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  // Your real email. It goes into the User-Agent so sources can contact you instead of blocking you.
  CONTACT_EMAIL: z.string().optional().default(""),
});

export const env = envSchema.parse(process.env);