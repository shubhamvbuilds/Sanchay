import { Redis } from "ioredis";
import { env } from "./env";

/** Redis is optional: without it, metadata scraping runs in-process. */
export const redis = env.REDIS_URL
  ? new Redis(env.REDIS_URL, { maxRetriesPerRequest: null, lazyConnect: true })
  : null;

redis?.on("error", (err) => {
  console.error("Redis error:", err.message);
});
