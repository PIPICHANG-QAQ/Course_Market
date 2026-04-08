import { Router, type IRouter } from "express";
import { eq, inArray } from "drizzle-orm";
import { db, series, courses } from "@workspace/db";
import { CreateSeriesBody } from "@workspace/api-zod";
import { requireAuth, requireRole } from "../lib/auth";

const router: IRouter = Router();

router.get("/series", async (_req, res) => {
  const data = await db.select().from(series).orderBy(series.createdAt);
  res.json(data);
});

router.get("/series/:id", async (req, res) => {
  const [item] = await db.select().from(series).where(eq(series.id, req.params.id)).limit(1);
  if (!item) {
    res.status(404).json({ error: "Series not found" });
    return;
  }

  let seriesCourses: typeof courses.$inferSelect[] = [];
  if (item.courseIds.length > 0) {
    seriesCourses = await db
      .select()
      .from(courses)
      .where(inArray(courses.id, item.courseIds));
  }

  res.json({ ...item, courses: seriesCourses });
});

router.post("/series", requireAuth, requireRole("admin", "creator"), async (req, res) => {
  const parsed = CreateSeriesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    return;
  }

  const [created] = await db.insert(series).values(parsed.data).returning();
  res.status(201).json(created);
});

router.put("/series/:id", requireAuth, requireRole("admin", "creator"), async (req, res) => {
  const parsed = CreateSeriesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const [updated] = await db
    .update(series)
    .set(parsed.data)
    .where(eq(series.id, req.params.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Series not found" });
    return;
  }

  res.json(updated);
});

router.delete("/series/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const [deleted] = await db.delete(series).where(eq(series.id, req.params.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Series not found" });
    return;
  }
  res.status(204).send();
});

export default router;
