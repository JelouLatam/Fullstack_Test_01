import { AppDataSource } from "../config/database";
import { ProjectCollaborator } from "../models/ProjectCollaborator";
import { Task } from "../models/Task";
import { Project } from "../models/Project";
import { TASK_STATUS, TASK_PRIORITY } from "../config/constants";
import { canViewAllProjects } from "../utils/permissions";
import type { UserRole } from "../config/constants";

export interface DashboardStats {
  totalProjects: number;
  totalTasks: number;
  tasksByStatus: {
    pendiente: number;
    en_progreso: number;
    completada: number;
  };
  tasksByPriority: {
    baja: number;
    media: number;
    alta: number;
  };
  recentProjects: Array<{
    id: string;
    name: string;
    description?: string;
    updatedAt: Date;
  }>;
  upcomingTasks: Array<{
    id: string;
    title: string;
    dueDate: Date;
    project: {
      id: string;
      name: string;
    };
  }>;
}

export const getDashboardStats = async (
  userId: string,
  userRole: UserRole
): Promise<DashboardStats> => {
  const collaboratorRepository =
    AppDataSource.getRepository(ProjectCollaborator);
  const taskRepository = AppDataSource.getRepository(Task);
  const projectRepository = AppDataSource.getRepository(Project);

  let projectIds: string[] = [];

  if (canViewAllProjects(userRole)) {
    const allProjects = await projectRepository.find({
      select: ["id"],
    });
    projectIds = allProjects.map((p) => p.id);
  } else {
    const collaborators = await collaboratorRepository.find({
      where: { userId },
      select: ["projectId"],
    });

    projectIds = collaborators.map((c) => c.projectId);
  }

  if (projectIds.length === 0) {
    return {
      totalProjects: 0,
      totalTasks: 0,
      tasksByStatus: {
        pendiente: 0,
        en_progreso: 0,
        completada: 0,
      },
      tasksByPriority: {
        baja: 0,
        media: 0,
        alta: 0,
      },
      recentProjects: [],
      upcomingTasks: [],
    };
  }

  const totalProjects = projectIds.length;

  const allTasks = await taskRepository
    .createQueryBuilder("task")
    .where("task.projectId IN (:...projectIds)", { projectIds })
    .getMany();

  const totalTasks = allTasks.length;

  const tasksByStatus = {
    pendiente: allTasks.filter((t) => t.status === TASK_STATUS.PENDING).length,
    en_progreso: allTasks.filter((t) => t.status === TASK_STATUS.IN_PROGRESS)
      .length,
    completada: allTasks.filter((t) => t.status === TASK_STATUS.COMPLETED)
      .length,
  };

  const tasksByPriority = {
    baja: allTasks.filter((t) => t.priority === TASK_PRIORITY.LOW).length,
    media: allTasks.filter((t) => t.priority === TASK_PRIORITY.MEDIUM).length,
    alta: allTasks.filter((t) => t.priority === TASK_PRIORITY.HIGH).length,
  };

  // Proyectos recientes (últimos 5)
  const recentProjects = await projectRepository
    .createQueryBuilder("project")
    .where("project.id IN (:...projectIds)", { projectIds })
    .select([
      "project.id",
      "project.name",
      "project.description",
      "project.updatedAt",
    ])
    .orderBy("project.updatedAt", "DESC")
    .limit(5)
    .getMany();

  // Tareas próximas a vencer (próximos 7 días, no completadas)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  const upcomingTasks = await taskRepository
    .createQueryBuilder("task")
    .leftJoinAndSelect("task.project", "project")
    .where("task.projectId IN (:...projectIds)", { projectIds })
    .andWhere("task.dueDate IS NOT NULL")
    .andWhere("task.dueDate >= :today", { today })
    .andWhere("task.dueDate <= :nextWeek", { nextWeek })
    .andWhere("task.status != :completedStatus", {
      completedStatus: TASK_STATUS.COMPLETED,
    })
    .select([
      "task.id",
      "task.title",
      "task.dueDate",
      "project.id",
      "project.name",
    ])
    .orderBy("task.dueDate", "ASC")
    .limit(10)
    .getMany();

  return {
    totalProjects,
    totalTasks,
    tasksByStatus,
    tasksByPriority,
    recentProjects: recentProjects.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      updatedAt: p.updatedAt,
    })),
    upcomingTasks: upcomingTasks.map((t) => ({
      id: t.id,
      title: t.title,
      dueDate: t.dueDate!,
      project: {
        id: t.project.id,
        name: t.project.name,
      },
    })),
  };
};
