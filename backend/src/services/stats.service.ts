import { Op } from "sequelize";
import { Project, ProjectMember, Task, TASK_PRIORITIES, TASK_STATUSES } from "../models/index";
import { getProjectForUser } from "./permissions";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

async function computeStats(projectIds: number[], extraWhere: Record<string, unknown> = {}) {
  const base = { projectId: { [Op.in]: projectIds }, ...extraWhere };
  const tasks = await Task.findAll({ where: base, attributes: ["status", "priority", "assigneeId", "dueDate"], raw: true });

  const byStatus = Object.fromEntries(TASK_STATUSES.map((s) => [s, 0])) as Record<string, number>;
  const byPriority = Object.fromEntries(TASK_PRIORITIES.map((p) => [p, 0])) as Record<string, number>;
  let overdue = 0;
  let unassigned = 0;
  const limit = today();

  for (const t of tasks) {
    byStatus[t.status] += 1;
    byPriority[t.priority] += 1;
    if (t.assigneeId == null) unassigned += 1;
    // Vencida = tiene fecha pasada y no está completada
    if (t.dueDate && t.dueDate < limit && t.status !== "completada") overdue += 1;
  }

  const total = tasks.length;
  return {
    total,
    byStatus,
    byPriority,
    overdue,
    unassigned,
    completionRate: total === 0 ? 0 : Math.round((byStatus.completada / total) * 100),
  };
}

export async function projectStats(userId: number, projectId: number) {
  await getProjectForUser(projectId, userId);
  return computeStats([projectId]);
}

/** Resumen global del usuario: todos sus proyectos + sus tareas asignadas. */
export async function dashboardStats(userId: number) {
  const memberships = await ProjectMember.findAll({ where: { userId }, attributes: ["projectId"], raw: true });
  const projectIds = memberships.map((m) => m.projectId);
  const projectsOwned = await Project.count({ where: { ownerId: userId } });

  if (projectIds.length === 0) {
    return {
      projects: { total: 0, owned: 0 },
      tasks: await computeStats([]),
      assignedToMe: await computeStats([]),
    };
  }
  return {
    projects: { total: projectIds.length, owned: projectsOwned },
    tasks: await computeStats(projectIds),
    assignedToMe: await computeStats(projectIds, { assigneeId: userId }),
  };
}
