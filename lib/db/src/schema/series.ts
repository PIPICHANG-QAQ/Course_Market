import { pgTable, uuid, text, varchar, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const series = pgTable("series", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description").notNull().default(""),
  coverGradient: varchar("cover_gradient", { length: 255 }).notNull().default(""),
  courseCount: integer("course_count").notNull().default(0),
  totalDuration: varchar("total_duration", { length: 50 }).notNull().default(""),
  targetGrade: varchar("target_grade", { length: 100 }).notNull().default(""),
  subject: varchar("subject", { length: 100 }).notNull().default(""),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  courseIds: jsonb("course_ids").$type<string[]>().notNull().default([]),
  objectives: jsonb("objectives").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertSeriesSchema = createInsertSchema(series).omit({ id: true, createdAt: true });
export type InsertSeries = z.infer<typeof insertSeriesSchema>;
export type Series = typeof series.$inferSelect;
