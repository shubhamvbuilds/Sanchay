import { Router } from "express";
import { prisma, type Prisma } from "@sanchay/db";
import {
  CreateResourceSchema,
  UpdateResourceSchema,
  ListResourcesSchema,
} from "@sanchay/validators";
import { requireApiKeyOrJwt } from "../middleware/auth";
import { validateBody, validateQuery } from "../middleware/validate";
import { AppError } from "../middleware/error";
import { scheduleScrape, detectResourceType } from "../lib/queue";
import { getOrCreateUser } from "../lib/user";
import type { PaginatedResponse } from "@sanchay/types";

export const resourcesRouter = Router();

async function findOrCreateUnsorted(userId: string): Promise<string> {
  const unsorted = await prisma.collection.findFirst({ where: { userId, name: "Unsorted" } });
  if (unsorted) return unsorted.id;
  const count = await prisma.collection.count({ where: { userId } });
  const created = await prisma.collection.create({
    data: { userId, name: "Unsorted", emoji: "📥", position: count },
  });
  return created.id;
}

function normalizeTags(tags: string[] | undefined): string[] {
  if (!tags) return [];
  const seen = new Set<string>();
  for (const raw of tags) {
    const t = raw.trim().replace(/^#/, "").toLowerCase();
    if (t) seen.add(t.slice(0, 40));
  }
  return [...seen].slice(0, 20);
}

// POST /resources
resourcesRouter.post(
  "/",
  requireApiKeyOrJwt,
  validateBody(CreateResourceSchema),
  async (req, res, next) => {
    try {
      const user = await getOrCreateUser(req);
      const { url, collectionId, notes, tags } = req.body;

      let parsed: URL;
      try {
        parsed = new URL(url);
      } catch {
        throw new AppError(400, "Invalid URL");
      }
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        throw new AppError(400, "Only http(s) links can be saved");
      }

      // Same link saved before: surface it instead of creating a duplicate.
      const duplicate = await prisma.resource.findFirst({
        where: { userId: user.id, url: parsed.href },
      });
      if (duplicate) {
        res.status(200).json({ data: duplicate, duplicate: true });
        return;
      }

      const resolvedCollectionId = collectionId || (await findOrCreateUnsorted(user.id));
      const collection = await prisma.collection.findFirst({
        where: { id: resolvedCollectionId, userId: user.id },
      });
      if (!collection) throw new AppError(404, "Collection not found");

      const resource = await prisma.resource.create({
        data: {
          userId: user.id,
          collectionId: resolvedCollectionId,
          url: parsed.href,
          title: parsed.hostname.replace(/^www\./, ""), // placeholder until the scraper runs
          type: detectResourceType(parsed.href),
          notes: notes?.trim() || null,
          tags: normalizeTags(tags),
        },
      });

      await scheduleScrape({ resourceId: resource.id, url: parsed.href });

      res.status(201).json({ data: resource });
    } catch (err) {
      next(err);
    }
  },
);

// GET /resources
resourcesRouter.get(
  "/",
  requireApiKeyOrJwt,
  validateQuery(ListResourcesSchema),
  async (req, res, next) => {
    try {
      const user = await getOrCreateUser(req);
      const { q, collection, type, tag, page, pageSize, sort } = req.query as unknown as {
        q?: string;
        collection?: string;
        type?: string;
        tag?: string;
        page: number;
        pageSize: number;
        sort?: "newest" | "oldest" | "title";
      };

      const pageNum = Number(page) || 1;
      const pageSizeNum = Number(pageSize) || 24;

      const where: Prisma.ResourceWhereInput = { userId: user.id };
      if (collection) where.collectionId = collection;
      if (type) where.type = type;
      if (tag) where.tags = { has: tag };

      const query = q?.trim();
      if (query) {
        const terms = query.split(/\s+/).slice(0, 6);
        where.AND = terms.map((term) => ({
          OR: [
            { title: { contains: term, mode: "insensitive" } },
            { url: { contains: term, mode: "insensitive" } },
            { notes: { contains: term, mode: "insensitive" } },
            { description: { contains: term, mode: "insensitive" } },
            { tags: { has: term.replace(/^#/, "").toLowerCase() } },
          ],
        }));
      }

      const orderBy: Prisma.ResourceOrderByWithRelationInput =
        sort === "oldest"
          ? { savedAt: "asc" }
          : sort === "title"
            ? { title: "asc" }
            : { savedAt: "desc" };

      const [resources, total] = await Promise.all([
        prisma.resource.findMany({
          where,
          orderBy,
          skip: (pageNum - 1) * pageSizeNum,
          take: pageSizeNum,
        }),
        prisma.resource.count({ where }),
      ]);

      const response: PaginatedResponse<(typeof resources)[0]> = {
        data: resources,
        total,
        page: pageNum,
        pageSize: pageSizeNum,
        totalPages: Math.max(1, Math.ceil(total / pageSizeNum)),
      };

      res.json(response);
    } catch (err) {
      next(err);
    }
  },
);

// GET /resources/facets — counts for filter chips (scoped to a collection when given)
resourcesRouter.get("/facets", requireApiKeyOrJwt, async (req, res, next) => {
  try {
    const user = await getOrCreateUser(req);
    const collection =
      typeof req.query["collection"] === "string" ? req.query["collection"] : undefined;
    const where: Prisma.ResourceWhereInput = { userId: user.id };
    if (collection) where.collectionId = collection;

    const [byType, total, tagRows] = await Promise.all([
      prisma.resource.groupBy({ by: ["type"], where, _count: { _all: true } }),
      prisma.resource.count({ where }),
      prisma.resource.findMany({ where, select: { tags: true } }),
    ]);

    const tagCounts = new Map<string, number>();
    for (const row of tagRows)
      for (const t of row.tags) tagCounts.set(t, (tagCounts.get(t) ?? 0) + 1);

    res.json({
      data: {
        total,
        types: Object.fromEntries(byType.map((t) => [t.type, t._count._all])),
        tags: [...tagCounts.entries()]
          .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
          .slice(0, 30)
          .map(([name, count]) => ({ name, count })),
      },
    });
  } catch (err) {
    next(err);
  }
});

async function findOwned(req: Parameters<typeof getOrCreateUser>[0]) {
  const user = await getOrCreateUser(req);
  const resource = await prisma.resource.findFirst({
    where: { id: req.params["id"] as string, userId: user.id },
  });
  if (!resource) throw new AppError(404, "Resource not found");
  return { user, resource };
}

// GET /resources/:id
resourcesRouter.get("/:id", requireApiKeyOrJwt, async (req, res, next) => {
  try {
    const { resource } = await findOwned(req);
    res.json({ data: resource });
  } catch (err) {
    next(err);
  }
});

// PATCH /resources/:id
resourcesRouter.patch(
  "/:id",
  requireApiKeyOrJwt,
  validateBody(UpdateResourceSchema),
  async (req, res, next) => {
    try {
      const { user, resource } = await findOwned(req);

      if (req.body.collectionId) {
        const col = await prisma.collection.findFirst({
          where: { id: req.body.collectionId, userId: user.id },
        });
        if (!col) throw new AppError(404, "Collection not found");
      }

      const data = { ...req.body };
      if (data.tags) data.tags = normalizeTags(data.tags);
      if (typeof data.notes === "string") data.notes = data.notes.trim() || null;
      if (typeof data.title === "string" && !data.title.trim()) delete data.title;

      const updated = await prisma.resource.update({ where: { id: resource.id }, data });
      res.json({ data: updated });
    } catch (err) {
      next(err);
    }
  },
);

// POST /resources/:id/refresh — re-fetch title, description and preview image
resourcesRouter.post("/:id/refresh", requireApiKeyOrJwt, async (req, res, next) => {
  try {
    const { resource } = await findOwned(req);
    await scheduleScrape({ resourceId: resource.id, url: resource.url });
    res.status(202).json({ data: resource });
  } catch (err) {
    next(err);
  }
});

// DELETE /resources/:id
resourcesRouter.delete("/:id", requireApiKeyOrJwt, async (req, res, next) => {
  try {
    const { resource } = await findOwned(req);
    await prisma.resource.delete({ where: { id: resource.id } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});
