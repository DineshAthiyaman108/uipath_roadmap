import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, notesTable } from "@workspace/db";
import {
  GetNoteParams,
  GetNoteResponse,
  UpsertNoteParams,
  UpsertNoteBody,
  UpsertNoteResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/notes/:topicId", async (req, res): Promise<void> => {
  const params = GetNoteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [note] = await db
    .select()
    .from(notesTable)
    .where(eq(notesTable.topicId, params.data.topicId));
  if (!note) {
    res.status(404).json({ error: "Note not found" });
    return;
  }
  res.json(GetNoteResponse.parse(note));
});

router.put("/notes/:topicId", async (req, res): Promise<void> => {
  const params = UpsertNoteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpsertNoteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db
    .select()
    .from(notesTable)
    .where(eq(notesTable.topicId, params.data.topicId));

  let note;
  if (existing.length > 0) {
    [note] = await db
      .update(notesTable)
      .set({ content: parsed.data.content })
      .where(eq(notesTable.topicId, params.data.topicId))
      .returning();
  } else {
    [note] = await db
      .insert(notesTable)
      .values({ topicId: params.data.topicId, content: parsed.data.content })
      .returning();
  }

  res.json(UpsertNoteResponse.parse(note));
});

export default router;
