import { Router } from "express";
import { prisma } from "@sanchay/db";
import { UpdateUserSchema } from "@sanchay/validators";
import { requireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { getOrCreateUser } from "../lib/user";

export const usersRouter = Router();

// GET /users/me — current user (created on first sign-in)
usersRouter.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await getOrCreateUser(req);
    res.json({ data: user });
  } catch (err) {
    next(err);
  }
});

// PATCH /users/me
usersRouter.patch("/me", requireAuth, validateBody(UpdateUserSchema), async (req, res, next) => {
  try {
    const user = await getOrCreateUser(req);
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { name: req.body.name },
    });
    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
});

// DELETE /users/me — delete account and all data
usersRouter.delete("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await getOrCreateUser(req);
    await prisma.$transaction([
      prisma.resource.deleteMany({ where: { userId: user.id } }),
      prisma.user.delete({ where: { id: user.id } }),
    ]);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});
