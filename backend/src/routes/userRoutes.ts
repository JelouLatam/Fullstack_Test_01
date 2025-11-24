import { Router } from "express";
import { body, param, query } from "express-validator";
import {
  getUsersList,
  getUser,
  updateRole,
} from "../controllers/userController";
import { authenticateToken } from "../middleware/auth";
import { validateRequest } from "../middleware/validate";
import { USER_ROLE } from "../config/constants";

const router = Router();

router.use(authenticateToken);

const listUsersValidation = [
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
    .isIn(Object.values(USER_ROLE))
    .withMessage("Role debe ser SUPERADMIN, ADMIN o USER"),
];

// Validaciones para actualizar rol
const updateRoleValidation = [
  param("id").isUUID().withMessage("ID inválido"),
  body("role")
    .isIn(Object.values(USER_ROLE))
    .withMessage("Role debe ser SUPERADMIN, ADMIN o USER"),
];

/**
 * @route   GET /api/users
 * @desc    Lista usuarios con paginación y filtros (solo SUPERADMIN)
 * @access  Private (SUPERADMIN only)
 */
router.get("/", listUsersValidation, validateRequest, getUsersList);

/**
 * @route   GET /api/users/:id
 * @desc    Obtiene un usuario por ID (solo SUPERADMIN)
 * @access  Private (SUPERADMIN only)
 */
router.get(
  "/:id",
  param("id").isUUID().withMessage("ID inválido"),
  validateRequest,
  getUser
);

/**
 * @route   PUT /api/users/:id/role
 * @desc    Actualiza el rol de un usuario (solo SUPERADMIN)
 * @access  Private (SUPERADMIN only)
 */
router.put("/:id/role", updateRoleValidation, validateRequest, updateRole);

export default router;
