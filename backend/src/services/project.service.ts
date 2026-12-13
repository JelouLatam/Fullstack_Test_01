import { col, fn, Op, type WhereOptions } from "sequelize";
import { Project, ProjectMember, Task, User, publicUser, sequelize } from "../models";
import type { AddMemberInput, ProjectInput, ProjectQuery, ProjectUpdateInput } from "../schemas/project.schema";
import { HttpError } from "../utils/httpError";
import { getProjectAsOwner, getProjectForUser } from "./permissions";

type ProjectView = ReturnType<typeof toView>;

function toView(project: Project, userId: number, members: User[], taskCount: number) {
  return {
    id: project.id,
    name: project.name,
    description: project.description,
    ownerId: project.ownerId,
    isOwner: project.ownerId === userId,
    createdAt: project.createdAt,
    members: members.map(publicUser),
    taskCount,
  };
}

/** Arma la respuesta de varios proyectos con 2 consultas en total (en vez de 2 por proyecto). */
async function serializeMany(projects: Project[], userId: number): Promise<ProjectView[]> {
  if (projects.length === 0) return [];
  const ids = projects.map((p) => p.id);

  const [memberships, counts] = await Promise.all([
    ProjectMember.findAll({ where: { projectId: { [Op.in]: ids } }, include: [{ model: User, as: "user" }] }),
    Task.findAll({
      where: { projectId: { [Op.in]: ids } },
      attributes: ["projectId", [fn("COUNT", col("id")), "total"]],
      group: ["projectId"],
      raw: true,
    }) as unknown as Promise<{ projectId: number; total: number | string }[]>,
  ]);

  const membersByProject = new Map<number, User[]>();
  for (const m of memberships) {
    const user = (m as ProjectMember & { user: User }).user;
    membersByProject.set(m.projectId, [...(membersByProject.get(m.projectId) ?? []), user]);
  }
  const countByProject = new Map(counts.map((c) => [c.projectId, Number(c.total)]));

  return projects.map((p) => {
    const members = (membersByProject.get(p.id) ?? []).sort((a, b) => a.name.localeCompare(b.name));
    return toView(p, userId, members, countByProject.get(p.id) ?? 0);
  });
}

async function serialize(project: Project, userId: number): Promise<ProjectView> {
  return (await serializeMany([project], userId))[0];
}

export async function createProject(userId: number, input: ProjectInput) {
  // Transacción: o se crean el proyecto Y la membresía del dueño, o ninguno de los dos.
  const project = await sequelize.transaction(async (transaction) => {
    const created = await Project.create({ name: input.name, description: input.description, ownerId: userId }, { transaction });
    await ProjectMember.create({ projectId: created.id, userId }, { transaction });
    return created;
  });
  return serialize(project, userId);
}

export async function listProjects(userId: number, query: ProjectQuery) {
  const where: WhereOptions = {};
  if (query.search) {
    // Comodines de LIKE escapados con "!" (funciona igual en MySQL y SQLite)
    const term = query.search.replace(/[!%_]/g, (c) => `!${c}`);
    const pattern = sequelize.escape(`%${term}%`);
    (where as Record<symbol, unknown>)[Op.and] = sequelize.literal(`\`Project\`.\`name\` LIKE ${pattern} ESCAPE '!'`);
  }

  const { rows, count } = await Project.findAndCountAll({
    where,
    include: [{ model: ProjectMember, as: "memberships", where: { userId }, attributes: [], required: true }],
    order: [["created_at", "DESC"], ["id", "DESC"]],
    limit: query.limit,
    offset: (query.page - 1) * query.limit,
    distinct: true,
  });

  return {
    data: await serializeMany(rows, userId),
    pagination: { page: query.page, limit: query.limit, total: count, totalPages: Math.max(1, Math.ceil(count / query.limit)) },
  };
}

export async function getProject(userId: number, projectId: number) {
  const { project } = await getProjectForUser(projectId, userId);
  return serialize(project, userId);
}

export async function updateProject(userId: number, projectId: number, input: ProjectUpdateInput) {
  const project = await getProjectAsOwner(projectId, userId);
  await project.update(input);
  return serialize(project, userId);
}

export async function deleteProject(userId: number, projectId: number) {
  const project = await getProjectAsOwner(projectId, userId);
  await project.destroy(); // CASCADE borra miembros y tareas
}

export async function addMember(userId: number, projectId: number, input: AddMemberInput) {
  const project = await getProjectAsOwner(projectId, userId);
  const user = await User.findOne({ where: { email: input.email } });
  if (!user) throw new HttpError(404, "No existe un usuario con ese email");

  const [, created] = await ProjectMember.findOrCreate({ where: { projectId, userId: user.id } });
  if (!created) throw new HttpError(409, "Ese usuario ya es miembro del proyecto");
  return serialize(project, userId);
}

export async function removeMember(userId: number, projectId: number, memberId: number) {
  const { project, isOwner } = await getProjectForUser(projectId, userId);
  // El dueño puede quitar a cualquiera; un miembro solo puede salirse él mismo.
  if (!isOwner && memberId !== userId) throw new HttpError(403, "Solo puedes retirarte a ti mismo");
  if (memberId === project.ownerId) throw new HttpError(400, "El dueño no puede ser retirado del proyecto");

  const removed = await ProjectMember.destroy({ where: { projectId, userId: memberId } });
  if (!removed) throw new HttpError(404, "Ese usuario no es miembro del proyecto");
  // Sus tareas quedan sin asignar para que no se pierdan.
  await Task.update({ assigneeId: null }, { where: { projectId, assigneeId: memberId } });
}

