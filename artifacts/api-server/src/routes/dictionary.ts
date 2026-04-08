import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, dictGroups, dictItems } from "@workspace/db";
import {
  CreateDictGroupBody,
  UpdateDictGroupBody,
  CreateDictItemBody,
  UpdateDictItemBody,
} from "@workspace/api-zod";
import { requireAuth, requireRole } from "../lib/auth";

const router: IRouter = Router();

router.get("/dicts", requireAuth, async (_req, res) => {
  const groups = await db.query.dictGroups.findMany({
    with: { items: { orderBy: (i, { asc }) => [asc(i.sortOrder)] } },
    orderBy: (g, { asc }) => [asc(g.sortOrder)],
  });
  res.json(groups);
});

router.post("/dicts/groups", requireAuth, requireRole("admin"), async (req, res) => {
  const parsed = CreateDictGroupBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    return;
  }

  const [created] = await db.insert(dictGroups).values(parsed.data).returning();
  res.status(201).json({ ...created, items: [] });
});

router.put("/dicts/groups/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const parsed = UpdateDictGroupBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const [updated] = await db
    .update(dictGroups)
    .set(parsed.data)
    .where(eq(dictGroups.id, req.params.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Dict group not found" });
    return;
  }

  const items = await db.select().from(dictItems).where(eq(dictItems.groupId, updated.id));
  res.json({ ...updated, items });
});

router.post("/dicts/items", requireAuth, requireRole("admin"), async (req, res) => {
  const parsed = CreateDictItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    return;
  }

  const [created] = await db.insert(dictItems).values(parsed.data).returning();
  res.status(201).json(created);
});

router.put("/dicts/items/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const parsed = UpdateDictItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const [updated] = await db
    .update(dictItems)
    .set(parsed.data)
    .where(eq(dictItems.id, req.params.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Dict item not found" });
    return;
  }

  res.json(updated);
});

router.delete("/dicts/groups/:id", requireAuth, requireRole("admin"), async (req, res) => {
  await db.delete(dictItems).where(eq(dictItems.groupId, req.params.id));
  const [deleted] = await db.delete(dictGroups).where(eq(dictGroups.id, req.params.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Dict group not found" });
    return;
  }
  res.status(204).send();
});

router.delete("/dicts/items/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const [deleted] = await db.delete(dictItems).where(eq(dictItems.id, req.params.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Dict item not found" });
    return;
  }
  res.status(204).send();
});

export default router;
