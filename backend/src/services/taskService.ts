import { AppDataSource } from "../config/database";
import { Task } from "../models/Task";
import { ProjectCollaborator } from "../models/ProjectCollaborator";
import { Errors } from "../utils/errors";
import {
  TASK_STATUS,
  TASK_PRIORITY,
  PAGINATION,
  TaskStatus,
  TaskPriority,
} from "../config/constants";
import {
  canViewAllTasks,
  canManageTask,
  canViewAllProjects,
} from "../utils/permissions";
import type { UserRole } from "../config/constants";

export interface CreateTaskData {
  title: string;
  description?: string;
  projectId: string;
  status?: string;
  priority?: string;
  assignedToId?: string;
  dueDate?: string;
  userId: string;
}

export interface UpdateTaskData {
  title?: string;
  description?: string;
  status?: string;
  priority?: string;
  assignedToId?: string;
  dueDate?: string;
}

export interface TaskFilters {
  projectId?: string;
  status?: string[];
  priority?: string[];
  assignedToId?: string;
  search?: string;
}

export interface TaskSort {
  field: "createdAt" | "updatedAt" | "dueDate" | "priority" | "status";
  order: "ASC" | "DESC";
}

export interface PaginatedTasks {
  data: Task[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Verifica que el usuario tiene acceso al proyecto
 */
const verifyProjectAccess = async (
  projectId: string,
  userId: string
): Promise<boolean> => {
  const collaboratorRepository =
    AppDataSource.getRepository(ProjectCollaborator);

  const collaborator = await collaboratorRepository.findOne({
    where: { projectId, userId },
  });

  return !!collaborator;
};

/**
 * Verifica que el usuario asignado es colaborador del proyecto
 */
const verifyAssignedUser = async (
  projectId: string,
  assignedToId: string
): Promise<boolean> => {
  if (!assignedToId) return true;

  return verifyProjectAccess(projectId, assignedToId);
};

export const createTask = async (
  data: CreateTaskData,
  userRole: UserRole
): Promise<Task> => {
  const taskRepository = AppDataSource.getRepository(Task);

  if (canViewAllProjects(userRole)) {
  } else {
    const hasAccess = await verifyProjectAccess(data.projectId, data.userId);
    if (!hasAccess) {
      throw Errors.FORBIDDEN();
    }
  }

  if (data.assignedToId) {
    const isValidAssigned = await verifyAssignedUser(
      data.projectId,
      data.assignedToId
    );
    if (!isValidAssigned) {
      throw Errors.BAD_REQUEST(
        "El usuario asignado debe ser colaborador del proyecto"
      );
    }
  }

  const validStatus = Object.values(TASK_STATUS).includes(
    data.status as TaskStatus
  )
    ? (data.status as TaskStatus)
    : TASK_STATUS.PENDING;

  const validPriority = Object.values(TASK_PRIORITY).includes(
    data.priority as TaskPriority
  )
    ? (data.priority as TaskPriority)
    : TASK_PRIORITY.MEDIUM;

  const task = taskRepository.create({
    title: data.title.trim(),
    description: data.description?.trim(),
    projectId: data.projectId,
    status: validStatus,
    priority: validPriority,
    assignedToId: data.assignedToId || undefined,
    createdById: data.userId,
    dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
  });

  const savedTask = await taskRepository.save(task);

  const taskWithRelations = await taskRepository.findOne({
    where: { id: savedTask.id },
    relations: ["project", "project.collaborators", "assignedTo", "creator"],
  });

  if (!taskWithRelations) {
    throw Errors.NOT_FOUND("Tarea");
  }

  return taskWithRelations;
};

export const getUserTasks = async (
  userId: string,
  userRole: UserRole,
  page: number = PAGINATION.DEFAULT_PAGE,
  limit: number = PAGINATION.DEFAULT_LIMIT,
  filters?: TaskFilters,
  sort?: TaskSort
): Promise<PaginatedTasks> => {
  const validPage = Math.max(
    1,
    Number.isInteger(page) && page > 0 ? page : PAGINATION.DEFAULT_PAGE
  );
  const validLimit = Math.min(
    Math.max(
      1,
      Number.isInteger(limit) && limit > 0 ? limit : PAGINATION.DEFAULT_LIMIT
    ),
    PAGINATION.MAX_LIMIT
  );

  const taskRepository = AppDataSource.getRepository(Task);
  const collaboratorRepository =
    AppDataSource.getRepository(ProjectCollaborator);

  const queryBuilder = taskRepository
    .createQueryBuilder("task")
    .leftJoinAndSelect("task.project", "project")
    .leftJoinAndSelect("project.collaborators", "collaborators")
    .leftJoinAndSelect("task.assignedTo", "assignedTo")
    .leftJoinAndSelect("task.creator", "creator");

  if (canViewAllTasks(userRole)) {
  } else {
    const collaborators = await collaboratorRepository.find({
      where: { userId },
      select: ["projectId"],
    });

    const projectIds = collaborators.map((c) => c.projectId);

    if (projectIds.length === 0) {
      return {
        data: [],
        total: 0,
        page: validPage,
        limit: validLimit,
        totalPages: 0,
      };
    }

    queryBuilder.where("task.projectId IN (:...projectIds)", { projectIds });
  }

  if (filters?.projectId) {
    queryBuilder.andWhere("task.projectId = :projectId", {
      projectId: filters.projectId,
    });
  }

  if (filters?.status && filters.status.length > 0) {
    queryBuilder.andWhere("task.status IN (:...statuses)", {
      statuses: filters.status,
    });
  }

  if (filters?.priority && filters.priority.length > 0) {
    queryBuilder.andWhere("task.priority IN (:...priorities)", {
      priorities: filters.priority,
    });
  }

  if (filters?.assignedToId) {
    queryBuilder.andWhere("task.assignedToId = :assignedToId", {
      assignedToId: filters.assignedToId,
    });
  }

  if (filters?.search) {
    const sanitizedSearch = filters.search.trim().slice(0, 100);
    if (sanitizedSearch.length > 0) {
      queryBuilder.andWhere(
        "(task.title LIKE :search OR task.description LIKE :search)",
        { search: `%${sanitizedSearch}%` }
      );
    }
  }

  const sortField = sort?.field || "updatedAt";
  const sortOrder = sort?.order || "DESC";
  queryBuilder.orderBy(`task.${sortField}`, sortOrder);

  const skipValue = (validPage - 1) * validLimit;
  const [data, total] = await queryBuilder
    .skip(skipValue)
    .take(validLimit)
    .getManyAndCount();

  return {
    data,
    total,
    page: validPage,
    limit: validLimit,
    totalPages: Math.ceil(total / validLimit),
  };
};

export const getTaskById = async (
  taskId: string,
  userId: string,
  userRole: UserRole
): Promise<Task> => {
  const taskRepository = AppDataSource.getRepository(Task);

  const task = await taskRepository.findOne({
    where: { id: taskId },
    relations: ["project", "project.collaborators", "assignedTo", "creator"],
  });

  if (!task) {
    throw Errors.NOT_FOUND("Tarea");
  }

  if (canViewAllProjects(userRole)) {
  } else {
    const hasAccess = await verifyProjectAccess(task.projectId, userId);
    if (!hasAccess) {
      throw Errors.FORBIDDEN();
    }
  }

  return task;
};

export const duplicateTask = async (
  taskId: string,
  userId: string,
  userRole: UserRole
): Promise<Task> => {
  const taskRepository = AppDataSource.getRepository(Task);

  const originalTask = await taskRepository.findOne({
    where: { id: taskId },
    relations: ["project", "project.collaborators"],
  });

  if (!originalTask) {
    throw Errors.NOT_FOUND("Tarea");
  }

  if (canViewAllProjects(userRole)) {
  } else {
    const hasAccess = await verifyProjectAccess(originalTask.projectId, userId);
    if (!hasAccess) {
      throw Errors.FORBIDDEN();
    }
  }

  if (originalTask.assignedToId) {
    const isValidAssigned = await verifyAssignedUser(
      originalTask.projectId,
      originalTask.assignedToId
    );
    if (!isValidAssigned) {
      originalTask.assignedToId = undefined;
    }
  }

  const duplicatedTask = taskRepository.create({
    title: `${originalTask.title} (Copia)`,
    description: originalTask.description,
    projectId: originalTask.projectId,
    status: TASK_STATUS.PENDING,
    priority: originalTask.priority,
    assignedToId: originalTask.assignedToId || undefined,
    createdById: userId,
    dueDate: originalTask.dueDate ? new Date(originalTask.dueDate) : undefined,
  });

  const savedTask = await taskRepository.save(duplicatedTask);

  const taskWithRelations = await taskRepository.findOne({
    where: { id: savedTask.id },
    relations: ["project", "project.collaborators", "assignedTo", "creator"],
  });

  if (!taskWithRelations) {
    throw Errors.NOT_FOUND("Tarea");
  }

  return taskWithRelations;
};

export const updateTask = async (
  taskId: string,
  userId: string,
  userRole: UserRole,
  data: UpdateTaskData
): Promise<Task> => {
  const taskRepository = AppDataSource.getRepository(Task);

  const task = await taskRepository.findOne({
    where: { id: taskId },
    relations: ["project", "project.collaborators"],
  });

  if (!task) {
    throw Errors.NOT_FOUND("Tarea");
  }

  const canManage = await canManageTask(taskId, userId, userRole);
  if (!canManage) {
    throw Errors.BAD_REQUEST("No tienes permisos para editar esta tarea");
  }

  if (data.assignedToId && data.assignedToId !== task.assignedToId) {
    const isValidAssigned = await verifyAssignedUser(
      task.projectId,
      data.assignedToId
    );
    if (!isValidAssigned) {
      throw Errors.BAD_REQUEST(
        "El usuario asignado debe ser colaborador del proyecto"
      );
    }
  }

  if (data.title !== undefined) {
    task.title = data.title.trim();
  }
  if (data.description !== undefined) {
    task.description = data.description?.trim();
  }
  if (data.status !== undefined) {
    if (Object.values(TASK_STATUS).includes(data.status as TaskStatus)) {
      task.status = data.status as TaskStatus;
    } else {
      throw Errors.BAD_REQUEST("Estado inválido");
    }
  }
  if (data.priority !== undefined) {
    if (Object.values(TASK_PRIORITY).includes(data.priority as TaskPriority)) {
      task.priority = data.priority as TaskPriority;
    } else {
      throw Errors.BAD_REQUEST("Prioridad inválida");
    }
  }
  if (data.assignedToId !== undefined) {
    task.assignedToId = data.assignedToId || undefined;
  }
  if (data.dueDate !== undefined) {
    task.dueDate = data.dueDate ? new Date(data.dueDate) : undefined;
  }

  await taskRepository.save(task);

  const updatedTask = await taskRepository.findOne({
    where: { id: taskId },
    relations: ["project", "project.collaborators", "assignedTo", "creator"],
  });

  if (!updatedTask) {
    throw Errors.NOT_FOUND("Tarea");
  }

  return updatedTask;
};

export const updateTaskStatus = async (
  taskId: string,
  userId: string,
  userRole: UserRole,
  status: string
): Promise<Task> => {
  return updateTask(taskId, userId, userRole, { status });
};

export const deleteTask = async (
  taskId: string,
  userId: string,
  userRole: UserRole
): Promise<void> => {
  const taskRepository = AppDataSource.getRepository(Task);

  const task = await taskRepository.findOne({
    where: { id: taskId },
    relations: ["project", "project.collaborators"],
  });

  if (!task) {
    throw Errors.NOT_FOUND("Tarea");
  }

  const canManage = await canManageTask(taskId, userId, userRole);
  if (!canManage) {
    throw Errors.BAD_REQUEST("No tienes permisos para eliminar esta tarea");
  }

  await taskRepository.remove(task);
};
