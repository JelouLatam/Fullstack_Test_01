import { Router } from "express";
import { AuthController } from "./auth.controller";
import { authGuard } from "../../middleware/auth.midedleware";

const router = Router();
const controller = new AuthController();

router.post("/register", controller.register);
router.post("/login", controller.login);
router.get("/profile", authGuard, controller.profile);

export default router;
