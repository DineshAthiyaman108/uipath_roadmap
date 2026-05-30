import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const sqlNotesTable = pgTable("sql_notes", {
  id: serial("id").primaryKey(),
  sqlTopicId: integer("sql_topic_id").notNull().unique(),
  content: text("content").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSqlNoteSchema = createInsertSchema(sqlNotesTable).omit({ id: true, updatedAt: true });
export type InsertSqlNote = z.infer<typeof insertSqlNoteSchema>;
export type SqlNote = typeof sqlNotesTable.$inferSelect;
