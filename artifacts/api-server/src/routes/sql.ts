import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, sqlTopicsTable, sqlProblemsTable } from "@workspace/db";
import {
  UpdateSqlProblemParams,
  UpdateSqlProblemBody,
  UpdateSqlProblemResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/sql-topics", async (req, res): Promise<void> => {
  const topics = await db.select().from(sqlTopicsTable).orderBy(sqlTopicsTable.orderIndex);
  const problems = await db.select().from(sqlProblemsTable).orderBy(sqlProblemsTable.id);

  const topicsWithProblems = topics.map((topic) => ({
    ...topic,
    problems: problems.filter((p) => p.sqlTopicId === topic.id),
  }));

  res.json(topicsWithProblems);
});

router.patch("/sql-problems/:id", async (req, res): Promise<void> => {
  const params = UpdateSqlProblemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateSqlProblemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [problem] = await db
    .update(sqlProblemsTable)
    .set(parsed.data)
    .where(eq(sqlProblemsTable.id, params.data.id))
    .returning();
  if (!problem) {
    res.status(404).json({ error: "Problem not found" });
    return;
  }
  res.json(UpdateSqlProblemResponse.parse(problem));
});

router.get("/sql-progress", async (req, res): Promise<void> => {
  const topics = await db.select().from(sqlTopicsTable);
  const problems = await db.select().from(sqlProblemsTable);

  const levels = ["Basic", "Intermediate", "Advanced"];
  const byLevel = levels.map((level) => {
    const levelTopicIds = topics.filter((t) => t.level === level).map((t) => t.id);
    const levelProblems = problems.filter((p) => levelTopicIds.includes(p.sqlTopicId));
    const total = levelProblems.length;
    const solved = levelProblems.filter((p) => p.solved).length;
    return {
      level,
      total,
      solved,
      percent: total === 0 ? 0 : Math.round((solved / total) * 100),
    };
  });

  const totalProblems = problems.length;
  const solvedProblems = problems.filter((p) => p.solved).length;

  res.json({
    totalProblems,
    solvedProblems,
    percent: totalProblems === 0 ? 0 : Math.round((solvedProblems / totalProblems) * 100),
    byLevel,
  });
});

export default router;
