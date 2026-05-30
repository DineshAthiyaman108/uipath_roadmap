import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const sqlTopicsTable = pgTable("sql_topics", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  level: text("level").notNull(),
  orderIndex: integer("order_index").notNull().default(0),
  learned: boolean("learned").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSqlTopicSchema = createInsertSchema(sqlTopicsTable).omit({ id: true, createdAt: true });
export type InsertSqlTopic = z.infer<typeof insertSqlTopicSchema>;
export type SqlTopic = typeof sqlTopicsTable.$inferSelect;
