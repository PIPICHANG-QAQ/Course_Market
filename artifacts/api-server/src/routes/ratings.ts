import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import { db, courseRatings, courses, users } from "@workspace/db";
import { ListRatingsQueryParams, SubmitRatingBody } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/ratings", async (req, res) => {
  const qp = ListRatingsQueryParams.safeParse(req.query);
  if (!qp.success) { res.status(400).json({ error: "Invalid query params" }); return; }
  const params = qp.data;

  const data = await db
    .select()
    .from(courseRatings)
    .where(eq(courseRatings.courseId, params.courseId))
    .orderBy(courseRatings.createdAt);

  res.json(data);
});

router.post("/ratings", requireAuth, async (req, res) => {
  const parsed = SubmitRatingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    return;
  }

  const [existingRating] = await db
    .select()
    .from(courseRatings)
    .where(
      and(
        eq(courseRatings.courseId, parsed.data.courseId),
        eq(courseRatings.userId, req.user!.userId)
      )
    )
    .limit(1);

  if (existingRating) {
    res.status(409).json({ error: "You have already rated this course" });
    return;
  }

  const [user] = await db
    .select({ name: users.name })
    .from(users)
    .where(eq(users.id, req.user!.userId))
    .limit(1);

  const [created] = await db
    .insert(courseRatings)
    .values({
      courseId: parsed.data.courseId,
      userId: req.user!.userId,
      stars: parsed.data.stars,
      comment: parsed.data.comment ?? "",
      authorName: user?.name ?? "Anonymous",
    })
    .returning();

  const [{ avgRating, totalCount }] = await db
    .select({
      avgRating: sql<number>`avg(${courseRatings.stars})::real`,
      totalCount: sql<number>`count(*)::int`,
    })
    .from(courseRatings)
    .where(eq(courseRatings.courseId, parsed.data.courseId));

  await db
    .update(courses)
    .set({ rating: avgRating, ratingCount: totalCount })
    .where(eq(courses.id, parsed.data.courseId));

  res.status(201).json(created);
});

export default router;
