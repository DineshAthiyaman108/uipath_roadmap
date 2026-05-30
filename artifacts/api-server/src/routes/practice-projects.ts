import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, practiceProjectsTable } from "@workspace/db";
import {
  UpdatePracticeProjectParams,
  UpdatePracticeProjectBody,
  UpdatePracticeProjectResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/practice-projects", async (_req, res): Promise<void> => {
  const projects = await db
    .select()
    .from(practiceProjectsTable)
    .orderBy(practiceProjectsTable.orderIndex);
  res.json(projects);
});

router.patch("/practice-projects/:id", async (req, res): Promise<void> => {
  const params = UpdatePracticeProjectParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdatePracticeProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [project] = await db
    .update(practiceProjectsTable)
    .set(parsed.data)
    .where(eq(practiceProjectsTable.id, params.data.id))
    .returning();
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  res.json(UpdatePracticeProjectResponse.parse(project));
});

export default router;
