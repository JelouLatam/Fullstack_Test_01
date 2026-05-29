import { Request, Response } from "express";
import {
  getUsers,
  getUserById,
  updateUserRole,
} from "../services/userService";
import { errorHandler } from "../utils/errors";
import { PAGINATION, USER_ROLE } from "../config/constants";
import type { UserRole } from "../config/constants";
import { isSuperAdmin } from "../utils/permissions";

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Obtiene la lista de usuarios (solo SUPERADMIN)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [SUPERADMIN, ADMIN, USER]
 *     responses:
 *       200:
 *         description: Lista de usuarios
 *       403:
 *         description: No autorizado (solo SUPERADMIN)
 */
export const getUsersList = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Verificar que el usuario es SUPERADMIN
    if (!isSuperAdmin(req.userRole!)) {
      res.status(403).json({
        message: "Solo los SUPERADMIN pueden ver la lista de usuarios",
      });
      return;
    }

    const page = Math.max(
      1,
      parseInt(req.query.page as string) || PAGINATION.DEFAULT_PAGE
    );
    const limit = Math.min(
      Math.max(1, parseInt(req.query.limit as string) || PAGINATION.DEFAULT_LIMIT),
      PAGINATION.MAX_LIMIT
    );

    const filters: {
      search?: string;
      role?: "SUPERADMIN" | "ADMIN" | "USER";
    } = {};

    if (req.query.search) {
      filters.search = req.query.search as string;
    }

    if (req.query.role && Object.values(USER_ROLE).includes(req.query.role as UserRole)) {
      filters.role = req.query.role as "SUPERADMIN" | "ADMIN" | "USER";
    }

    const result = await getUsers(page, limit, filters);

    res.status(200).json(result);
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Obtiene un usuario por ID (solo SUPERADMIN)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Usuario encontrado
 *       403:
 *         description: No autorizado (solo SUPERADMIN)
 *       404:
 *         description: Usuario no encontrado
 */
export const getUser = async (req: Request, res: Response): Promise<void> => {
  try {
    // Verificar que el usuario es SUPERADMIN
    if (!isSuperAdmin(req.userRole!)) {
      res.status(403).json({
        message: "Solo los SUPERADMIN pueden ver usuarios",
      });
      return;
    }

    const { id } = req.params;
    const user = await getUserById(id);

    res.status(200).json({ user });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

/**
 * @swagger
 * /api/users/{id}/role:
 *   put:
 *     summary: Actualiza el rol de un usuario (solo SUPERADMIN)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - role
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [SUPERADMIN, ADMIN, USER]
 *     responses:
 *       200:
 *         description: Rol actualizado exitosamente
 *       403:
 *         description: No autorizado (solo SUPERADMIN)
 *       400:
 *         description: Error de validación
 *       404:
 *         description: Usuario no encontrado
 */
export const updateRole = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Verificar que el usuario es SUPERADMIN
    if (!isSuperAdmin(req.userRole!)) {
      res.status(403).json({
        message: "Solo los SUPERADMIN pueden cambiar roles de usuarios",
      });
      return;
    }

    const { id } = req.params;
    const { role } = req.body;

    if (!role || !Object.values(USER_ROLE).includes(role)) {
      res.status(400).json({
        message: "Rol inválido. Debe ser SUPERADMIN, ADMIN o USER",
      });
      return;
    }

    const updatedUser = await updateUserRole(id, role, req.userId!);

    res.status(200).json({
      message: "Rol actualizado exitosamente",
      user: updatedUser,
    });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

