import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const sqlProblemsTable = pgTable("sql_problems", {
  id: serial("id").primaryKey(),
  sqlTopicId: integer("sql_topic_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  difficulty: text("difficulty").notNull().default("Medium"),
  hint: text("hint"),
  solved: boolean("solved").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSqlProblemSchema = createInsertSchema(sqlProblemsTable).omit({ id: true, createdAt: true });
export type InsertSqlProblem = z.infer<typeof insertSqlProblemSchema>;
export type SqlProblem = typeof sqlProblemsTable.$inferSelect;
