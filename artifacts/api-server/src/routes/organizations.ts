import { Router, type IRouter } from "express";
import { eq, ilike, and, or, sql, SQL } from "drizzle-orm";
import { db, organizations } from "@workspace/db";
import {
  ListOrganizationsQueryParams,
  CreateOrganizationBody,
  UpdateOrganizationBody,
} from "@workspace/api-zod";
import { requireAuth, requireRole } from "../lib/auth";

const router: IRouter = Router();

router.get("/organizations", requireAuth, requireRole("admin"), async (req, res) => {
  const qp = ListOrganizationsQueryParams.safeParse(req.query);
  if (!qp.success) { res.status(400).json({ error: "Invalid query params" }); return; }
  const params = qp.data;
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const offset = (page - 1) * limit;

  const conditions: SQL[] = [];
  if (params.search) {
    conditions.push(
      or(
        ilike(organizations.name, `%${params.search}%`),
        ilike(organizations.contactName, `%${params.search}%`)
      )!
    );
  }
  if (params.status) conditions.push(eq(organizations.status, params.status));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [data, [{ count }]] = await Promise.all([
    db.select().from(organizations).where(where).limit(limit).offset(offset).orderBy(organizations.createdAt),
    db.select({ count: sql<number>`count(*)::int` }).from(organizations).where(where),
  ]);

  res.json({ data, total: count, page, limit });
});

router.post("/organizations", requireAuth, requireRole("admin"), async (req, res) => {
  const parsed = CreateOrganizationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    return;
  }

  const [created] = await db.insert(organizations).values(parsed.data).returning();
  res.status(201).json(created);
});

router.get("/organizations/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const [org] = await db.select().from(organizations).where(eq(organizations.id, req.params.id)).limit(1);
  if (!org) {
    res.status(404).json({ error: "Organization not found" });
    return;
  }
  res.json(org);
});

router.put("/organizations/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const parsed = UpdateOrganizationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const [updated] = await db
    .update(organizations)
    .set(parsed.data)
    .where(eq(organizations.id, req.params.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Organization not found" });
    return;
  }

  res.json(updated);
});

router.delete("/organizations/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const [deleted] = await db.delete(organizations).where(eq(organizations.id, req.params.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Organization not found" });
    return;
  }
  res.status(204).send();
});

export default router;
