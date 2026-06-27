import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import devicesRouter from "./devices";
import smsRouter from "./sms";
import forwardingRouter from "./forwarding";
import commandsRouter from "./commands";
import dashboardRouter from "./dashboard";
import packagesRouter from "./packages";
import telegramRouter from "./telegram";
import settingsRouter from "./settings";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(devicesRouter);
router.use(smsRouter);
router.use(forwardingRouter);
router.use(commandsRouter);
router.use(dashboardRouter);
router.use(packagesRouter);
router.use(telegramRouter);
router.use(settingsRouter);

export default router;
