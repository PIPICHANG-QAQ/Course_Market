import { Router, type IRouter } from "express";
import { eq, ilike, and, or, sql, SQL } from "drizzle-orm";
import {
  db,
  courses,
  users,
} from "@workspace/db";
import {
  ListCoursesQueryParams,
  CreateCourseBody,
  UpdateCourseBody,
} from "@workspace/api-zod";
import { requireAuth, requireRole } from "../lib/auth";

const router: IRouter = Router();

router.get("/courses", async (req, res) => {
  const qp = ListCoursesQueryParams.safeParse(req.query);
  if (!qp.success) { res.status(400).json({ error: "Invalid query params" }); return; }
  const params = qp.data;
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const offset = (page - 1) * limit;

  const conditions: SQL[] = [];
  if (params.search) {
    conditions.push(
      or(
        ilike(courses.title, `%${params.search}%`),
        ilike(courses.instructor, `%${params.search}%`)
      )!
    );
  }
  if (params.subject) conditions.push(eq(courses.subject, params.subject));
  if (params.gradeLevel) conditions.push(eq(courses.gradeLevel, params.gradeLevel));
  if (params.courseType) conditions.push(eq(courses.courseType, params.courseType));
  if (params.status) conditions.push(eq(courses.status, params.status));
  if (params.isFeatured !== undefined) conditions.push(eq(courses.isFeatured, params.isFeatured));
  if (params.isRecommended !== undefined) conditions.push(eq(courses.isRecommended, params.isRecommended));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [data, [{ count }]] = await Promise.all([
    db.select().from(courses).where(where).limit(limit).offset(offset).orderBy(courses.createdAt),
    db.select({ count: sql<number>`count(*)::int` }).from(courses).where(where),
  ]);

  res.json({ data, total: count, page, limit });
});

router.get("/courses/:id", async (req, res) => {
  const course = await db.query.courses.findFirst({
    where: eq(courses.id, req.params.id),
    with: {
      sections: {
        orderBy: (s, { asc }) => [asc(s.sortOrder)],
        with: {
          lectures: {
            orderBy: (l, { asc }) => [asc(l.sortOrder)],
            with: { materials: true },
          },
        },
      },
      attachments: { orderBy: (a, { asc }) => [asc(a.sortOrder)] },
      certificate: true,
    },
  });

  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }

  res.json(course);
});

router.post("/courses", requireAuth, requireRole("admin", "creator"), async (req, res) => {
  const parsed = CreateCourseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    return;
  }

  const [user] = await db
    .select({ name: users.name })
    .from(users)
    .where(eq(users.id, req.user!.userId))
    .limit(1);

  const courseData = {
    ...parsed.data,
    instructor: parsed.data.instructor || user?.name || "",
  };

  const [created] = await db.insert(courses).values(courseData).returning();
  res.status(201).json({ ...created, sections: [], attachments: [], certificate: null });
});

router.put("/courses/:id", requireAuth, requireRole("admin", "creator"), async (req, res) => {
  const parsed = UpdateCourseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const [existing] = await db
    .select({ instructor: courses.instructor })
    .from(courses)
    .where(eq(courses.id, req.params.id))
    .limit(1);

  if (!existing) {
    res.status(404).json({ error: "Course not found" });
    return;
  }

  if (req.user!.role === "creator") {
    const [user] = await db
      .select({ name: users.name })
      .from(users)
      .where(eq(users.id, req.user!.userId))
      .limit(1);
    if (existing.instructor !== user?.name) {
      res.status(403).json({ error: "You can only edit your own courses" });
      return;
    }
  }

  const [updated] = await db
    .update(courses)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(courses.id, req.params.id))
    .returning();

  const full = await db.query.courses.findFirst({
    where: eq(courses.id, updated.id),
    with: {
      sections: {
        orderBy: (s, { asc }) => [asc(s.sortOrder)],
        with: { lectures: { orderBy: (l, { asc }) => [asc(l.sortOrder)], with: { materials: true } } },
      },
      attachments: { orderBy: (a, { asc }) => [asc(a.sortOrder)] },
      certificate: true,
    },
  });
  res.json(full);
});

router.delete("/courses/:id", requireAuth, requireRole("admin", "creator"), async (req, res) => {
  const [existing] = await db
    .select({ instructor: courses.instructor })
    .from(courses)
    .where(eq(courses.id, req.params.id))
    .limit(1);

  if (!existing) {
    res.status(404).json({ error: "Course not found" });
    return;
  }

  if (req.user!.role === "creator") {
    const [user] = await db
      .select({ name: users.name })
      .from(users)
      .where(eq(users.id, req.user!.userId))
      .limit(1);
    if (existing.instructor !== user?.name) {
      res.status(403).json({ error: "You can only delete your own courses" });
      return;
    }
  }

  await db.delete(courses).where(eq(courses.id, req.params.id));
  res.status(204).send();
});

export default router;
