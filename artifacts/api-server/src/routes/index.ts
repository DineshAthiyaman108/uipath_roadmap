import { Router, type IRouter } from "express";
import healthRouter from "./health";
import topicsRouter from "./topics";
import studyLogsRouter from "./study-logs";
import notesRouter from "./notes";
import progressRouter from "./progress";
import sqlRouter from "./sql";

const router: IRouter = Router();

router.use(healthRouter);
router.use(topicsRouter);
router.use(studyLogsRouter);
router.use(notesRouter);
router.use(progressRouter);
router.use(sqlRouter);

export default router;
