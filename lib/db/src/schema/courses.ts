import { pgTable, uuid, text, varchar, integer, real, boolean, timestamp, jsonb, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { users } from "./users";

export const courses = pgTable("courses", {
  id: uuid("id").defaultRandom().primaryKey(),
  creatorId: uuid("creator_id").references(() => users.id),
  title: varchar("title", { length: 500 }).notNull(),
  instructor: varchar("instructor", { length: 100 }).notNull(),
  instructorTitle: varchar("instructor_title", { length: 255 }).notNull().default(""),
  instructorBio: text("instructor_bio").notNull().default(""),
  subject: varchar("subject", { length: 100 }).notNull(),
  gradeLevel: varchar("grade_level", { length: 50 }).notNull(),
  courseType: varchar("course_type", { length: 50 }).notNull(),
  level: varchar("level", { length: 20 }).notNull().default("beginner"),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  description: text("description").notNull().default(""),
  whatYouLearn: jsonb("what_you_learn").$type<string[]>().notNull().default([]),
  requirements: jsonb("requirements").$type<string[]>().notNull().default([]),
  targetAudience: jsonb("target_audience").$type<string[]>().notNull().default([]),
  duration: varchar("duration", { length: 50 }).notNull().default(""),
  lessonCount: integer("lesson_count").notNull().default(0),
  enrollCount: integer("enroll_count").notNull().default(0),
  rating: real("rating").notNull().default(0),
  ratingCount: integer("rating_count").notNull().default(0),
  coverGradient: varchar("cover_gradient", { length: 255 }).notNull().default(""),
  isFeatured: boolean("is_featured").notNull().default(false),
  isRecommended: boolean("is_recommended").notNull().default(false),
  status: varchar("status", { length: 20 }).notNull().default("draft"),
  relatedCourseIds: jsonb("related_course_ids").$type<string[]>().notNull().default([]),
  requiredLectureIds: jsonb("required_lecture_ids").$type<string[]>().default(null),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index("courses_subject_idx").on(table.subject),
  index("courses_status_idx").on(table.status),
  index("courses_grade_level_idx").on(table.gradeLevel),
]);

export const coursesRelations = relations(courses, ({ many, one }) => ({
  sections: many(courseSections),
  attachments: many(courseAttachments),
  certificate: one(courseCertificates),
}));

export const courseSections = pgTable("course_sections", {
  id: uuid("id").defaultRandom().primaryKey(),
  courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 500 }).notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const courseSectionsRelations = relations(courseSections, ({ one, many }) => ({
  course: one(courses, { fields: [courseSections.courseId], references: [courses.id] }),
  lectures: many(courseLectures),
}));

export const courseLectures = pgTable("course_lectures", {
  id: uuid("id").defaultRandom().primaryKey(),
  sectionId: uuid("section_id").notNull().references(() => courseSections.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 500 }).notNull(),
  type: varchar("type", { length: 20 }).notNull().default("video"),
  duration: varchar("duration", { length: 50 }).notNull().default(""),
  isFree: boolean("is_free").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  videoFilename: varchar("video_filename", { length: 500 }),
  videoSize: varchar("video_size", { length: 50 }),
  description: text("description"),
});

export const courseLecturesRelations = relations(courseLectures, ({ one, many }) => ({
  section: one(courseSections, { fields: [courseLectures.sectionId], references: [courseSections.id] }),
  materials: many(courseMaterials),
}));

export const courseMaterials = pgTable("course_materials", {
  id: uuid("id").defaultRandom().primaryKey(),
  lectureId: uuid("lecture_id").notNull().references(() => courseLectures.id, { onDelete: "cascade" }),
  filename: varchar("filename", { length: 500 }).notNull(),
  size: varchar("size", { length: 50 }).notNull().default(""),
  type: varchar("type", { length: 50 }).notNull().default(""),
});

export const courseMaterialsRelations = relations(courseMaterials, ({ one }) => ({
  lecture: one(courseLectures, { fields: [courseMaterials.lectureId], references: [courseLectures.id] }),
}));

export const courseAttachments = pgTable("course_attachments", {
  id: uuid("id").defaultRandom().primaryKey(),
  courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 500 }).notNull(),
  description: text("description").notNull().default(""),
  category: varchar("category", { length: 50 }).notNull(),
  filename: varchar("filename", { length: 500 }).notNull(),
  size: varchar("size", { length: 50 }).notNull().default(""),
  requiresEnrollment: boolean("requires_enrollment").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const courseAttachmentsRelations = relations(courseAttachments, ({ one }) => ({
  course: one(courses, { fields: [courseAttachments.courseId], references: [courses.id] }),
}));

export const courseCertificates = pgTable("course_certificates", {
  id: uuid("id").defaultRandom().primaryKey(),
  courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }).unique(),
  enabled: boolean("enabled").notNull().default(false),
  mode: varchar("mode", { length: 20 }),
  title: varchar("title", { length: 500 }).notNull().default(""),
  description: text("description").notNull().default(""),
  issuer: varchar("issuer", { length: 255 }),
  sealText: varchar("seal_text", { length: 255 }),
  customFilename: varchar("custom_filename", { length: 500 }),
  customFileSize: varchar("custom_file_size", { length: 50 }),
  customFileType: varchar("custom_file_type", { length: 20 }),
});

export const courseCertificatesRelations = relations(courseCertificates, ({ one }) => ({
  course: one(courses, { fields: [courseCertificates.courseId], references: [courses.id] }),
}));

export const insertCourseSchema = createInsertSchema(courses).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Course = typeof courses.$inferSelect;

export const insertCourseSectionSchema = createInsertSchema(courseSections).omit({ id: true });
export type InsertCourseSection = z.infer<typeof insertCourseSectionSchema>;
export type CourseSection = typeof courseSections.$inferSelect;

export const insertCourseLectureSchema = createInsertSchema(courseLectures).omit({ id: true });
export type InsertCourseLecture = z.infer<typeof insertCourseLectureSchema>;
export type CourseLecture = typeof courseLectures.$inferSelect;

export const insertCourseMaterialSchema = createInsertSchema(courseMaterials).omit({ id: true });
export type InsertCourseMaterial = z.infer<typeof insertCourseMaterialSchema>;
export type CourseMaterial = typeof courseMaterials.$inferSelect;

export const insertCourseAttachmentSchema = createInsertSchema(courseAttachments).omit({ id: true });
export type InsertCourseAttachment = z.infer<typeof insertCourseAttachmentSchema>;
export type CourseAttachment = typeof courseAttachments.$inferSelect;

export const insertCourseCertificateSchema = createInsertSchema(courseCertificates).omit({ id: true });
export type InsertCourseCertificate = z.infer<typeof insertCourseCertificateSchema>;
export type CourseCertificate = typeof courseCertificates.$inferSelect;
