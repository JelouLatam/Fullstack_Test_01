import { Router } from "express";
import { authGuard } from "../../middleware/auth.midedleware";
import { ProjectController } from "./project.controller";

const router = Router();
const controller = new ProjectController();

router.use(authGuard);

router.post("/", controller.create);
router.get("/", controller.getAllProjects);
router.get("/:id", controller.findOneById);
router.put("/:id", controller.update);
router.delete("/:id", controller.delete);

router.post("/:id/collaborators", controller.addCollaborator);
router.delete("/:id/collaborators/:userId", controller.removeCollaborator);

router.get("/:id/stats", controller.stats);

export default router;
