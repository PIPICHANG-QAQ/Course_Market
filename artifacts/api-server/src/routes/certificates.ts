import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import {
  db,
  learningRecords,
  courseCertificates,
  courses,
  users,
} from "@workspace/db";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/certificates/:courseId", requireAuth, async (req, res) => {
  const { courseId } = req.params;

  const [record] = await db
    .select()
    .from(learningRecords)
    .where(
      and(
        eq(learningRecords.userId, req.user!.userId),
        eq(learningRecords.courseId, courseId),
        eq(learningRecords.isCompleted, true)
      )
    )
    .limit(1);

  if (!record) {
    res.status(404).json({ error: "Course not completed" });
    return;
  }

  const [cert] = await db
    .select()
    .from(courseCertificates)
    .where(eq(courseCertificates.courseId, courseId))
    .limit(1);

  if (!cert || !cert.enabled) {
    res.status(404).json({ error: "No certificate available for this course" });
    return;
  }

  const [course] = await db.select({ title: courses.title }).from(courses).where(eq(courses.id, courseId)).limit(1);
  const [user] = await db.select({ name: users.name }).from(users).where(eq(users.id, req.user!.userId)).limit(1);

  res.json({
    courseId,
    courseTitle: course?.title ?? "",
    userName: user?.name ?? "",
    completedAt: record.updatedAt.toISOString(),
    certificate: cert,
  });
});

export default router;
