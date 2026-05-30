import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, topicsTable } from "@workspace/db";
import {
  ListTopicsResponse,
  CreateTopicBody,
  UpdateTopicParams,
  UpdateTopicBody,
  UpdateTopicResponse,
  DeleteTopicParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/topics", async (req, res): Promise<void> => {
  const topics = await db.select().from(topicsTable).orderBy(topicsTable.orderIndex);
  res.json(ListTopicsResponse.parse(topics));
});

router.post("/topics", async (req, res): Promise<void> => {
  const parsed = CreateTopicBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [topic] = await db.insert(topicsTable).values(parsed.data).returning();
  res.status(201).json(topic);
});

router.patch("/topics/:id", async (req, res): Promise<void> => {
  const params = UpdateTopicParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateTopicBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [topic] = await db
    .update(topicsTable)
    .set(parsed.data)
    .where(eq(topicsTable.id, params.data.id))
    .returning();
  if (!topic) {
    res.status(404).json({ error: "Topic not found" });
    return;
  }
  res.json(UpdateTopicResponse.parse(topic));
});

router.delete("/topics/:id", async (req, res): Promise<void> => {
  const params = DeleteTopicParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [topic] = await db
    .delete(topicsTable)
    .where(eq(topicsTable.id, params.data.id))
    .returning();
  if (!topic) {
    res.status(404).json({ error: "Topic not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
