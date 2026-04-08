import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, homepageConfig } from "@workspace/db";
import { UpdateHomepageConfigBody } from "@workspace/api-zod";
import { requireAuth, requireRole } from "../lib/auth";

const DEFAULT_HERO = { title: "", subtitle: "", searchPlaceholder: "" };
const DEFAULT_STATS = { courses: 0, teachers: 0, hours: 0, certificates: 0 };

const router: IRouter = Router();

router.get("/homepage-config", requireAuth, requireRole("admin"), async (_req, res) => {
  const [config] = await db
    .select()
    .from(homepageConfig)
    .where(eq(homepageConfig.key, "singleton"))
    .limit(1);

  if (!config) {
    res.status(404).json({ error: "Homepage config not found" });
    return;
  }

  res.json(config);
});

router.put("/homepage-config", requireAuth, requireRole("admin"), async (req, res) => {
  const parsed = UpdateHomepageConfigBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const [existing] = await db
    .select()
    .from(homepageConfig)
    .where(eq(homepageConfig.key, "singleton"))
    .limit(1);

  if (existing) {
    const [updated] = await db
      .update(homepageConfig)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(homepageConfig.id, existing.id))
      .returning();
    res.json(updated);
  } else {
    const [created] = await db
      .insert(homepageConfig)
      .values({
        hero: parsed.data.hero ?? DEFAULT_HERO,
        stats: parsed.data.stats ?? DEFAULT_STATS,
        featuredCourseIds: parsed.data.featuredCourseIds ?? [],
        sectionLayout: parsed.data.sectionLayout ?? {},
      })
      .returning();
    res.json(created);
  }
});

export default router;
