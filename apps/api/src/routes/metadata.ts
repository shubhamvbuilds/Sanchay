import { Router } from "express";
import { requireApiKeyOrJwt } from "../middleware/auth";
import { AppError } from "../middleware/error";
import { scrapeMetadata } from "../lib/metadata";

export const metadataRouter = Router();

// GET /metadata?url=
metadataRouter.get("/", requireApiKeyOrJwt, async (req, res, next) => {
  try {
    const { url } = req.query as { url?: string };
    if (!url) throw new AppError(400, "url parameter is required");
    try {
      new URL(url);
    } catch {
      throw new AppError(400, "Invalid URL");
    }
    res.json({ data: await scrapeMetadata(url) });
  } catch (err) {
    next(err);
  }
});
