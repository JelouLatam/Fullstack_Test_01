import { Router } from "express";
import { body, param, query } from "express-validator";
import {
  getTasks,
  create,
  getTask,
  update,
  updateStatus,
  remove,
  duplicate,
} from "../controllers/taskController";
import { authenticateToken } from "../middleware/auth";
import { validateRequest } from "../middleware/validate";
import { TASK_STATUS, TASK_PRIORITY } from "../config/constants";
import { dateValidator } from "../utils/validators";

const router = Router();

router.use(authenticateToken);

const createTaskValidation = [
  body("title")
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage("El título es requerido (máx. 255 caracteres)"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage("La descripción no puede exceder 2000 caracteres"),
  body("projectId").isUUID().withMessage("Project ID inválido"),
  body("status")
    .optional()
    .isIn(Object.values(TASK_STATUS))
    .withMessage("Estado inválido"),
  body("priority")
    .optional()
    .isIn(Object.values(TASK_PRIORITY))
    .withMessage("Prioridad inválida"),
  body("assignedToId")
    .optional({ nullable: true })
    .isUUID()
    .withMessage("Assigned To ID inválido"),
  dateValidator("dueDate"),
];

const updateTaskValidation = [
  body("title")
    .optional()
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage("El título debe tener entre 1 y 255 caracteres"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage("La descripción no puede exceder 2000 caracteres"),
  body("status")
    .optional()
    .isIn(Object.values(TASK_STATUS))
    .withMessage("Estado inválido"),
  body("priority")
    .optional()
    .isIn(Object.values(TASK_PRIORITY))
    .withMessage("Prioridad inválida"),
  body("assignedToId")
    .optional({ nullable: true })
    .isUUID()
    .withMessage("Assigned To ID inválido"),
  dateValidator("dueDate"),
];

const updateStatusValidation = [
  body("status")
    .isIn(Object.values(TASK_STATUS))
    .withMessage("Estado inválido"),
];

const paginationValidation = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page debe ser un número positivo"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit debe ser entre 1 y 100"),
  query("projectId").optional().isUUID().withMessage("Project ID inválido"),
  query("status")
    .optional()
    .custom((value) => {
      if (Array.isArray(value)) {
        return value.every((v) => Object.values(TASK_STATUS).includes(v));
      }
      return Object.values(TASK_STATUS).includes(value);
    })
    .withMessage("Status inválido"),
  query("priority")
    .optional()
    .custom((value) => {
      if (Array.isArray(value)) {
        return value.every((v) => Object.values(TASK_PRIORITY).includes(v));
      }
      return Object.values(TASK_PRIORITY).includes(value);
    })
    .withMessage("Priority inválido"),
  query("assignedToId")
    .optional()
    .isUUID()
    .withMessage("Assigned To ID inválido"),
  query("search")
    .optional()
    .isString()
    .withMessage("Search debe ser un string"),
  query("sortField")
    .optional()
    .isIn(["createdAt", "updatedAt", "dueDate", "priority", "status"])
    .withMessage("Sort field inválido"),
  query("sortOrder")
    .optional()
    .isIn(["ASC", "DESC"])
    .withMessage("Sort order debe ser ASC o DESC"),
];

/**
 * @route   GET /api/tasks
 * @desc    Lista tareas del usuario con filtros, ordenamiento y paginación
 * @access  Private
 */
router.get("/", paginationValidation, validateRequest, getTasks);

/**
 * @route   POST /api/tasks
 * @desc    Crea una nueva tarea
 * @access  Private
 */
router.post("/", createTaskValidation, validateRequest, create);

/**
 * @route   GET /api/tasks/:id
 * @desc    Obtiene una tarea por ID
 * @access  Private
 */
router.get(
  "/:id",
  param("id").isUUID().withMessage("ID inválido"),
  validateRequest,
  getTask
);

/**
 * @route   PUT /api/tasks/:id
 * @desc    Actualiza una tarea
 * @access  Private
 */
router.put(
  "/:id",
  param("id").isUUID().withMessage("ID inválido"),
  updateTaskValidation,
  validateRequest,
  update
);

/**
 * @route   PATCH /api/tasks/:id/status
 * @desc    Cambia el estado de una tarea
 * @access  Private
 */
router.patch(
  "/:id/status",
  param("id").isUUID().withMessage("ID inválido"),
  updateStatusValidation,
  validateRequest,
  updateStatus
);

/**
 * @route   POST /api/tasks/:id/duplicate
 * @desc    Duplica una tarea
 * @access  Private
 */
router.post(
  "/:id/duplicate",
  param("id").isUUID().withMessage("ID inválido"),
  validateRequest,
  duplicate
);

/**
 * @route   DELETE /api/tasks/:id
 * @desc    Elimina una tarea
 * @access  Private
 */
router.delete(
  "/:id",
  param("id").isUUID().withMessage("ID inválido"),
  validateRequest,
  remove
);

export default router;
