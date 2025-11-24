import { Router } from "express";
import { authGuard } from "../../middleware/auth.midedleware";
import { UserController } from "./user.controller";

const router = Router();
const controller = new UserController();

router.use(authGuard);

router.get("/stats", authGuard, controller.stats);

export default router;
