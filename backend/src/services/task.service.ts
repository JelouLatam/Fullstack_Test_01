import { Op, type Order, type WhereOptions } from "sequelize";
import { ProjectMember, Task, User, publicUser, sequelize } from "../models";
import type { TaskCreateInput, TaskQuery, TaskUpdateInput } from "../schemas/task.schema";
import { HttpError } from "../utils/httpError";
import { getProjectForUser } from "./permissions";

const INCLUDE_PEOPLE = [
  { model: User, as: "assignee" },
  { model: User, as: "creator" },
];

function serialize(task: Task & { assignee?: User | null; creator?: User | null }) {
  return {
    id: task.id,
    projectId: task.projectId,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate,
    assignee: task.assignee ? publicUser(task.assignee) : null,
    createdBy: task.creator ? publicUser(task.creator) : null,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

/** Una tarea solo puede asignarse a alguien que sea miembro del proyecto. */
async function assertAssigneeIsMember(projectId: number, assigneeId: number | null | undefined) {
  if (assigneeId == null) return;
  const member = await ProjectMember.findOne({ where: { projectId, userId: assigneeId } });
  if (!member) throw new HttpError(400, "El responsable debe ser miembro del proyecto");
}

async function loadTask(projectId: number, taskId: number) {
  const task = await Task.findOne({ where: { id: taskId, projectId }, include: INCLUDE_PEOPLE });
  if (!task) throw new HttpError(404, "Tarea no encontrada");
  return task as Task & { assignee?: User | null; creator?: User | null };
}

// El orden por prioridad/estado debe ser lógico (baja<media<alta), no alfabético.
function buildOrder(sortBy: TaskQuery["sortBy"], order: TaskQuery["order"]): Order {
  const dir = order.toUpperCase();
  if (sortBy === "priority") {
    return [[sequelize.literal("CASE priority WHEN 'baja' THEN 1 WHEN 'media' THEN 2 ELSE 3 END"), dir], ["id", "DESC"]];
  }
  if (sortBy === "status") {
    return [[sequelize.literal("CASE status WHEN 'pendiente' THEN 1 WHEN 'en_progreso' THEN 2 ELSE 3 END"), dir], ["id", "DESC"]];
  }
  return [[sortBy, dir], ["id", "DESC"]];
}

export async function listTasks(userId: number, projectId: number, query: TaskQuery) {
  await getProjectForUser(projectId, userId);

  const where: WhereOptions = { projectId };
  const w = where as Record<string | symbol, unknown>;
  if (query.status) w.status = query.status;
  if (query.priority) w.priority = query.priority;
  if (query.assigneeId === "none") w.assigneeId = null;
  else if (query.assigneeId) w.assigneeId = query.assigneeId;
  if (query.search) {
    // Escapamos los comodines de LIKE (% _) con "!" para buscarlos como texto literal.
    // "ESCAPE '!'" funciona igual en MySQL y SQLite. sequelize.escape() protege contra inyección SQL.
    const term = query.search.replace(/[!%_]/g, (c) => `!${c}`);
    const pattern = sequelize.escape(`%${term}%`);
    w[Op.or] = [
      sequelize.literal(`\`Task\`.\`title\` LIKE ${pattern} ESCAPE '!'`),
      sequelize.literal(`\`Task\`.\`description\` LIKE ${pattern} ESCAPE '!'`),
    ];
  }

  const { rows, count } = await Task.findAndCountAll({
    where,
    include: INCLUDE_PEOPLE,
    order: buildOrder(query.sortBy, query.order),
    limit: query.limit,
    offset: (query.page - 1) * query.limit,
    distinct: true,
  });

  return {
    data: rows.map((t) => serialize(t as never)),
    pagination: {
      page: query.page,
      limit: query.limit,
      total: count,
      totalPages: Math.max(1, Math.ceil(count / query.limit)),
    },
  };
}

export async function getTask(userId: number, projectId: number, taskId: number) {
  await getProjectForUser(projectId, userId);
  return serialize(await loadTask(projectId, taskId));
}

export async function createTask(userId: number, projectId: number, input: TaskCreateInput) {
  await getProjectForUser(projectId, userId);
  await assertAssigneeIsMember(projectId, input.assigneeId);
  const task = await Task.create({ ...input, projectId, createdBy: userId });
  return serialize(await loadTask(projectId, task.id));
}

export async function updateTask(userId: number, projectId: number, taskId: number, input: TaskUpdateInput) {
  await getProjectForUser(projectId, userId);
  const task = await loadTask(projectId, taskId);
  await assertAssigneeIsMember(projectId, input.assigneeId);
  await task.update(input);
  return serialize(await loadTask(projectId, taskId));
}

export async function deleteTask(userId: number, projectId: number, taskId: number) {
  const { isOwner } = await getProjectForUser(projectId, userId);
  const task = await loadTask(projectId, taskId);
  // Solo el dueño del proyecto o quien creó la tarea pueden borrarla.
  if (!isOwner && task.createdBy !== userId) {
    throw new HttpError(403, "Solo el dueño del proyecto o el creador de la tarea pueden eliminarla");
  }
  await task.destroy();
}
