import { Router } from "express";
import { body, param, query } from "express-validator";
import { authenticateToken } from "../middleware/auth";
import { validateRequest } from "../middleware/validate";
import {
  generateAIContent,
  updateAIContentUsage,
  getHistory,
} from "../controllers/aiController";
import { aiLimiter } from "../middleware/rateLimiter";

const router = Router();

router.use(authenticateToken);

router.post(
  "/generate-content",
  aiLimiter,
  [
    body("contentType")
      .optional()
      .isIn(["task", "project"])
      .withMessage('Tipo de contenido debe ser "task" o "project"'),
    body("optionalText")
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage("Texto opcional no puede exceder 1000 caracteres"),
    body("projectId")
      .optional()
      .isUUID()
      .withMessage("ID de proyecto inválido"),
    body("taskTitle")
      .optional()
      .trim()
      .isLength({ min: 1, max: 255 })
      .withMessage("El título de la tarea debe tener entre 1 y 255 caracteres"),
  ],
  validateRequest,
  generateAIContent
);

router.put(
  "/content/:id",
  [
    param("id").isUUID().withMessage("ID de contenido inválido"),
    body("used")
      .optional()
      .isBoolean()
      .withMessage("used debe ser un valor booleano"),
    body("feedback")
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage("Feedback no puede exceder 500 caracteres"),
    body("projectId")
      .optional()
      .isUUID()
      .withMessage("ID de proyecto inválido"),
  ],
  validateRequest,
  updateAIContentUsage
);

router.get(
  "/history",
  [
    query("projectId")
      .optional()
      .isUUID()
      .withMessage("ID de proyecto inválido"),
  ],
  validateRequest,
  getHistory
);

export default router;
