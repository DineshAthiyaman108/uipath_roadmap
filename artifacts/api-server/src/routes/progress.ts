import { Router, type IRouter } from "express";
import { db, topicsTable, studyLogsTable } from "@workspace/db";
import { gte, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/progress", async (req, res): Promise<void> => {
  const allTopics = await db.select().from(topicsTable);
  const totalTopics = allTopics.length;
  const completedTopics = allTopics.filter((t) => t.completed).length;
  const overallPercent = totalTopics === 0 ? 0 : Math.round((completedTopics / totalTopics) * 100);

  const phases = ["Basic", "Intermediate", "Advanced", "AI Agentic"];
  const phaseBreakdown = phases.map((phase) => {
    const phaseTopics = allTopics.filter((t) => t.phase === phase);
    const phaseCompleted = phaseTopics.filter((t) => t.completed).length;
    const total = phaseTopics.length;
    return {
      phase,
      total,
      completed: phaseCompleted,
      percent: total === 0 ? 0 : Math.round((phaseCompleted / total) * 100),
    };
  });

  const allLogs = await db.select().from(studyLogsTable);
  const totalStudyHours = allLogs.reduce((sum, l) => sum + l.hours, 0);

  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const weeklyLogs = allLogs.filter((l) => new Date(l.date) >= oneWeekAgo);
  const weeklyHours = weeklyLogs.reduce((sum, l) => sum + l.hours, 0);

  const logDates = allLogs.map((l) => l.date).sort();
  let streakDays = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = 0; i < 365; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(today.getDate() - i);
    const dateStr = checkDate.toISOString().split("T")[0];
    if (logDates.includes(dateStr)) {
      streakDays++;
    } else if (i > 0) {
      break;
    }
  }

  res.json({
    totalTopics,
    completedTopics,
    overallPercent,
    phaseBreakdown,
    totalStudyHours: Math.round(totalStudyHours * 10) / 10,
    weeklyHours: Math.round(weeklyHours * 10) / 10,
    streakDays,
  });
});

export default router;
