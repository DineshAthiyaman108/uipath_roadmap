import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, studyLogsTable } from "@workspace/db";
import {
  ListStudyLogsResponse,
  CreateStudyLogBody,
  UpdateStudyLogParams,
  UpdateStudyLogBody,
  UpdateStudyLogResponse,
  DeleteStudyLogParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/study-logs", async (req, res): Promise<void> => {
  const logs = await db.select().from(studyLogsTable).orderBy(desc(studyLogsTable.date));
  res.json(ListStudyLogsResponse.parse(logs));
});

router.post("/study-logs", async (req, res): Promise<void> => {
  const parsed = CreateStudyLogBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [log] = await db.insert(studyLogsTable).values(parsed.data).returning();
  res.status(201).json(log);
});

router.patch("/study-logs/:id", async (req, res): Promise<void> => {
  const params = UpdateStudyLogParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateStudyLogBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [log] = await db
    .update(studyLogsTable)
    .set(parsed.data)
    .where(eq(studyLogsTable.id, params.data.id))
    .returning();
  if (!log) {
    res.status(404).json({ error: "Study log not found" });
    return;
  }
  res.json(UpdateStudyLogResponse.parse(log));
});

router.delete("/study-logs/:id", async (req, res): Promise<void> => {
  const params = DeleteStudyLogParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [log] = await db
    .delete(studyLogsTable)
    .where(eq(studyLogsTable.id, params.data.id))
    .returning();
  if (!log) {
    res.status(404).json({ error: "Study log not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
