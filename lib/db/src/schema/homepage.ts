import { pgTable, uuid, varchar, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export type HomepageHero = {
  title: string;
  subtitle: string;
  searchPlaceholder: string;
};

export type HomepageStats = {
  courses: number;
  teachers: number;
  hours: number;
  certificates: number;
};

export const homepageConfig = pgTable("homepage_config", {
  id: uuid("id").defaultRandom().primaryKey(),
  key: varchar("key", { length: 50 }).notNull().unique().default("singleton"),
  hero: jsonb("hero").$type<HomepageHero>().notNull(),
  stats: jsonb("stats").$type<HomepageStats>().notNull(),
  featuredCourseIds: jsonb("featured_course_ids").$type<string[]>().notNull().default([]),
  sectionLayout: jsonb("section_layout").$type<Record<string, unknown>>().notNull().default({}),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertHomepageConfigSchema = createInsertSchema(homepageConfig).omit({ id: true, updatedAt: true });
export type InsertHomepageConfig = z.infer<typeof insertHomepageConfigSchema>;
export type HomepageConfig = typeof homepageConfig.$inferSelect;
