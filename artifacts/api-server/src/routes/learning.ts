import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import { db, learningRecords, courses } from "@workspace/db";
import {
  EnrollCourseBody,
  UpdateProgressBody,
  ToggleFavoriteBody,
} from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.post("/learning/enroll", requireAuth, async (req, res) => {
  const parsed = EnrollCourseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const existing = await db
    .select()
    .from(learningRecords)
    .where(
      and(
        eq(learningRecords.userId, req.user!.userId),
        eq(learningRecords.courseId, parsed.data.courseId)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    res.json(existing[0]);
    return;
  }

  await db
    .update(courses)
    .set({ enrollCount: sql`${courses.enrollCount} + 1` })
    .where(eq(courses.id, parsed.data.courseId));

  const [record] = await db
    .insert(learningRecords)
    .values({
      userId: req.user!.userId,
      courseId: parsed.data.courseId,
    })
    .returning();

  res.status(201).json(record);
});

router.get("/learning/records", requireAuth, async (req, res) => {
  const records = await db
    .select()
    .from(learningRecords)
    .where(eq(learningRecords.userId, req.user!.userId))
    .orderBy(learningRecords.updatedAt);

  res.json(records);
});

router.put("/learning/progress", requireAuth, async (req, res) => {
  const parsed = UpdateProgressBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { courseId, lectureId, progress } = parsed.data;

  const [existing] = await db
    .select()
    .from(learningRecords)
    .where(
      and(
        eq(learningRecords.userId, req.user!.userId),
        eq(learningRecords.courseId, courseId)
      )
    )
    .limit(1);

  if (!existing) {
    res.status(404).json({ error: "Enrollment not found" });
    return;
  }

  const completedIds = new Set(existing.completedLectureIds);
  completedIds.add(lectureId);

  const [updated] = await db
    .update(learningRecords)
    .set({
      progress: Math.min(progress, 100),
      completedLectureIds: Array.from(completedIds),
      isCompleted: progress >= 100,
      updatedAt: new Date(),
    })
    .where(eq(learningRecords.id, existing.id))
    .returning();

  res.json(updated);
});

router.patch("/learning/favorite", requireAuth, async (req, res) => {
  const parsed = ToggleFavoriteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const [existing] = await db
    .select()
    .from(learningRecords)
    .where(
      and(
        eq(learningRecords.userId, req.user!.userId),
        eq(learningRecords.courseId, parsed.data.courseId)
      )
    )
    .limit(1);

  if (!existing) {
    res.status(404).json({ error: "Enrollment not found" });
    return;
  }

  const [updated] = await db
    .update(learningRecords)
    .set({ isFavorited: !existing.isFavorited, updatedAt: new Date() })
    .where(eq(learningRecords.id, existing.id))
    .returning();

  res.json(updated);
});

export default router;
