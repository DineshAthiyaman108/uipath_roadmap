import { pgTable, text, serial, timestamp, real, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const studyLogsTable = pgTable("study_logs", {
  id: serial("id").primaryKey(),
  date: date("date").notNull(),
  hours: real("hours").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertStudyLogSchema = createInsertSchema(studyLogsTable).omit({ id: true, createdAt: true });
export type InsertStudyLog = z.infer<typeof insertStudyLogSchema>;
export type StudyLog = typeof studyLogsTable.$inferSelect;
