import { pgTable, uuid, text, varchar, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { organizations } from "./organizations";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: varchar("role", { length: 20 }).notNull().default("teacher"),
  avatarInitials: varchar("avatar_initials", { length: 10 }).notNull().default(""),
  subject: varchar("subject", { length: 100 }).notNull().default(""),
  gradeLevel: varchar("grade_level", { length: 50 }).notNull().default(""),
  school: varchar("school", { length: 255 }).notNull().default(""),
  orgId: uuid("org_id").references(() => organizations.id),
  status: varchar("status", { length: 20 }).notNull().default("active"),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  coursesCompleted: integer("courses_completed").notNull().default(0),
  learningHours: integer("learning_hours").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ one }) => ({
  organization: one(organizations, {
    fields: [users.orgId],
    references: [organizations.id],
  }),
}));

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
