import { AppDataSource } from "../config/database";
import { ProjectCollaborator } from "../models/ProjectCollaborator";
import { Task } from "../models/Task";
import { USER_ROLE, COLLABORATOR_ROLE } from "../config/constants";
import type { UserRole } from "../config/constants";

/**
 * Verifica si el usuario tiene un rol específico
 */
export const hasRole = (
  userRole: UserRole,
  requiredRole: UserRole
): boolean => {
  const roleHierarchy: Record<UserRole, number> = {
    [USER_ROLE.USER]: 1,
    [USER_ROLE.ADMIN]: 2,
    [USER_ROLE.SUPERADMIN]: 3,
  };

  return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
};

/**
 * Verifica si el usuario es SUPERADMIN o ADMIN
 */
export const isAdminOrSuperAdmin = (userRole: UserRole): boolean => {
  return userRole === USER_ROLE.ADMIN || userRole === USER_ROLE.SUPERADMIN;
};

/**
 * Verifica si el usuario es SUPERADMIN
 */
export const isSuperAdmin = (userRole: UserRole): boolean => {
  return userRole === USER_ROLE.SUPERADMIN;
};

/**
 * Verifica si el usuario puede ver todos los proyectos
 */
export const canViewAllProjects = (userRole: UserRole): boolean => {
  return isAdminOrSuperAdmin(userRole);
};

/**
 * Verifica si el usuario puede editar/eliminar cualquier proyecto
 */
export const canManageAnyProject = (userRole: UserRole): boolean => {
  return isAdminOrSuperAdmin(userRole);
};

/**
 * Verifica si el usuario puede gestionar colaboradores en cualquier proyecto
 */
export const canManageCollaboratorsAnyProject = (
  userRole: UserRole
): boolean => {
  return isAdminOrSuperAdmin(userRole);
};

/**
 * Verifica si el usuario puede crear proyectos
 */
export const canCreateProject = (userRole: UserRole): boolean => {
  return isAdminOrSuperAdmin(userRole);
};

/**
 * Verifica si el usuario puede ver todas las tareas
 */
export const canViewAllTasks = (userRole: UserRole): boolean => {
  return isAdminOrSuperAdmin(userRole);
};

/**
 * Verifica si el usuario puede editar/eliminar cualquier tarea
 */
export const canManageAnyTask = (userRole: UserRole): boolean => {
  return isAdminOrSuperAdmin(userRole);
};

/**
 * Verifica si el usuario es owner del proyecto
 */
export const isProjectOwner = async (
  projectId: string,
  userId: string
): Promise<boolean> => {
  const collaboratorRepository =
    AppDataSource.getRepository(ProjectCollaborator);

  const collaborator = await collaboratorRepository.findOne({
    where: {
      projectId,
      userId,
      role: COLLABORATOR_ROLE.OWNER,
    },
  });

  return !!collaborator;
};

/**
 * Verifica si el usuario es colaborador del proyecto
 */
export const isProjectCollaborator = async (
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
 * Verifica si el usuario puede editar/eliminar una tarea específica
 */
export const canManageTask = async (
  taskId: string,
  userId: string,
  userRole: UserRole
): Promise<boolean> => {
  if (canManageAnyTask(userRole)) {
    return true;
  }

  const taskRepository = AppDataSource.getRepository(Task);
  const task = await taskRepository.findOne({
    where: { id: taskId },
    select: ["assignedToId", "createdById"],
  });

  if (!task) {
    return false;
  }

  return task.assignedToId === userId || task.createdById === userId;
};

/**
 * Verifica si el usuario puede editar/eliminar un proyecto específico
 */
export const canManageProject = async (
  projectId: string,
  userId: string,
  userRole: UserRole
): Promise<boolean> => {
  if (canManageAnyProject(userRole)) {
    return true;
  }

  return await isProjectOwner(projectId, userId);
};

/**
 * Verifica si el usuario puede ver un proyecto
 */
export const canViewProject = async (
  projectId: string,
  userId: string,
  userRole: UserRole
): Promise<boolean> => {
  if (canViewAllProjects(userRole)) {
    return true;
  }

  return await isProjectCollaborator(projectId, userId);
};
