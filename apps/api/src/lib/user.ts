import { prisma, type User } from "@sanchay/db";
import type { Request } from "express";
import { AppError } from "../middleware/error";

/**
 * Resolve the authenticated user, creating the account (and its "Unsorted"
 * collection) on first contact. Every route goes through here, so the order
 * in which the client fires requests after sign-in no longer matters.
 */
export async function getOrCreateUser(req: Request): Promise<User> {
  const auth = req.auth;
  if (!auth?.sub) throw new AppError(401, "Unauthorized");

  const existing = await prisma.user.findUnique({ where: { providerId: auth.sub } });
  if (existing) return existing;

  if (!auth.email) throw new AppError(401, "Unauthorized");

  try {
    return await prisma.user.upsert({
      where: { providerId: auth.sub },
      update: {},
      create: {
        providerId: auth.sub,
        email: auth.email,
        name: auth.name ?? null,
        collections: { create: { name: "Unsorted", emoji: "📥", position: 0 } },
      },
    });
  } catch {
    // Concurrent first requests: another one created the user.
    const user = await prisma.user.findUnique({ where: { providerId: auth.sub } });
    if (user) return user;
    throw new AppError(409, "Account exists for this email under a different sign-in");
  }
}
