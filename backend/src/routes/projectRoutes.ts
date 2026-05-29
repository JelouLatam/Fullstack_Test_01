import { Router } from "express";
import { body, param, query } from "express-validator";
import {
  getProjects,
  create,
  getProject,
  update,
  remove,
  addProjectCollaborator,
  removeProjectCollaborator,
} from "../controllers/projectController";
import { authenticateToken } from "../middleware/auth";
import { validateRequest } from "../middleware/validate";

const router = Router();

router.use(authenticateToken);

const createProjectValidation = [
  body("name")
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage("El nombre del proyecto es requerido (máx. 255 caracteres)"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("La descripción no puede exceder 1000 caracteres"),
];

const updateProjectValidation = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage("El nombre debe tener entre 1 y 255 caracteres"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("La descripción no puede exceder 1000 caracteres"),
];

const addCollaboratorValidation = [
  body("email").isEmail().withMessage("Email inválido").normalizeEmail(),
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
  query("search")
    .optional()
    .isString()
    .withMessage("Search debe ser un string"),
  query("role")
    .optional()
    .isIn(["owner", "collaborator"])
    .withMessage("Role debe ser 'owner' o 'collaborator'"),
  query("minCollaborators")
    .optional()
    .isInt({ min: 0 })
    .withMessage("minCollaborators debe ser un número positivo"),
  query("dateFrom")
    .optional()
    .isISO8601()
    .withMessage("dateFrom debe ser una fecha válida (ISO 8601)"),
  query("dateTo")
    .optional()
    .isISO8601()
    .withMessage("dateTo debe ser una fecha válida (ISO 8601)"),
  query("sortField")
    .optional()
    .isIn(["name", "createdAt", "updatedAt", "collaborators"])
    .withMessage(
      "sortField debe ser 'name', 'createdAt', 'updatedAt' o 'collaborators'"
    ),
  query("sortOrder")
    .optional()
    .isIn(["ASC", "DESC"])
    .withMessage("sortOrder debe ser 'ASC' o 'DESC'"),
];

/**
 * @route   GET /api/projects
 * @desc    Lista proyectos del usuario con paginación
 * @access  Private
 */
router.get("/", paginationValidation, validateRequest, getProjects);

/**
 * @route   POST /api/projects
 * @desc    Crea un nuevo proyecto
 * @access  Private
 */
router.post("/", createProjectValidation, validateRequest, create);

/**
 * @route   GET /api/projects/:id
 * @desc    Obtiene un proyecto por ID
 * @access  Private
 */
router.get(
  "/:id",
  param("id").isUUID().withMessage("ID inválido"),
  validateRequest,
  getProject
);

/**
 * @route   PUT /api/projects/:id
 * @desc    Actualiza un proyecto (solo owner)
 * @access  Private
 */
router.put(
  "/:id",
  param("id").isUUID().withMessage("ID inválido"),
  updateProjectValidation,
  validateRequest,
  update
);

/**
 * @route   DELETE /api/projects/:id
 * @desc    Elimina un proyecto (solo owner)
 * @access  Private
 */
router.delete(
  "/:id",
  param("id").isUUID().withMessage("ID inválido"),
  validateRequest,
  remove
);

/**
 * @route   POST /api/projects/:id/collaborators
 * @desc    Agrega un colaborador al proyecto (solo owner)
 * @access  Private
 */
router.post(
  "/:id/collaborators",
  param("id").isUUID().withMessage("ID inválido"),
  addCollaboratorValidation,
  validateRequest,
  addProjectCollaborator
);

/**
 * @route   DELETE /api/projects/:id/collaborators/:userId
 * @desc    Remueve un colaborador del proyecto (solo owner)
 * @access  Private
 */
router.delete(
  "/:id/collaborators/:userId",
  param("id").isUUID().withMessage("ID inválido"),
  param("userId").isUUID().withMessage("User ID inválido"),
  validateRequest,
  removeProjectCollaborator
);

export default router;
