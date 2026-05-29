import { Request, Response } from "express";
import {
  createTask,
  getUserTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
  duplicateTask,
} from "../services/taskService";
import { errorHandler } from "../utils/errors";
import { PAGINATION } from "../config/constants";

/**
 * @swagger
 * /api/tasks:
 *   get:
 *     summary: Obtiene la lista de tareas del usuario
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: projectId
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *       - in: query
 *         name: priority
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *       - in: query
 *         name: assignedToId
 *         schema:
 *           type: string
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: sortField
 *         schema:
 *           type: string
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lista de tareas
 */
export const getTasks = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = Math.max(
      1,
      parseInt(req.query.page as string) || PAGINATION.DEFAULT_PAGE
    );
    const limit = Math.min(
      Math.max(1, parseInt(req.query.limit as string) || PAGINATION.DEFAULT_LIMIT),
      PAGINATION.MAX_LIMIT
    );

    // Filtros
    const filters: {
      projectId?: string;
      status?: string[];
      priority?: string[];
      assignedToId?: string;
      search?: string;
    } = {};
    if (req.query.projectId) {
      filters.projectId = req.query.projectId as string;
    }
    if (req.query.status) {
      filters.status = Array.isArray(req.query.status)
        ? (req.query.status as string[])
        : [req.query.status as string];
    }
    if (req.query.priority) {
      filters.priority = Array.isArray(req.query.priority)
        ? (req.query.priority as string[])
        : [req.query.priority as string];
    }
    if (req.query.assignedToId) {
      filters.assignedToId = req.query.assignedToId as string;
    }
    if (req.query.search) {
      filters.search = req.query.search as string;
    }

    // Ordenamiento
    const sort: {
      field?: "createdAt" | "updatedAt" | "dueDate" | "priority" | "status";
      order?: "ASC" | "DESC";
    } = {};
    if (req.query.sortField) {
      const sortField = req.query.sortField as string;
      if (
        ["createdAt", "updatedAt", "dueDate", "priority", "status"].includes(
          sortField
        )
      ) {
        sort.field = sortField as
          | "createdAt"
          | "updatedAt"
          | "dueDate"
          | "priority"
          | "status";
      }
    }
    if (req.query.sortOrder) {
      const sortOrder = req.query.sortOrder as string;
      if (sortOrder === "ASC" || sortOrder === "DESC") {
        sort.order = sortOrder;
      }
    }

    const result = await getUserTasks(
      req.userId!,
      req.userRole!,
      page,
      limit,
      filters,
      sort.field && sort.order
        ? ({ field: sort.field, order: sort.order } as {
            field: "createdAt" | "updatedAt" | "dueDate" | "priority" | "status";
            order: "ASC" | "DESC";
          })
        : undefined
    );

    res.status(200).json(result);
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

/**
 * @swagger
 * /api/tasks:
 *   post:
 *     summary: Crea una nueva tarea
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - projectId
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               projectId:
 *                 type: string
 *               status:
 *                 type: string
 *               priority:
 *                 type: string
 *               assignedToId:
 *                 type: string
 *               dueDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Tarea creada exitosamente
 */
export const create = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      title,
      description,
      projectId,
      status,
      priority,
      assignedToId,
      dueDate,
    } = req.body;

    const task = await createTask(
      {
        title,
        description,
        projectId,
        status,
        priority,
        assignedToId,
        dueDate,
        userId: req.userId!,
      },
      req.userRole!
    );

    res.status(201).json({
      message: "Tarea creada exitosamente",
      task,
    });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

/**
 * @swagger
 * /api/tasks/{id}:
 *   get:
 *     summary: Obtiene una tarea por ID
 *     tags: [Tasks]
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
 *         description: Tarea encontrada
 */
export const getTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const task = await getTaskById(id, req.userId!, req.userRole!);

    res.status(200).json({ task });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

/**
 * @swagger
 * /api/tasks/{id}:
 *   put:
 *     summary: Actualiza una tarea
 *     tags: [Tasks]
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
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *               priority:
 *                 type: string
 *               assignedToId:
 *                 type: string
 *               dueDate:
 *                 type: string
 *     responses:
 *       200:
 *         description: Tarea actualizada
 */
export const update = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { title, description, status, priority, assignedToId, dueDate } =
      req.body;

    const task = await updateTask(id, req.userId!, req.userRole!, {
      title,
      description,
      status,
      priority,
      assignedToId,
      dueDate,
    });

    res.status(200).json({
      message: "Tarea actualizada exitosamente",
      task,
    });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

/**
 * @swagger
 * /api/tasks/{id}/status:
 *   patch:
 *     summary: Cambia el estado de una tarea
 *     tags: [Tasks]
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
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *     responses:
 *       200:
 *         description: Estado actualizado
 */
export const updateStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const task = await updateTaskStatus(id, req.userId!, req.userRole!, status);

    res.status(200).json({
      message: "Estado de tarea actualizado exitosamente",
      task,
    });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

/**
 * @swagger
 * /api/tasks/{id}:
 *   delete:
 *     summary: Elimina una tarea
 *     tags: [Tasks]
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
 *         description: Tarea eliminada
 */
/**
 * @swagger
 * /api/tasks/{id}/duplicate:
 *   post:
 *     summary: Duplica una tarea
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Tarea duplicada exitosamente
 */
export const duplicate = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const task = await duplicateTask(id, req.userId!, req.userRole!);

    res.status(201).json({
      message: "Tarea duplicada exitosamente",
      task,
    });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

export const remove = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await deleteTask(id, req.userId!, req.userRole!);

    res.status(200).json({
      message: "Tarea eliminada exitosamente",
    });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};
