import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "../config";
import * as schema from "./schema";

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  // Small pool: free databases allow few connections.
  max: 5,
  // Close idle connections quickly. Hosted databases (like Neon) put themselves to sleep
  // when idle and cut connections, so we do not want to keep old ones around.
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 15_000, // a sleeping database needs a moment to wake up
});

// IMPORTANT: if a database connection drops while it is idle, the pool emits an "error" event.
// Without this listener Node.js would CRASH the whole server. The pool simply opens a new
// connection the next time one is needed.
pool.on("error", (err) => {
  console.error("[db] an idle connection was closed:", err.message);
});

export const db = drizzle(pool, { schema });