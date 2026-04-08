import { pgTable, uuid, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const dictGroups = pgTable("dict_groups", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: varchar("code", { length: 100 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  enabled: boolean("enabled").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const dictGroupsRelations = relations(dictGroups, ({ many }) => ({
  items: many(dictItems),
}));

export const dictItems = pgTable("dict_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  groupId: uuid("group_id").notNull().references(() => dictGroups.id, { onDelete: "cascade" }),
  dictCode: varchar("dict_code", { length: 100 }).notNull(),
  dictName: varchar("dict_name", { length: 255 }).notNull(),
  label: varchar("label", { length: 255 }).notNull(),
  value: varchar("value", { length: 255 }).notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  enabled: boolean("enabled").notNull().default(true),
  description: text("description"),
  color: varchar("color", { length: 50 }),
});

export const dictItemsRelations = relations(dictItems, ({ one }) => ({
  group: one(dictGroups, { fields: [dictItems.groupId], references: [dictGroups.id] }),
}));

export const insertDictGroupSchema = createInsertSchema(dictGroups).omit({ id: true, createdAt: true });
export type InsertDictGroup = z.infer<typeof insertDictGroupSchema>;
export type DictGroup = typeof dictGroups.$inferSelect;

export const insertDictItemSchema = createInsertSchema(dictItems).omit({ id: true });
export type InsertDictItem = z.infer<typeof insertDictItemSchema>;
export type DictItem = typeof dictItems.$inferSelect;
