import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, sqlTopicsTable, sqlProblemsTable, sqlNotesTable } from "@workspace/db";
import {
  UpdateSqlProblemParams,
  UpdateSqlProblemBody,
  UpdateSqlProblemResponse,
  UpdateSqlTopicParams,
  UpdateSqlTopicBody,
  GetSqlNoteParams,
  GetSqlNoteResponse,
  UpsertSqlNoteParams,
  UpsertSqlNoteBody,
  UpsertSqlNoteResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/sql-topics", async (_req, res): Promise<void> => {
  const topics = await db.select().from(sqlTopicsTable).orderBy(sqlTopicsTable.orderIndex);
  const problems = await db.select().from(sqlProblemsTable).orderBy(sqlProblemsTable.id);

  const topicsWithProblems = topics.map((topic) => ({
    ...topic,
    problems: problems.filter((p) => p.sqlTopicId === topic.id),
  }));

  res.json(topicsWithProblems);
});

router.patch("/sql-topics/:id", async (req, res): Promise<void> => {
  const params = UpdateSqlTopicParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateSqlTopicBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [topic] = await db
    .update(sqlTopicsTable)
    .set(parsed.data)
    .where(eq(sqlTopicsTable.id, params.data.id))
    .returning();
  if (!topic) {
    res.status(404).json({ error: "SQL topic not found" });
    return;
  }
  const problems = await db
    .select()
    .from(sqlProblemsTable)
    .where(eq(sqlProblemsTable.sqlTopicId, topic.id));
  res.json({ ...topic, problems });
});

router.get("/sql-notes/:sqlTopicId", async (req, res): Promise<void> => {
  const params = GetSqlNoteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [note] = await db
    .select()
    .from(sqlNotesTable)
    .where(eq(sqlNotesTable.sqlTopicId, params.data.sqlTopicId));
  if (!note) {
    res.status(404).json({ error: "Note not found" });
    return;
  }
  res.json(GetSqlNoteResponse.parse(note));
});

router.put("/sql-notes/:sqlTopicId", async (req, res): Promise<void> => {
  const params = UpsertSqlNoteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpsertSqlNoteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db
    .select()
    .from(sqlNotesTable)
    .where(eq(sqlNotesTable.sqlTopicId, params.data.sqlTopicId));

  let note;
  if (existing.length > 0) {
    [note] = await db
      .update(sqlNotesTable)
      .set({ content: parsed.data.content })
      .where(eq(sqlNotesTable.sqlTopicId, params.data.sqlTopicId))
      .returning();
  } else {
    [note] = await db
      .insert(sqlNotesTable)
      .values({ sqlTopicId: params.data.sqlTopicId, content: parsed.data.content })
      .returning();
  }

  res.json(UpsertSqlNoteResponse.parse(note));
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

router.get("/sql-progress", async (_req, res): Promise<void> => {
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
