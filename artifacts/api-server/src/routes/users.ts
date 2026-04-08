import { Router, type IRouter } from "express";
import { eq, ilike, and, or, sql, SQL } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db, users } from "@workspace/db";
import {
  ListUsersQueryParams,
  CreateUserBody,
  UpdateUserBody,
} from "@workspace/api-zod";
import { requireAuth, requireRole } from "../lib/auth";

const router: IRouter = Router();

router.get("/users", requireAuth, requireRole("admin"), async (req, res) => {
  const qp = ListUsersQueryParams.safeParse(req.query);
  if (!qp.success) { res.status(400).json({ error: "Invalid query params" }); return; }
  const params = qp.data;
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const offset = (page - 1) * limit;

  const conditions: SQL[] = [];
  if (params.search) {
    conditions.push(
      or(
        ilike(users.name, `%${params.search}%`),
        ilike(users.email, `%${params.search}%`)
      )!
    );
  }
  if (params.role) conditions.push(eq(users.role, params.role));
  if (params.status) conditions.push(eq(users.status, params.status));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [data, [{ count }]] = await Promise.all([
    db
      .select()
      .from(users)
      .where(where)
      .limit(limit)
      .offset(offset)
      .orderBy(users.createdAt),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(where),
  ]);

  const safe = data.map(({ passwordHash: _, ...u }) => u);
  res.json({ data: safe, total: count, page, limit });
});

router.post("/users", requireAuth, requireRole("admin"), async (req, res) => {
  const parsed = CreateUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    return;
  }

  const { password, ...rest } = parsed.data;
  const passwordHash = await bcrypt.hash(password, 10);

  const [created] = await db
    .insert(users)
    .values({
      ...rest,
      passwordHash,
      avatarInitials: rest.avatarInitials ?? rest.name.slice(0, 2),
    })
    .returning();

  const { passwordHash: _, ...userData } = created;
  res.status(201).json(userData);
});

router.get("/users/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const [user] = await db.select().from(users).where(eq(users.id, req.params.id)).limit(1);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  const { passwordHash: _, ...userData } = user;
  res.json(userData);
});

router.put("/users/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const parsed = UpdateUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const [updated] = await db
    .update(users)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(users.id, req.params.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const { passwordHash: _, ...userData } = updated;
  res.json(userData);
});

router.delete("/users/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const [deleted] = await db.delete(users).where(eq(users.id, req.params.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.status(204).send();
});

export default router;
