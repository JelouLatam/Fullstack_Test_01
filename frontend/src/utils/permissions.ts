import type { User, Task } from "../types";

/**
 * Verifica si el usuario tiene un rol específico
 */
export const hasRole = (
  user: User | null | undefined,
  role: "SUPERADMIN" | "ADMIN" | "USER"
): boolean => {
  if (!user || !user.role) return false;
  return user.role === role;
};

/**
 * Verifica si el usuario es ADMIN o SUPERADMIN
 */
export const isAdminOrSuperAdmin = (user: User | null | undefined): boolean => {
  if (!user || !user.role) return false;
  return user.role === "ADMIN" || user.role === "SUPERADMIN";
};

/**
 * Verifica si el usuario es SUPERADMIN
 */
export const isSuperAdmin = (user: User | null | undefined): boolean => {
  if (!user || !user.role) return false;
  return user.role === "SUPERADMIN";
};

/**
 * Verifica si el usuario puede ver todos los proyectos
 */
export const canViewAllProjects = (user: User | null | undefined): boolean => {
  return isAdminOrSuperAdmin(user);
};

/**
 * Verifica si el usuario puede crear proyectos
 */
export const canCreateProject = (user: User | null | undefined): boolean => {
  return isAdminOrSuperAdmin(user);
};

/**
 * Verifica si el usuario puede editar/eliminar cualquier proyecto
 */
export const canManageAnyProject = (user: User | null | undefined): boolean => {
  return isAdminOrSuperAdmin(user);
};

/**
 * Verifica si el usuario puede gestionar colaboradores
 */
export const canManageCollaborators = (
  user: User | null | undefined
): boolean => {
  return isAdminOrSuperAdmin(user);
};

/**
 * Verifica si el usuario puede ver todas las tareas
 */
export const canViewAllTasks = (user: User | null | undefined): boolean => {
  return isAdminOrSuperAdmin(user);
};

/**
 * Verifica si el usuario puede editar/eliminar cualquier tarea
 */
export const canManageAnyTask = (user: User | null | undefined): boolean => {
  return isAdminOrSuperAdmin(user);
};

/**
 * Verifica si el usuario puede editar/eliminar una tarea específica
 */
export const canManageTask = (
  task: Task,
  user: User | null | undefined
): boolean => {
  if (!user) return false;

  // ADMIN/SUPERADMIN pueden gestionar cualquier tarea
  if (canManageAnyTask(user)) {
    return true;
  }

  // USER solo puede gestionar tareas donde está asignado o es el creador
  return (
    task.assignedToId === user.id || task.createdById === user.id
  );
};

/**
 * Verifica si el usuario puede gestionar roles de otros usuarios
 */
export const canManageUserRoles = (user: User | null | undefined): boolean => {
  return isSuperAdmin(user);
};

