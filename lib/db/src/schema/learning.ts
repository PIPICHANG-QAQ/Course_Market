import { pgTable, uuid, text, varchar, integer, boolean, timestamp, jsonb, uniqueIndex, check } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { users } from "./users";
import { courses } from "./courses";

export const learningRecords = pgTable("learning_records", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  progress: integer("progress").notNull().default(0),
  isCompleted: boolean("is_completed").notNull().default(false),
  isFavorited: boolean("is_favorited").notNull().default(false),
  completedLectureIds: jsonb("completed_lecture_ids").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  uniqueIndex("learning_records_user_course_idx").on(table.userId, table.courseId),
  check("learning_records_progress_check", sql`${table.progress} >= 0 AND ${table.progress} <= 100`),
]);

export const learningRecordsRelations = relations(learningRecords, ({ one }) => ({
  user: one(users, { fields: [learningRecords.userId], references: [users.id] }),
  course: one(courses, { fields: [learningRecords.courseId], references: [courses.id] }),
}));

export const courseRatings = pgTable("course_ratings", {
  id: uuid("id").defaultRandom().primaryKey(),
  courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  stars: integer("stars").notNull(),
  comment: text("comment").notNull().default(""),
  authorName: varchar("author_name", { length: 100 }).notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  uniqueIndex("course_ratings_course_user_idx").on(table.courseId, table.userId),
  check("course_ratings_stars_check", sql`${table.stars} >= 1 AND ${table.stars} <= 5`),
]);

export const courseRatingsRelations = relations(courseRatings, ({ one }) => ({
  course: one(courses, { fields: [courseRatings.courseId], references: [courses.id] }),
  user: one(users, { fields: [courseRatings.userId], references: [users.id] }),
}));

export const insertLearningRecordSchema = createInsertSchema(learningRecords).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertLearningRecord = z.infer<typeof insertLearningRecordSchema>;
export type LearningRecord = typeof learningRecords.$inferSelect;

export const insertCourseRatingSchema = createInsertSchema(courseRatings).omit({ id: true, createdAt: true });
export type InsertCourseRating = z.infer<typeof insertCourseRatingSchema>;
export type CourseRating = typeof courseRatings.$inferSelect;
