import { Request, Response } from "express";
import {
  createProject,
  getUserProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addCollaborator,
  removeCollaborator,
} from "../services/projectService";
import { errorHandler } from "../utils/errors";
import { PAGINATION } from "../config/constants";

/**
 * @swagger
 * /api/projects:
 *   get:
 *     summary: Obtiene la lista de proyectos del usuario
 *     tags: [Projects]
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
 *     responses:
 *       200:
 *         description: Lista de proyectos
 */
export const getProjects = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || PAGINATION.DEFAULT_PAGE;
    const limit = Math.min(
      parseInt(req.query.limit as string) || PAGINATION.DEFAULT_LIMIT,
      PAGINATION.MAX_LIMIT
    );

    // Filtros
    const filters = {
      search: req.query.search as string | undefined,
      role: req.query.role as "owner" | "collaborator" | undefined,
      minCollaborators: req.query.minCollaborators
        ? parseInt(req.query.minCollaborators as string)
        : undefined,
      dateFrom: req.query.dateFrom as string | undefined,
      dateTo: req.query.dateTo as string | undefined,
    };

    // Opciones de ordenamiento
    const sortOptions = {
      field: req.query.sortField as
        | "name"
        | "createdAt"
        | "updatedAt"
        | "collaborators"
        | undefined,
      order: (req.query.sortOrder as "ASC" | "DESC") || "DESC",
    };

    const result = await getUserProjects(
      req.userId!,
      req.userRole!,
      page,
      limit,
      filters,
      sortOptions
    );

    res.status(200).json(result);
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

/**
 * @swagger
 * /api/projects:
 *   post:
 *     summary: Crea un nuevo proyecto
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Proyecto creado exitosamente
 */
export const create = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, description } = req.body;

    const project = await createProject(
      {
        name,
        description,
        userId: req.userId!,
      },
      req.userRole!
    );

    res.status(201).json({
      message: "Proyecto creado exitosamente",
      project,
    });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

/**
 * @swagger
 * /api/projects/{id}:
 *   get:
 *     summary: Obtiene un proyecto por ID
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Proyecto encontrado
 *       404:
 *         description: Proyecto no encontrado
 */
export const getProject = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const project = await getProjectById(id, req.userId!);

    res.status(200).json({ project });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

/**
 * @swagger
 * /api/projects/{id}:
 *   put:
 *     summary: Actualiza un proyecto (solo owner)
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Proyecto actualizado
 *       403:
 *         description: No tienes permisos
 */
export const update = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const project = await updateProject(id, req.userId!, req.userRole!, { name, description });

    res.status(200).json({
      message: "Proyecto actualizado exitosamente",
      project,
    });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

/**
 * @swagger
 * /api/projects/{id}:
 *   delete:
 *     summary: Elimina un proyecto (solo owner)
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Proyecto eliminado
 *       403:
 *         description: No tienes permisos
 */
export const remove = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await deleteProject(id, req.userId!, req.userRole!);

    res.status(200).json({
      message: "Proyecto eliminado exitosamente",
    });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

/**
 * @swagger
 * /api/projects/{id}/collaborators:
 *   post:
 *     summary: Agrega un colaborador al proyecto (solo owner)
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       201:
 *         description: Colaborador agregado
 */
export const addProjectCollaborator = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { email } = req.body;

    const collaborator = await addCollaborator(id, req.userId!, req.userRole!, email);

    res.status(201).json({
      message: "Colaborador agregado exitosamente",
      collaborator,
    });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

/**
 * @swagger
 * /api/projects/{id}/collaborators/{userId}:
 *   delete:
 *     summary: Remueve un colaborador del proyecto (solo owner)
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Colaborador removido
 */
export const removeProjectCollaborator = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id, userId } = req.params;
    await removeCollaborator(id, req.userId!, req.userRole!, userId);

    res.status(200).json({
      message: "Colaborador removido exitosamente",
    });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};
