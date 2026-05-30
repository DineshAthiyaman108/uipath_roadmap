import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const practiceProjectsTable = pgTable("practice_projects", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  objectives: text("objectives").notNull().default(""),
  projectType: text("project_type").notNull(),
  phase: text("phase").notNull(),
  topicId: integer("topic_id"),
  completed: boolean("completed").notNull().default(false),
  orderIndex: integer("order_index").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPracticeProjectSchema = createInsertSchema(practiceProjectsTable).omit({ id: true, createdAt: true });
export type InsertPracticeProject = z.infer<typeof insertPracticeProjectSchema>;
export type PracticeProject = typeof practiceProjectsTable.$inferSelect;
