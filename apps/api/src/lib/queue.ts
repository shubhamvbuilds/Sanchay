import { Queue, Worker, type Job } from "bullmq";
import { waitUntil } from "@vercel/functions";
import { prisma } from "@sanchay/db";
import { redis } from "./redis";
import { scrapeMetadata } from "./metadata";

export { detectResourceType } from "./metadata";

export interface ScrapeJobData {
  resourceId: string;
  url: string;
}

const scrapeQueue = redis ? new Queue<ScrapeJobData>("scrape", { connection: redis }) : null;

export async function enrichResource({ resourceId, url }: ScrapeJobData): Promise<void> {
  const meta = await scrapeMetadata(url);
  await prisma.resource
    .update({
      where: { id: resourceId },
      data: {
        title: meta.title,
        description: meta.description,
        favicon: meta.favicon,
        image: meta.image,
        type: meta.type,
      },
    })
    .catch(() => undefined); // resource may have been deleted meanwhile
}

/** Queue a scrape when Redis is available, otherwise run it in the background in-process. */
export async function scheduleScrape(data: ScrapeJobData): Promise<void> {
  if (scrapeQueue) {
    try {
      await scrapeQueue.add("scrape", data, {
        attempts: 2,
        backoff: { type: "exponential", delay: 2000 },
        removeOnComplete: true,
        removeOnFail: 100,
      });
      return;
    } catch (err) {
      console.warn("Queue unavailable, scraping inline:", (err as Error).message);
    }
  }
  // On Vercel, waitUntil keeps the function alive until the scrape finishes;
  // elsewhere it just lets the promise run in the background.
  waitUntil(enrichResource(data).catch((err) => console.error("Scrape failed:", err)));
}

export function startWorkers() {
  if (!redis) {
    console.info("REDIS_URL not set — scraping runs in-process.");
    return null;
  }
  const scrapeWorker = new Worker<ScrapeJobData>(
    "scrape",
    async (job: Job<ScrapeJobData>) => enrichResource(job.data),
    { connection: redis },
  );
  scrapeWorker.on("failed", (job, err) => {
    console.error(`Scrape job ${job?.id} failed:`, err.message);
  });
  return { scrapeWorker };
}
