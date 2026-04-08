import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import coursesRouter from "./courses";
import seriesRouter from "./series";
import learningRouter from "./learning";
import ratingsRouter from "./ratings";
import organizationsRouter from "./organizations";
import dictionaryRouter from "./dictionary";
import homepageRouter from "./homepage";
import certificatesRouter from "./certificates";
import creatorRouter from "./creator";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(coursesRouter);
router.use(seriesRouter);
router.use(learningRouter);
router.use(ratingsRouter);
router.use(organizationsRouter);
router.use(dictionaryRouter);
router.use(homepageRouter);
router.use(certificatesRouter);
router.use(creatorRouter);

export default router;
