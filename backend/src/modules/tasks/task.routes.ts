import { Router } from "express";
import { authGuard } from "../../middleware/auth.midedleware";
import { TaskController } from "./task.controller";

const router = Router();
const controller = new TaskController();

router.use(authGuard);

router.post("/", controller.create);

router.get("/project/:projectId", controller.getAll);

router.get("/:taskId", controller.getById);

router.put("/:taskId", controller.update);

router.delete("/:taskId", controller.delete);

router.patch("/:taskId/assign", authGuard, controller.assign);

export default router;
