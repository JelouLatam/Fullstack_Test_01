import { Project, ProjectMember } from "../models";
import { HttpError } from "../utils/httpError";

/**
 * Punto ÚNICO donde se decide si un usuario puede ver un proyecto.
 * - Si no es miembro devolvemos 404 (no revelamos que el proyecto existe).
 * - Devuelve si es el dueño, para que cada servicio decida qué acciones permite.
 */
export async function getProjectForUser(projectId: number, userId: number) {
  const project = await Project.findByPk(projectId);
  const membership = project
    ? await ProjectMember.findOne({ where: { projectId, userId } })
    : null;
  if (!project || !membership) throw new HttpError(404, "Proyecto no encontrado");
  return { project, isOwner: project.ownerId === userId };
}

/** Igual que getProjectForUser pero exige ser el dueño (403 si solo es miembro). */
export async function getProjectAsOwner(projectId: number, userId: number) {
  const result = await getProjectForUser(projectId, userId);
  if (!result.isOwner) throw new HttpError(403, "Solo el dueño del proyecto puede hacer esto");
  return result.project;
}
