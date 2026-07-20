import { Router, type IRouter } from "express";
import healthRouter from "./health";
import pronunciationRouter from "./pronunciation";

const router: IRouter = Router();

router.use(healthRouter);
router.use(pronunciationRouter);

export default router;
