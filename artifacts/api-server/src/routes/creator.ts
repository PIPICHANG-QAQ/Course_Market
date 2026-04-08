import { Router, type IRouter } from "express";
import { eq, sql, and } from "drizzle-orm";
import { db, courses, courseRatings, learningRecords } from "@workspace/db";
import { requireAuth, requireRole } from "../lib/auth";

const router: IRouter = Router();

router.get("/creator/stats", requireAuth, requireRole("admin", "creator"), async (req, res) => {
  const userId = req.user!.userId;

  const myCourses = await db
    .select()
    .from(courses)
    .where(eq(courses.creatorId, userId));

  const courseIds = myCourses.map((c) => c.id);
  const totalCourses = myCourses.length;
  const publishedCourses = myCourses.filter((c) => c.status === "published").length;
  const totalEnrollments = myCourses.reduce((sum, c) => sum + c.enrollCount, 0);
  const avgRating =
    totalCourses > 0
      ? myCourses.reduce((sum, c) => sum + c.rating, 0) / totalCourses
      : 0;

  res.json({
    totalCourses,
    publishedCourses,
    totalEnrollments,
    avgRating: Math.round(avgRating * 10) / 10,
  });
});

router.get("/creator/courses", requireAuth, requireRole("admin", "creator"), async (req, res) => {
  const userId = req.user!.userId;

  const data = await db
    .select()
    .from(courses)
    .where(eq(courses.creatorId, userId))
    .orderBy(courses.createdAt);

  res.json(data);
});

export default router;
